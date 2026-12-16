import { expect, test } from '@playwright/test';
import path from 'path';

test.describe('Crop image aspect ratio lock', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/image-generic/crop');
    await page
      .locator('input[type="file"]')
      .setInputFiles(path.join(__dirname, '../create-transparent/test.png'));
  });

  test('the width and height fields stay proportional once the lock is on', async ({
    page
  }) => {
    const lock = page.getByText('Lock aspect ratio');
    await expect(lock).toBeVisible();

    // Without the lock the two fields are independent.
    await page.getByTestId('crop-width-input').fill('400');
    await page.getByTestId('crop-height-input').fill('300');
    await page.getByTestId('crop-width-input').fill('800');
    await expect(page.getByTestId('crop-height-input')).toHaveValue('300');

    await lock.click();

    // The lock re-fits the crop to the source ratio, then keeps it while either
    // side is edited. Compare against the ratio the lock itself produced.
    const ratioOf = async () =>
      Number(await page.getByTestId('crop-width-input').inputValue()) /
      Number(await page.getByTestId('crop-height-input').inputValue());

    const lockedRatio = await ratioOf();

    await page.getByTestId('crop-width-input').fill('200');
    expect(await ratioOf()).toBeCloseTo(lockedRatio, 1);

    await page.getByTestId('crop-height-input').fill('100');
    expect(await ratioOf()).toBeCloseTo(lockedRatio, 1);
  });

  test('turning the lock off leaves the fields independent again', async ({
    page
  }) => {
    const lock = page.getByText('Lock aspect ratio');
    await lock.click();
    await lock.click();

    await page.getByTestId('crop-width-input').fill('400');
    await page.getByTestId('crop-height-input').fill('300');
    await page.getByTestId('crop-width-input').fill('800');

    await expect(page.getByTestId('crop-height-input')).toHaveValue('300');
  });
});
