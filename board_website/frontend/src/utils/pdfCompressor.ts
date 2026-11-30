import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

export interface CompressionResult {
  file: File;
  originalSizeMB: number;
  compressedSizeMB: number;
  ratio: number;
  wasCompressed: boolean;
  tier: 'none' | 'light' | 'moderate' | 'strong';
}

/**
 * Compresses an image file (PNG, JPG, WebP) using HTML5 Canvas.
 */
export async function compressImage(
  file: File,
  quality = 0.75,
  maxDimension = 1800
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return resolve(file);
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file); // Keep original if compression didn't help
          } else {
            const compressed = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressed);
          }
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image for compression'));
    };

    img.src = url;
  });
}

/**
 * Compresses a PDF file:
 * 1. Attempts structural PDF stream compression (retaining 100% vector/text clarity).
 * 2. If still over target, renders each page onto an HTML5 canvas at target DPI/quality
 *    and reassembles into a compact PDF using pdf-lib.
 */
export async function compressPdf(
  file: File,
  quality = 0.8,
  scale = 1.3
): Promise<File> {
  const arrayBuffer = await file.arrayBuffer();

  // Tier 1: Try pure structural compression via pdf-lib object streams
  try {
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const structurallyCompressed = await pdfDoc.save({ useObjectStreams: true });

    // If structural compression brought it below 4.4MB, return immediately!
    if (structurallyCompressed.byteLength < 4.4 * 1024 * 1024) {
      return new File([structurallyCompressed as any], file.name, {
        type: 'application/pdf',
        lastModified: Date.now(),
      });
    }
  } catch (err) {
    console.warn('[PDFCompressor] Structural pass note:', err);
  }

  // Tier 2: Render pages through PDF.js offscreen canvas and rebuild compact PDF
  try {
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;

    const newPdfDoc = await PDFDocument.create();

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) continue;

      await page.render({ canvasContext: ctx, viewport } as any).promise;

      const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
      const jpegImage = await newPdfDoc.embedJpg(jpegDataUrl);

      // Add page with original viewport dimensions
      const newPage = newPdfDoc.addPage([viewport.width, viewport.height]);
      newPage.drawImage(jpegImage, {
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height,
      });
    }

    const compressedBytes = await newPdfDoc.save({ useObjectStreams: true });

    if (compressedBytes.byteLength < file.size) {
      return new File([compressedBytes as any], file.name, {
        type: 'application/pdf',
        lastModified: Date.now(),
      });
    }
  } catch (canvasErr) {
    console.warn('[PDFCompressor] Canvas re-render note:', canvasErr);
  }

  return file;
}

/**
 * Intelligent tiered compressor matching user rule:
 * - <= 4.5MB: untouched
 * - 4.5MB - 7MB: light compression (quality 0.8, scale 1.4)
 * - > 7MB: moderate compression (quality 0.7, scale 1.2)
 */
export async function optimizeDocument(
  file: File,
  forceStrength?: 'light' | 'moderate'
): Promise<CompressionResult> {
  const originalSizeMB = +(file.size / (1024 * 1024)).toFixed(2);

  if (file.size <= 4.5 * 1024 * 1024) {
    return {
      file,
      originalSizeMB,
      compressedSizeMB: originalSizeMB,
      ratio: 0,
      wasCompressed: false,
      tier: 'none',
    };
  }

  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/');

  const tier: 'light' | 'moderate' = forceStrength
    ? forceStrength
    : (file.size <= 7.0 * 1024 * 1024 ? 'light' : 'moderate');

  const quality = tier === 'light' ? 0.82 : 0.68;
  const scale = tier === 'light' ? 1.4 : 1.15;

  let compressedFile = file;

  if (isPdf) {
    compressedFile = await compressPdf(file, quality, scale);
  } else if (isImage) {
    compressedFile = await compressImage(file, quality, tier === 'light' ? 1800 : 1400);
  }

  const compressedSizeMB = +(compressedFile.size / (1024 * 1024)).toFixed(2);
  const ratio = Math.max(0, Math.round(((file.size - compressedFile.size) / file.size) * 100));

  return {
    file: compressedFile,
    originalSizeMB,
    compressedSizeMB,
    ratio,
    wasCompressed: compressedFile.size < file.size,
    tier,
  };
}
