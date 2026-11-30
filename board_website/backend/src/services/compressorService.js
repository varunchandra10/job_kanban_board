const { PDFDocument } = require('pdf-lib');

/**
 * Backend PDF Compression Service
 * If an uploaded PDF is between 4.5 MB and 7 MB (or larger), performs
 * structural object stream compression to reduce byte size before writing
 * to SQLite document_files or streaming to Google Drive.
 */
async function compressPdfBuffer(buffer) {
  if (!buffer || buffer.length <= 4.5 * 1024 * 1024) {
    return buffer;
  }

  try {
    const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const compressedBytes = await pdfDoc.save({ useObjectStreams: true });
    if (compressedBytes.byteLength < buffer.length) {
      const origMB = (buffer.length / (1024 * 1024)).toFixed(2);
      const newMB = (compressedBytes.byteLength / (1024 * 1024)).toFixed(2);
      console.log(`[Backend Compressor] Optimized PDF: ${origMB} MB -> ${newMB} MB`);
      return Buffer.from(compressedBytes);
    }
  } catch (err) {
    console.warn('[Backend Compressor] Structural pass note:', err.message);
  }

  return buffer;
}

module.exports = {
  compressPdfBuffer,
};
