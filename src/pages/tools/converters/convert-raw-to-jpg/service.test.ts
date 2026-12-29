import { describe, expect, it } from 'vitest';
import { parseRawContainer } from './service';

/**
 * Builds a minimal TIFF container shaped like a RAW file: IFD0 carries an
 * Orientation tag and a SubIFDs pointer, and the sub-IFD declares a JPEG
 * preview via JPEGInterchangeFormat/Length.
 */
function buildFakeRaw(options: {
  orientation: number;
  width: number;
  height: number;
  littleEndian?: boolean;
}): ArrayBuffer {
  const { orientation, width, height } = options;
  const le = options.littleEndian ?? true;

  const jpegOffset = 80;
  const jpeg = [
    0xff,
    0xd8, // SOI
    0xff,
    0xc0,
    0x00,
    0x11,
    0x08, // SOF0, length 17, 8-bit precision
    (height >> 8) & 0xff,
    height & 0xff,
    (width >> 8) & 0xff,
    width & 0xff,
    0x03,
    0x01,
    0x11,
    0x00,
    0x02,
    0x11,
    0x01,
    0x03,
    0x11,
    0x01,
    0xff,
    0xd9 // EOI
  ];

  const buffer = new ArrayBuffer(jpegOffset + jpeg.length);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // header
  view.setUint16(0, le ? 0x4949 : 0x4d4d, false);
  view.setUint16(2, 42, le);
  view.setUint32(4, 8, le);

  // IFD0: Orientation + SubIFDs
  const subIfdOffset = 38;
  view.setUint16(8, 2, le);
  view.setUint16(10, 0x0112, le); // Orientation
  view.setUint16(12, 3, le); // SHORT
  view.setUint32(14, 1, le);
  view.setUint16(18, orientation, le);
  view.setUint16(22, 0x014a, le); // SubIFDs
  view.setUint16(24, 4, le); // LONG
  view.setUint32(26, 1, le);
  view.setUint32(30, subIfdOffset, le);
  view.setUint32(34, 0, le); // no next IFD

  // SubIFD: Compression + JPEG offset/length
  view.setUint16(subIfdOffset, 3, le);
  view.setUint16(subIfdOffset + 2, 0x0103, le); // Compression
  view.setUint16(subIfdOffset + 4, 3, le);
  view.setUint32(subIfdOffset + 6, 1, le);
  view.setUint16(subIfdOffset + 10, 7, le); // JPEG
  view.setUint16(subIfdOffset + 14, 0x0201, le); // JPEGInterchangeFormat
  view.setUint16(subIfdOffset + 16, 4, le);
  view.setUint32(subIfdOffset + 18, 1, le);
  view.setUint32(subIfdOffset + 22, jpegOffset, le);
  view.setUint16(subIfdOffset + 26, 0x0202, le); // JPEGInterchangeFormatLength
  view.setUint16(subIfdOffset + 28, 4, le);
  view.setUint32(subIfdOffset + 30, 1, le);
  view.setUint32(subIfdOffset + 34, jpeg.length, le);
  view.setUint32(subIfdOffset + 38, 0, le); // no next IFD

  bytes.set(jpeg, jpegOffset);
  return buffer;
}

describe('parseRawContainer', () => {
  it('finds the embedded JPEG preview and its real dimensions', () => {
    const { previews } = parseRawContainer(
      buildFakeRaw({ orientation: 1, width: 6048, height: 4024 })
    );
    expect(previews).toHaveLength(1);
    expect(previews[0].width).toBe(6048);
    expect(previews[0].height).toBe(4024);
    expect(previews[0].offset).toBe(80);
  });

  it('reads the camera orientation', () => {
    const { orientation } = parseRawContainer(
      buildFakeRaw({ orientation: 8, width: 100, height: 200 })
    );
    expect(orientation).toBe(8);
  });

  it('handles big-endian containers', () => {
    const { previews, orientation } = parseRawContainer(
      buildFakeRaw({
        orientation: 6,
        width: 320,
        height: 240,
        littleEndian: false
      })
    );
    expect(orientation).toBe(6);
    expect(previews[0].width).toBe(320);
  });

  it('returns nothing for data that is not a TIFF container', () => {
    const notTiff = new Uint8Array([
      0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
      0x0c, 0x0d, 0x0e, 0x0f, 0x10
    ]);
    const { previews, orientation } = parseRawContainer(notTiff.buffer);
    expect(previews).toHaveLength(0);
    expect(orientation).toBe(1);
  });

  it('does not crash on a truncated buffer', () => {
    expect(() => parseRawContainer(new ArrayBuffer(4))).not.toThrow();
  });
});
