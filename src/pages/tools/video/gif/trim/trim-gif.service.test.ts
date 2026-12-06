import { describe, expect, it } from 'vitest';
import { GifWriter } from 'omggif';
import { buildTrimFilter, getGifInfo } from './service';

function createGif(delays: number[]): Uint8Array {
  const buffer = new Uint8Array(1024);
  const writer = new GifWriter(buffer, 2, 2, { loop: 0 });
  const palette = [0x000000, 0xffffff];
  for (const delay of delays) {
    writer.addFrame(0, 0, 2, 2, [0, 1, 1, 0], { palette, delay });
  }
  return buffer.subarray(0, writer.end());
}

describe('getGifInfo', () => {
  it('counts frames and sums their delays in seconds', () => {
    expect(getGifInfo(createGif([10, 20, 50]))).toEqual({
      frames: 3,
      duration: 0.8
    });
  });

  it('counts frames with a delay below 2 hundredths as 10 hundredths', () => {
    expect(getGifInfo(createGif([0, 1, 2]))).toEqual({
      frames: 3,
      duration: 0.22
    });
  });

  it('throws for data that is not a GIF', () => {
    expect(() => getGifInfo(new Uint8Array([1, 2, 3, 4]))).toThrow();
  });
});

describe('buildTrimFilter', () => {
  it('trims to the range, resets timestamps and keeps a generated palette', () => {
    expect(buildTrimFilter(1.5, 3)).toBe(
      '[0:v]trim=start=1.5:end=3,setpts=PTS-STARTPTS,' +
        'split[a][b];[a]palettegen[p];[b][p]paletteuse'
    );
  });
});
