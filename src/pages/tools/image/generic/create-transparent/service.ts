import { areColorsSimilar } from '@utils/color';

/**
 * Makes every pixel that is similar to `fromColor` fully transparent.
 * Modifies the RGBA data in place and returns it.
 *
 * @param data RGBA pixel data (4 bytes per pixel), e.g. `ImageData.data`
 * @param fromColor The RGB color to make transparent
 * @param similarity Percentage (0-100) of similarity to still match `fromColor`
 */
export function makeColorTransparent(
  data: Uint8ClampedArray,
  fromColor: [number, number, number],
  similarity: number
): Uint8ClampedArray {
  for (let i = 0; i < data.length; i += 4) {
    const currentColor: [number, number, number] = [
      data[i],
      data[i + 1],
      data[i + 2]
    ];
    if (areColorsSimilar(currentColor, fromColor, similarity)) {
      data[i + 3] = 0; // alpha = 0 (transparent)
    }
  }
  return data;
}
