import { describe, expect, it } from 'vitest';
import { makeColorTransparent } from './service';

const rgba = (...px: number[][]) => new Uint8ClampedArray(px.flat());

describe('makeColorTransparent', () => {
  it('sets alpha to 0 for pixels matching the color', () => {
    const data = rgba([255, 255, 255, 255]);
    makeColorTransparent(data, [255, 255, 255], 10);
    expect(Array.from(data)).toEqual([255, 255, 255, 0]);
  });

  it('leaves non-matching pixels untouched', () => {
    const data = rgba([255, 0, 0, 255]);
    makeColorTransparent(data, [255, 255, 255], 10);
    expect(Array.from(data)).toEqual([255, 0, 0, 255]);
  });

  it('only makes the matching pixels transparent in a mixed image', () => {
    const data = rgba(
      [255, 255, 255, 255],
      [0, 0, 0, 255],
      [255, 255, 255, 255]
    );
    makeColorTransparent(data, [255, 255, 255], 10);
    expect(Array.from(data)).toEqual([
      ...[255, 255, 255, 0],
      ...[0, 0, 0, 255],
      ...[255, 255, 255, 0]
    ]);
  });

  it('matches similar colors according to the similarity percentage', () => {
    const lightGray = [240, 240, 240, 255];
    const strict = rgba(lightGray);
    makeColorTransparent(strict, [255, 255, 255], 1);
    expect(strict[3]).toBe(255);

    const loose = rgba(lightGray);
    makeColorTransparent(loose, [255, 255, 255], 10);
    expect(loose[3]).toBe(0);
  });

  it('never writes an opaque alpha to a matched pixel', () => {
    const data = rgba([10, 20, 30, 255]);
    makeColorTransparent(data, [10, 20, 30], 0);
    expect(data[3]).toBe(0);
  });
});
