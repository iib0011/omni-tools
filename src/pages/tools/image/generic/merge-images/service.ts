import {
  ImageSize,
  MergeLayout,
  MergeLayoutOptions,
  MergeOptions
} from './types';

const MAX_SIDE = 32767;
const MAX_PIXELS = 16384 * 16384;
const OUTPUT_NAME = 'merged-image.png';

export class UnreadableImageError extends Error {
  constructor(readonly fileName: string) {
    super(`Could not read ${fileName}. Remove it and try again.`);
    this.name = 'UnreadableImageError';
  }
}

export class MergeTooLargeError extends Error {
  constructor(
    readonly width: number,
    readonly height: number
  ) {
    super(
      `The merged image would be too large (${width} × ${height} px). Use fewer or smaller images.`
    );
    this.name = 'MergeTooLargeError';
  }
}

/**
 * Works out the finished size and where each picture goes. Smaller pictures are
 * enlarged to the tallest one (side by side) or the widest one (stacked).
 */
export function computeMergeLayout(
  sizes: ImageSize[],
  { direction, borderSize }: MergeLayoutOptions
): MergeLayout {
  if (sizes.length === 0) return { width: 0, height: 0, placements: [] };

  let cursor = borderSize;

  if (direction === 'horizontal') {
    const rowHeight = Math.max(...sizes.map(({ height }) => height));
    const placements = sizes.map(({ width, height }) => {
      const scaledWidth = Math.round((width * rowHeight) / height);
      const x = cursor;
      cursor += scaledWidth + borderSize;
      return { x, y: borderSize, width: scaledWidth, height: rowHeight };
    });
    return { width: cursor, height: rowHeight + 2 * borderSize, placements };
  }

  const columnWidth = Math.max(...sizes.map(({ width }) => width));
  const placements = sizes.map(({ width, height }) => {
    const scaledHeight = Math.round((height * columnWidth) / width);
    const y = cursor;
    cursor += scaledHeight + borderSize;
    return { x: borderSize, y, width: columnWidth, height: scaledHeight };
  });
  return { width: columnWidth + 2 * borderSize, height: cursor, placements };
}

export function isMergeTooLarge(width: number, height: number): boolean {
  return width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS;
}

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc;
});

function crc32(bytes: Uint8Array, start: number, end: number): number {
  let crc = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function hasText(bytes: Uint8Array, offset: number, text: string): boolean {
  return [...text].every(
    (char, index) => bytes[offset + index] === char.charCodeAt(0)
  );
}

// Every chunk must fit, critical chunks must match their checksum, and the
// closing IEND chunk must be there.
function isPngIntact(bytes: Uint8Array): boolean {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;

  while (offset + 12 <= bytes.length) {
    const typeStart = offset + 4;
    const dataEnd = offset + 8 + view.getUint32(offset);
    if (dataEnd + 4 > bytes.length) return false;

    // An upper case first letter marks a chunk that is needed to draw
    const isCritical = (bytes[typeStart] & 0x20) === 0;
    if (
      isCritical &&
      crc32(bytes, typeStart, dataEnd) !== view.getUint32(dataEnd)
    ) {
      return false;
    }
    if (hasText(bytes, typeStart, 'IEND')) return true;

    offset = dataEnd + 4;
  }

  return false;
}

// Reads the data sub-blocks that follow an image or extension block. Each
// block starts with its length, and a zero length ends the series.
function skipGifSubBlocks(bytes: Uint8Array, offset: number): number {
  while (offset < bytes.length) {
    const size = bytes[offset];
    offset += 1;
    if (size === 0) return offset;
    if (offset + size > bytes.length) return -1;
    offset += size;
  }
  return -1;
}

// Walks the GIF blocks from their length fields until the closing mark.
function isGifIntact(bytes: Uint8Array): boolean {
  // Header (6 bytes) and logical screen descriptor (7 bytes)
  let offset = 13;
  if (bytes.length < offset) return false;

  const screenFlags = bytes[10];
  if (screenFlags & 0x80) {
    offset += 3 * (1 << ((screenFlags & 0x07) + 1));
  }
  if (offset > bytes.length) return false;

  while (offset < bytes.length) {
    const marker = bytes[offset];

    // Zero bytes between blocks are filler
    if (marker === 0x00) {
      offset += 1;
      continue;
    }
    // Anything after the closing mark is ignored
    if (marker === 0x3b) return true;

    if (marker === 0x21) {
      // Extension: label byte followed by data sub-blocks
      if (offset + 2 > bytes.length) return false;
      offset = skipGifSubBlocks(bytes, offset + 2);
      if (offset < 0) return false;
      continue;
    }

    if (marker === 0x2c) {
      // Image descriptor including its marker is 10 bytes
      if (offset + 10 > bytes.length) return false;
      const imageFlags = bytes[offset + 9];
      offset += 10;
      if (imageFlags & 0x80) {
        offset += 3 * (1 << ((imageFlags & 0x07) + 1));
      }
      // Minimum LZW code size, then the image data sub-blocks
      if (offset >= bytes.length) return false;
      offset = skipGifSubBlocks(bytes, offset + 1);
      if (offset < 0) return false;
      continue;
    }

    return false;
  }

  return false;
}

// Walks the segments instead of searching for the end marker, because an
// embedded thumbnail has an end marker of its own.
function isJpegIntact(bytes: Uint8Array): boolean {
  let offset = 2;

  while (offset + 1 < bytes.length) {
    const marker = bytes[offset + 1];
    if (bytes[offset] !== 0xff || marker === 0xff) {
      offset += 1;
    } else if (marker === 0xd9) {
      return true;
    } else if (marker <= 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      // Escaped data byte or a marker without content
      offset += 2;
    } else {
      offset += 2 + ((bytes[offset + 2] << 8) | bytes[offset + 3]);
    }
  }

  return false;
}

/**
 * Browsers can load and draw a picture whose data is cut off, leaving part of
 * it empty, without reporting an error. This finds such files for the common
 * formats; other formats are left to the browser's own decoder.
 */
export function isImageDataIntact(bytes: Uint8Array): boolean {
  if (bytes[0] === 0x89 && hasText(bytes, 1, 'PNG\r\n\x1a\n')) {
    return isPngIntact(bytes);
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    return isJpegIntact(bytes);
  }
  if (hasText(bytes, 0, 'RIFF') && hasText(bytes, 8, 'WEBP')) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // Some encoders leave out the final padding byte
    return view.getUint32(4, true) + 8 <= bytes.length + 1;
  }
  if (hasText(bytes, 0, 'GIF87a') || hasText(bytes, 0, 'GIF89a')) {
    return isGifIntact(bytes);
  }
  return true;
}

function readBytes(file: File): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

async function loadImage(file: File): Promise<HTMLImageElement> {
  let url: string | undefined;
  try {
    if (!isImageDataIntact(await readBytes(file))) {
      throw new Error('The image data is damaged');
    }

    const source = URL.createObjectURL(file);
    url = source;
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('The image did not load'));
      image.src = source;
    });
    // onload only promises a readable header; decode() checks the pixels
    if (typeof image.decode === 'function') await image.decode();

    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error('The image has no size');
    }
    return image;
  } catch {
    throw new UnreadableImageError(file.name);
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}

function toPngFile(canvas: HTMLCanvasElement): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(new File([blob], OUTPUT_NAME, { type: 'image/png' }));
      else reject(new Error('The PNG could not be created'));
    }, 'image/png');
  });
}

export async function mergeImages(
  files: File[],
  { direction, borderSize, borderColor }: MergeOptions
): Promise<File> {
  // One at a time, so the first unreadable file in the box is the one named
  const images: HTMLImageElement[] = [];
  for (const file of files) {
    images.push(await loadImage(file));
  }

  const { width, height, placements } = computeMergeLayout(
    images.map((image) => ({
      width: image.naturalWidth,
      height: image.naturalHeight
    })),
    { direction, borderSize }
  );
  if (isMergeTooLarge(width, height)) {
    throw new MergeTooLargeError(width, height);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser');

  if (borderSize > 0) {
    ctx.fillStyle = borderColor;
    ctx.fillRect(0, 0, width, height);
    // Keep the border color from showing through see-through pictures
    placements.forEach((place) =>
      ctx.clearRect(place.x, place.y, place.width, place.height)
    );
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  placements.forEach((place, index) =>
    ctx.drawImage(images[index], place.x, place.y, place.width, place.height)
  );

  return toPngFile(canvas);
}
