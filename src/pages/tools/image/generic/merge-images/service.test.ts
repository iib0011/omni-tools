import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';
import {
  computeMergeLayout,
  isImageDataIntact,
  isMergeTooLarge
} from './service';

const sizes = [
  { width: 800, height: 600 },
  { width: 400, height: 400 }
];

describe('computeMergeLayout', () => {
  it('enlarges to the tallest picture side by side', () => {
    expect(
      computeMergeLayout(sizes, { direction: 'horizontal', borderSize: 20 })
    ).toEqual({
      width: 1460,
      height: 640,
      placements: [
        { x: 20, y: 20, width: 800, height: 600 },
        { x: 840, y: 20, width: 600, height: 600 }
      ]
    });
  });

  it('enlarges to the widest picture when stacked', () => {
    expect(
      computeMergeLayout(sizes, { direction: 'vertical', borderSize: 20 })
    ).toEqual({
      width: 840,
      height: 1460,
      placements: [
        { x: 20, y: 20, width: 800, height: 600 },
        { x: 20, y: 640, width: 800, height: 800 }
      ]
    });
  });

  it('lets pictures touch without a border', () => {
    const layout = computeMergeLayout(sizes, {
      direction: 'horizontal',
      borderSize: 0
    });
    expect([layout.width, layout.height]).toEqual([1400, 600]);
  });
});

describe('isMergeTooLarge', () => {
  it('allows exactly the limits and nothing above them', () => {
    expect(isMergeTooLarge(32767, 10)).toBe(false);
    expect(isMergeTooLarge(16384, 16384)).toBe(false);
    expect(isMergeTooLarge(32768, 10)).toBe(true);
    expect(isMergeTooLarge(10, 32768)).toBe(true);
    expect(isMergeTooLarge(16385, 16384)).toBe(true);
  });
});

describe('isImageDataIntact', () => {
  const png = new Uint8Array(
    readFileSync(resolve(__dirname, '../create-transparent/test.png'))
  );

  const ascii = (text: string): number[] =>
    Array.from(text, (char) => char.charCodeAt(0));

  const buildGif = (version: '87a' | '89a', frames = 1): Uint8Array => {
    const bytes = [
      ...ascii(`GIF${version}`),
      1,
      0,
      1,
      0,
      0x80,
      0,
      0,
      0,
      0,
      0,
      255,
      255,
      255
    ];
    for (let frame = 0; frame < frames; frame += 1) {
      if (version === '89a') {
        bytes.push(0x21, 0xf9, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00);
      }
      bytes.push(
        0x2c,
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        0,
        0,
        0x02,
        0x02,
        0x4c,
        0x01,
        0x00
      );
    }
    bytes.push(0x3b);
    return new Uint8Array(bytes);
  };

  it('accepts a whole PNG and rejects a cut off or altered one', () => {
    const altered = png.slice();
    altered[19] ^= 0xff;

    expect(isImageDataIntact(png)).toBe(true);
    expect(isImageDataIntact(png.slice(0, png.length / 2))).toBe(false);
    expect(isImageDataIntact(altered)).toBe(false);
  });

  it('ignores the end marker of a thumbnail inside a JPEG', () => {
    const start = [0xff, 0xd8, 0xff, 0xe1, 0x00, 0x04, 0xff, 0xd9];
    const scan = [0xff, 0xda, 0x00, 0x02, 0x12, 0xff, 0x00, 0x34];

    expect(isImageDataIntact(new Uint8Array([...start, ...scan]))).toBe(false);
    expect(
      isImageDataIntact(new Uint8Array([...start, ...scan, 0xff, 0xd9]))
    ).toBe(true);
  });

  it('accepts complete GIF87a and GIF89a files', () => {
    expect(isImageDataIntact(buildGif('87a'))).toBe(true);
    expect(isImageDataIntact(buildGif('89a'))).toBe(true);
  });

  it('rejects every cut-off prefix of a still GIF', () => {
    const gif = buildGif('89a');

    for (let end = 6; end < gif.length; end += 1) {
      expect(isImageDataIntact(gif.slice(0, end))).toBe(false);
    }
  });

  it(
    'accepts a complete moving GIF and rejects cuts after its first frame',
    () => {
      const moving = buildGif('89a', 2);
      const firstFrameEnd = buildGif('89a').length - 1;

      expect(isImageDataIntact(moving)).toBe(true);
      expect(isImageDataIntact(moving.slice(0, firstFrameEnd))).toBe(false);
      expect(isImageDataIntact(moving.slice(0, moving.length - 4))).toBe(false);
    }
  );

  it(
    'skips zero filler between GIF blocks and ignores bytes after the end',
    () => {
      const gif = buildGif('89a');
      const withFiller = new Uint8Array([
        ...gif.slice(0, 19),
        0,
        0,
        ...gif.slice(19, gif.length - 1),
        0,
        0,
        0x3b,
        0x99,
        0x00
      ]);

      expect(isImageDataIntact(withFiller)).toBe(true);
    }
  );

  it('rejects a GIF whose blocks do not make sense', () => {
    const gif = buildGif('89a');
    const unknownBlock = new Uint8Array([
      ...gif.slice(0, gif.length - 1),
      0x99,
      0x3b
    ]);
    const truncatedSubBlock = new Uint8Array([
      ...gif.slice(0, 13),
      0x2c,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      0,
      0,
      0x02,
      0x05,
      0x01
    ]);

    expect(isImageDataIntact(unknownBlock)).toBe(false);
    expect(isImageDataIntact(truncatedSubBlock)).toBe(false);
  });
});
