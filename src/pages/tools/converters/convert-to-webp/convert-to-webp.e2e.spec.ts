import { expect, test } from '@playwright/test';
import Jimp from 'jimp';

test('uses the selected WebP background color for transparent pixels', async ({
  page
}) => {
  await page.goto('/converters/convert-to-webp');

  const transparentImage = new Jimp(16, 16, 0x00000000);
  await page.locator('input[type="file"]').setInputFiles({
    name: 'transparent.png',
    mimeType: Jimp.MIME_PNG,
    buffer: await transparentImage.getBufferAsync(Jimp.MIME_PNG)
  });

  const result = page.getByRole('img', { name: 'Result', exact: true });
  await expect(result).toBeVisible();
  const initialSrc = await result.evaluate(
    (image: HTMLImageElement) => image.src
  );

  await page.getByTestId('background-color-input').fill('#ff0000');
  await expect(result).not.toHaveAttribute('src', initialSrc);

  const [red, green, blue, alpha] = await result.evaluate(
    async (image: HTMLImageElement) => {
      await image.decode();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(image, 0, 0);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data);
    }
  );

  // WebP encoding can shift color channels slightly.
  expect(red).toBeGreaterThanOrEqual(250);
  expect(green).toBeLessThanOrEqual(5);
  expect(blue).toBeLessThanOrEqual(5);
  expect(alpha).toBe(255);
});
