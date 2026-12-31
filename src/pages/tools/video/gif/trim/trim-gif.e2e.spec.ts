import { expect, test } from '@playwright/test';
import { Buffer } from 'buffer';
import { GifReader, GifWriter } from 'omggif';

// 10 frames of 0.1 s each, every frame a different color, 1 s in total.
function createGif(): Buffer {
  const buffer = Buffer.alloc(16 * 1024);
  const writer = new GifWriter(buffer, 8, 8, { loop: 0 });
  for (let frame = 0; frame < 10; frame++) {
    const palette = [frame * 0x101010, 0xffffff];
    writer.addFrame(0, 0, 8, 8, new Array(64).fill(0), {
      palette,
      delay: 10
    });
  }
  return buffer.subarray(0, writer.end());
}

async function download(page: import('@playwright/test').Page) {
  const downloadPromise = page.waitForEvent('download');
  await page.getByText('Download').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  return { name: download.suggestedFilename(), data: Buffer.concat(chunks) };
}

test.describe('Trim GIF tool', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gif/trim');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'animation.gif',
      mimeType: 'image/gif',
      buffer: createGif()
    });
    await expect(page.getByText('GIF length: 1 s (10 frames)')).toBeVisible();
  });

  test('should fill the end time with the GIF length', async ({ page }) => {
    await expect(page.locator('input[name="end"]')).toHaveValue('1');
  });

  test('should keep only the frames inside the time range', async ({
    page
  }) => {
    // FFmpeg is downloaded on first use: leave the poll below time to finish within the test
    test.setTimeout(180_000);
    await page.locator('input[name="start"]').fill('0.3');
    await page.locator('input[name="end"]').fill('0.8');

    await expect
      .poll(
        async () => {
          const { data } = await download(page);
          return new GifReader(new Uint8Array(data)).numFrames();
        },
        { timeout: 150_000 }
      )
      .toBe(5);

    const { name, data } = await download(page);
    expect(name).toBe('animation_trimmed.gif');
    const reader = new GifReader(new Uint8Array(data));
    expect(reader.width).toBe(8);
    expect(reader.height).toBe(8);
  });
});
