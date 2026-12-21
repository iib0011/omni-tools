import { expect, test } from '@playwright/test';

test.use({ locale: 'zh-TW' });

test('detects Traditional Chinese and remembers the selected Chinese variant', async ({
  page
}) => {
  await page.goto('/');
  const selector = page.locator('header [role="combobox"]');
  await expect(selector).toHaveText('正體中文（台灣）');
  await expect(page.getByPlaceholder('搜尋所有工具')).toBeVisible();

  await selector.click();
  await page.getByRole('option', { name: '简体中文' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await page.reload();
  await expect(selector).toHaveText('简体中文');

  await selector.click();
  await page.getByRole('option', { name: '正體中文（台灣）' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
  await page.reload();
  await expect(page.getByPlaceholder('搜尋所有工具')).toBeVisible();
});
