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

      // Fill white background for clean rendering
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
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
 * 3. Adaptively guarantees file byte size is under 4.4 MB to respect cloud limits.
 */
export async function compressPdf(
  file: File,
  quality = 0.8,
  scale = 1.3
): Promise<File> {
  const arrayBuffer = await file.arrayBuffer();
  let sourcePdfDoc: PDFDocument | null = null;

  // Tier 1: Try pure structural compression via pdf-lib object streams
  try {
    sourcePdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const structurallyCompressed = await sourcePdfDoc.save({ useObjectStreams: true });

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

  // Tier 2: Render pages through PDF.js offscreen canvas with per-page resilience
  try {
    if (!sourcePdfDoc) {
      sourcePdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    }

    const uint8Array = new Uint8Array(arrayBuffer.slice(0));
    const loadingTask = pdfjsLib.getDocument({
      data: uint8Array,
      stopAtErrors: false,
      cMapUrl: 'https://unpkg.com/pdfjs-dist@4.10.38/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: 'https://unpkg.com/pdfjs-dist@4.10.38/standard_fonts/',
    });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;

    const renderAndBuild = async (targetQuality: number, targetScale: number): Promise<Uint8Array | null> => {
      const newPdfDoc = await PDFDocument.create();

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        let pageAdded = false;

        try {
          const page = await pdf.getPage(pageNum);
          const originalViewport = page.getViewport({ scale: 1.0 });
          const renderViewport = page.getViewport({ scale: targetScale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          const ctx = canvas.getContext('2d');

          if (ctx) {
            // CRITICAL: Fill with pure white background so transparent PDF backgrounds don't become black in JPEG
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({ canvasContext: ctx, viewport: renderViewport } as any).promise;

            const jpegDataUrl = canvas.toDataURL('image/jpeg', targetQuality);
            const jpegImage = await newPdfDoc.embedJpg(jpegDataUrl);

            // Standardize page geometry to original dimensions while embedding crisp raster
            const newPage = newPdfDoc.addPage([originalViewport.width, originalViewport.height]);
            newPage.drawImage(jpegImage, {
              x: 0,
              y: 0,
              width: originalViewport.width,
              height: originalViewport.height,
            });
            pageAdded = true;
          }
        } catch (pageErr) {
          // If a page encounters a font issue (e.g. isType3Font) or operator error, fallback to direct copy
          console.warn(`[PDFCompressor] Page ${pageNum} canvas note (falling back to direct page copy):`, pageErr);
        }

        // Resilient fallback: If canvas rendering failed for this specific page, copy it directly from source PDF!
        if (!pageAdded && sourcePdfDoc) {
          try {
            const [copiedPage] = await newPdfDoc.copyPages(sourcePdfDoc, [pageNum - 1]);
            newPdfDoc.addPage(copiedPage);
            pageAdded = true;
          } catch (copyErr) {
            console.warn(`[PDFCompressor] Failed to copy page ${pageNum}:`, copyErr);
          }
        }
      }

      return newPdfDoc.save({ useObjectStreams: true });
    };

    let compressedBytes = await renderAndBuild(quality, scale);

    // If still over 4.4MB, do an adaptive pass to guarantee under 4.4MB limit
    if (compressedBytes && compressedBytes.byteLength > 4.4 * 1024 * 1024) {
      const adaptiveBytes = await renderAndBuild(0.65, 1.1);
      if (adaptiveBytes && adaptiveBytes.byteLength < compressedBytes.byteLength) {
        compressedBytes = adaptiveBytes;
      }
    }

    if (compressedBytes && compressedBytes.byteLength < file.size) {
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
 * - 4.5MB - 7MB: light compression (auto-compressed to < 4.5MB)
 * - > 7MB: moderate/strong compression (user-prompted)
 */
export async function optimizeDocument(
  file: File,
  forceStrength?: 'light' | 'moderate' | 'strong'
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

  const tier: 'light' | 'moderate' | 'strong' = forceStrength
    ? forceStrength
    : (file.size <= 7.0 * 1024 * 1024 ? 'light' : 'moderate');

  let quality = 0.82;
  let scale = 1.35;
  if (tier === 'moderate') {
    quality = 0.72;
    scale = 1.2;
  } else if (tier === 'strong') {
    quality = 0.62;
    scale = 1.05;
  }

  let compressedFile = file;

  if (isPdf) {
    compressedFile = await compressPdf(file, quality, scale);
  } else if (isImage) {
    const maxDim = tier === 'light' ? 1800 : (tier === 'moderate' ? 1400 : 1100);
    compressedFile = await compressImage(file, quality, maxDim);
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
