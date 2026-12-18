import { InitialValuesType } from './types';
import { compressWithGhostScript } from 'lib/ghostscript/worker-init';

/**
 * Compresses a PDF file using Ghostscript WASM
 *
 * @param pdfFile - The PDF file to compress
 * @param options - Compression options including compression level
 * @returns A Promise that resolves to a compressed PDF File
 */
export async function compressPdf(
  pdfFile: File,
  options: InitialValuesType
): Promise<File> {
  // Check if file is a PDF
  if (pdfFile.type !== 'application/pdf') {
    throw new Error('The provided file is not a PDF');
  }

  const compressed = await compressWithGhostScript({
    file: pdfFile,
    compressionLevel: options.compressionLevel
  });
  return new File([compressed], pdfFile.name, { type: 'application/pdf' });
}
