import JSZip from 'jszip';
import InitialValuesType from './types';

/**
 * Camera RAW files (NEF, CR2, CR3, ARW, DNG, ORF, RW2, RAF...) are TIFF
 * containers that carry one or more fully rendered JPEG previews alongside the
 * sensor data. On most modern bodies the largest of those previews is the full
 * resolution image as the camera itself rendered it.
 *
 * Extracting that JPEG is therefore both the fastest and the best looking way
 * to turn a RAW file into a JPG in the browser: it needs no demosaicing (so no
 * multi-megabyte WASM decoder), it is effectively instantaneous, and it keeps
 * the manufacturer's own colour science rather than approximating it.
 *
 * The one thing that must be fixed up is rotation: the preview is stored
 * unrotated and the orientation lives in the RAW container's EXIF, so a
 * portrait shot would otherwise come out sideways.
 */

const SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf
]);

const TYPE_SIZES: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  6: 1,
  7: 1,
  8: 2,
  9: 4,
  10: 8,
  11: 4,
  12: 8
};

const TAG_ORIENTATION = 0x0112;
const TAG_SUB_IFDS = 0x014a;
const TAG_COMPRESSION = 0x0103;
const TAG_JPEG_OFFSET = 0x0201;
const TAG_JPEG_LENGTH = 0x0202;
const TAG_STRIP_OFFSETS = 0x0111;
const TAG_STRIP_BYTE_COUNTS = 0x0117;

export interface EmbeddedJpeg {
  offset: number;
  length: number;
  width: number;
  height: number;
}

/** Read a JPEG's real pixel size out of its SOF segment. */
function readJpegSize(
  view: DataView,
  start: number,
  length: number
): { width: number; height: number } | null {
  const end = Math.min(start + length, view.byteLength);
  let i = start + 2;
  while (i < end - 9) {
    if (view.getUint8(i) !== 0xff) {
      i++;
      continue;
    }
    const marker = view.getUint8(i + 1);
    if (SOF_MARKERS.has(marker)) {
      return { height: view.getUint16(i + 5), width: view.getUint16(i + 7) };
    }
    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      i += 2;
      continue;
    }
    const segment = view.getUint16(i + 2);
    if (segment < 2) return null;
    i += 2 + segment;
  }
  return null;
}

function readValues(
  view: DataView,
  entry: number,
  little: boolean
): { tag: number; values: number[] } {
  const tag = view.getUint16(entry, little);
  const type = view.getUint16(entry + 2, little);
  const count = view.getUint32(entry + 4, little);
  const size = (TYPE_SIZES[type] ?? 1) * count;
  const base = size <= 4 ? entry + 8 : view.getUint32(entry + 8, little);

  const values: number[] = [];
  if (base + size > view.byteLength) return { tag, values };
  // Only the numeric types matter here; 5 values is plenty for our tags.
  for (let i = 0; i < Math.min(count, 8); i++) {
    const at = base + i * (TYPE_SIZES[type] ?? 1);
    if (type === 3) values.push(view.getUint16(at, little));
    else if (type === 4) values.push(view.getUint32(at, little));
    else if (type === 1 || type === 6 || type === 7)
      values.push(view.getUint8(at));
    else return { tag, values };
  }
  return { tag, values };
}

/** Walk every IFD in the container, collecting JPEG previews and orientation. */
export function parseRawContainer(buffer: ArrayBuffer): {
  previews: EmbeddedJpeg[];
  orientation: number;
} {
  const view = new DataView(buffer);
  if (view.byteLength < 16) return { previews: [], orientation: 1 };

  const byteOrder = view.getUint16(0, false);
  if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d)
    return { previews: [], orientation: 1 };
  const little = byteOrder === 0x4949;

  const previews: EmbeddedJpeg[] = [];
  let orientation = 1;

  const seen = new Set<number>();
  const queue: number[] = [view.getUint32(4, little)];

  while (queue.length) {
    const offset = queue.shift()!;
    if (!offset || offset <= 0 || offset + 2 > view.byteLength) continue;
    if (seen.has(offset)) continue;
    seen.add(offset);
    if (seen.size > 64) break; // guard against malformed/looping files

    const count = view.getUint16(offset, little);
    if (count > 512) continue;

    let compression: number | undefined;
    let jpegOffset: number | undefined;
    let jpegLength: number | undefined;
    let stripOffset: number | undefined;
    let stripLength: number | undefined;

    for (let i = 0; i < count; i++) {
      const entry = offset + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const { tag, values } = readValues(view, entry, little);
      if (!values.length) continue;

      switch (tag) {
        case TAG_ORIENTATION:
          if (orientation === 1 && values[0] >= 1 && values[0] <= 8)
            orientation = values[0];
          break;
        case TAG_SUB_IFDS:
          values.forEach((v) => queue.push(v));
          break;
        case TAG_COMPRESSION:
          compression = values[0];
          break;
        case TAG_JPEG_OFFSET:
          jpegOffset = values[0];
          break;
        case TAG_JPEG_LENGTH:
          jpegLength = values[0];
          break;
        case TAG_STRIP_OFFSETS:
          if (values.length === 1) stripOffset = values[0];
          break;
        case TAG_STRIP_BYTE_COUNTS:
          if (values.length === 1) stripLength = values[0];
          break;
      }
    }

    // A preview is either an explicit JPEGInterchangeFormat pair, or a
    // single-strip image whose compression says JPEG.
    let candidateOffset: number | undefined;
    let candidateLength: number | undefined;
    if (jpegOffset && jpegLength) {
      candidateOffset = jpegOffset;
      candidateLength = jpegLength;
    } else if (
      stripOffset &&
      stripLength &&
      (compression === 6 || compression === 7)
    ) {
      candidateOffset = stripOffset;
      candidateLength = stripLength;
    }

    if (
      candidateOffset &&
      candidateLength &&
      candidateOffset + candidateLength <= view.byteLength &&
      view.getUint8(candidateOffset) === 0xff &&
      view.getUint8(candidateOffset + 1) === 0xd8
    ) {
      const size = readJpegSize(view, candidateOffset, candidateLength);
      if (size && size.width > 0 && size.height > 0) {
        previews.push({
          offset: candidateOffset,
          length: candidateLength,
          ...size
        });
      }
    }

    // follow the next-IFD pointer
    const nextAt = offset + 2 + count * 12;
    if (nextAt + 4 <= view.byteLength)
      queue.push(view.getUint32(nextAt, little));
  }

  return { previews, orientation };
}

/** Last-resort scan for the largest SOI..EOI run in the file. */
function scanForLargestJpeg(buffer: ArrayBuffer): EmbeddedJpeg | null {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let best: EmbeddedJpeg | null = null;

  for (let i = 0; i < bytes.length - 3; i++) {
    if (bytes[i] !== 0xff || bytes[i + 1] !== 0xd8 || bytes[i + 2] !== 0xff)
      continue;
    for (let j = i + 3; j < bytes.length - 1; j++) {
      if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
        const length = j - i + 2;
        const size = readJpegSize(view, i, length);
        if (
          size &&
          (!best || size.width * size.height > best.width * best.height)
        )
          best = { offset: i, length, ...size };
        i = j;
        break;
      }
    }
  }
  return best;
}

function orientationNeedsCanvas(orientation: number): boolean {
  return orientation > 1 && orientation <= 8;
}

/** Re-draw the preview with its EXIF orientation baked in. */
async function applyOrientationToBlob(
  blob: Blob,
  orientation: number,
  quality: number
): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const swap = orientation >= 5 && orientation <= 8;
  const canvas = document.createElement('canvas');
  canvas.width = swap ? bitmap.height : bitmap.width;
  canvas.height = swap ? bitmap.width : bitmap.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return blob;
  }

  switch (orientation) {
    case 2:
      ctx.transform(-1, 0, 0, 1, canvas.width, 0);
      break;
    case 3:
      ctx.transform(-1, 0, 0, -1, canvas.width, canvas.height);
      break;
    case 4:
      ctx.transform(1, 0, 0, -1, 0, canvas.height);
      break;
    case 5:
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      ctx.transform(0, 1, -1, 0, canvas.width, 0);
      break;
    case 7:
      ctx.transform(0, -1, -1, 0, canvas.width, canvas.height);
      break;
    case 8:
      ctx.transform(0, -1, 1, 0, 0, canvas.height);
      break;
  }

  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  return new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (out) => resolve(out ?? blob),
      'image/jpeg',
      Math.min(Math.max(quality, 1), 100) / 100
    );
  });
}

export interface RawConversionResult {
  file: File;
  width: number;
  height: number;
  lossless: boolean;
}

export async function convertRawFile(
  file: File,
  options: InitialValuesType
): Promise<RawConversionResult | null> {
  const buffer = await file.arrayBuffer();

  const { previews, orientation } = parseRawContainer(buffer);
  let best = previews.reduce<EmbeddedJpeg | null>(
    (acc, p) => (!acc || p.width * p.height > acc.width * acc.height ? p : acc),
    null
  );
  if (!best) best = scanForLargestJpeg(buffer);
  if (!best) return null;

  const slice = buffer.slice(best.offset, best.offset + best.length);
  let blob: Blob = new Blob([slice], { type: 'image/jpeg' });
  let lossless = true;
  let { width, height } = best;

  if (options.applyOrientation && orientationNeedsCanvas(orientation)) {
    blob = await applyOrientationToBlob(blob, orientation, options.quality);
    lossless = false;
    if (orientation >= 5) {
      width = best.height;
      height = best.width;
    }
  }

  const name = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
  return {
    file: new File([blob], name, { type: 'image/jpeg' }),
    width,
    height,
    lossless
  };
}

export const convertRawToJPG = async (
  files: File[],
  options: InitialValuesType
): Promise<{
  results: File[];
  zipFile: File | null;
  failed: string[];
} | null> => {
  try {
    const failed: string[] = [];
    const results: File[] = [];

    for (const file of files) {
      try {
        const converted = await convertRawFile(file, options);
        if (converted) results.push(converted.file);
        else failed.push(file.name);
      } catch (error) {
        console.error(`Error converting ${file.name}:`, error);
        failed.push(file.name);
      }
    }

    if (results.length === 0) return null;
    if (results.length === 1) return { results, zipFile: null, failed };

    const zip = new JSZip();
    results.forEach((f) => zip.file(f.name, f));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return {
      results,
      zipFile: new File([zipBlob], 'converted-raw-images.zip', {
        type: 'application/zip'
      }),
      failed
    };
  } catch (error) {
    console.error('Error converting RAW images:', error);
    return null;
  }
};
