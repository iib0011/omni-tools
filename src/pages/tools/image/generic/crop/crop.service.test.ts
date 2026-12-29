import { describe, expect, it } from 'vitest';
import {
  cropSizeForHeight,
  cropSizeForWidth,
  fitCropToImage,
  heightForWidth,
  imageAspectRatio,
  widthForHeight
} from './service';

describe('imageAspectRatio', () => {
  it('returns the width divided by the height', () => {
    expect(imageAspectRatio({ width: 1920, height: 1080 })).toBeCloseTo(16 / 9);
  });

  it('returns undefined without a usable image size', () => {
    expect(imageAspectRatio(null)).toBeUndefined();
    expect(imageAspectRatio({ width: 0, height: 100 })).toBeUndefined();
    expect(imageAspectRatio({ width: 100, height: 0 })).toBeUndefined();
  });
});

describe('widthForHeight / heightForWidth', () => {
  it('derives the missing dimension from the aspect ratio', () => {
    expect(widthForHeight(100, 4 / 3)).toBe(133);
    expect(heightForWidth(400, 4 / 3)).toBe(300);
  });

  it('never returns zero for degenerate input', () => {
    expect(widthForHeight(0, 1)).toBe(1);
    expect(heightForWidth(100, 0)).toBe(1);
  });
});

describe('cropSizeForWidth / cropSizeForHeight', () => {
  it('keeps the image aspect ratio when a dimension is edited', () => {
    expect(cropSizeForWidth(800, 3 / 2)).toEqual({ width: 800, height: 533 });
    expect(cropSizeForHeight(600, 3 / 2)).toEqual({ width: 900, height: 600 });
  });
});

describe('fitCropToImage', () => {
  const image = { width: 1000, height: 500 };
  const aspect = 2;

  it('leaves a crop that already matches the ratio untouched', () => {
    expect(
      fitCropToImage({ x: 0, y: 0, width: 400, height: 200 }, aspect, image)
    ).toEqual({
      x: 0,
      y: 0,
      width: 400,
      height: 200
    });
  });

  it('shrinks an oversized crop to the image and keeps the ratio', () => {
    const fitted = fitCropToImage(
      { x: 0, y: 0, width: 4000, height: 4000 },
      aspect,
      image
    );
    expect(fitted).toEqual({ x: 0, y: 0, width: 1000, height: 500 });
  });

  it('pulls a crop that starts outside the image back inside', () => {
    const fitted = fitCropToImage(
      { x: 900, y: 400, width: 400, height: 200 },
      aspect,
      image
    );
    expect(fitted).toEqual({ x: 600, y: 300, width: 400, height: 200 });
  });

  it('keeps a 4:3 image crop proportional to the source', () => {
    const source = { width: 1600, height: 1200 };
    const fitted = fitCropToImage(
      { x: 0, y: 0, width: 800, height: 123 },
      4 / 3,
      source
    );
    expect(fitted.width / fitted.height).toBeCloseTo(4 / 3, 1);
  });
});
