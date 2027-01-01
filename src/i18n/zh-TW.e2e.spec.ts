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
  await expect(page.getByRole('listbox')).not.toContainText('简体');
  await page.getByRole('option', { name: '簡體中文', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await page.reload();
  await expect(selector).toHaveText('简体中文');

  await selector.click();
  await page.getByRole('option', { name: '正體中文（台灣）' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
  await page.reload();
  await expect(page.getByPlaceholder('搜尋所有工具')).toBeVisible();
});

test('updates a cron explanation when switching languages without retyping', async ({
  page
}) => {
  await page.goto('/time/crontab-guru');
  await page.getByTestId('text-input').fill('*/5 * * * *');
  await expect(page.getByTestId('text-result')).toHaveValue('每 5 分鐘');

  await page.locator('header [role="combobox"]').click();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(page.getByTestId('text-result')).toHaveValue('Every 5 minutes');
});

test('applies the localized example input and options together', async ({
  page
}) => {
  await page.goto('/string/base64');
  const cards = page.locator('#examples h2');
  await expect(cards).toHaveText([
    '將文字編碼為 Base64',
    '將 Base64 還原成文字'
  ]);
  await cards.first().click();
  await expect(page.getByTestId('text-input')).toHaveValue('你好，世界！');
  const encoded = await page.getByTestId('text-result').inputValue();
  await cards.last().click();
  await expect(page.getByTestId('text-input')).toHaveValue(encoded);
  await expect(page.getByTestId('text-result')).toHaveValue('你好，世界！');
  await page.locator('header [role="combobox"]').click();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(cards.first()).toHaveText('Encode data in UTF-8 with Base64');
  await expect(page.getByTestId('text-input')).toHaveValue(encoded);
});

test('translates the port range details and the language choices', async ({
  page
}) => {
  await page.goto('/number/random-port-generator');
  await expect(
    page.getByText('已註冊連接埠', { exact: true }).first()
  ).toBeVisible();
  await expect(page.getByText(/1024 到 49151 為使用者連接埠/)).toBeVisible();
  await page.goto('/image-generic/image-to-text');
  await page.getByRole('combobox').filter({ hasText: '英文' }).first().click();
  await page.getByRole('option', { name: '正體中文', exact: true }).click();
  await expect(
    page.getByRole('combobox').filter({ hasText: /^正體中文$/ })
  ).toBeVisible();
});

test('uses the Taiwanese affixes from the selected example in the result', async ({
  page
}) => {
  await page.goto('/list/wrap');
  await page
    .locator('#examples h2')
    .filter({ hasText: '加上自訂字首和字尾' })
    .click();
  await expect(page.getByTestId('text-result')).toHaveValue(
    '字首-蘋果-字尾,字首-香蕉-字尾,字首-柳橙-字尾'
  );
});

test('uses the localized TSV options and applies the headerless example', async ({
  page
}) => {
  await page.goto('/csv/tsv-to-json');
  await expect(
    page.getByText('括住欄位內容的引號', { exact: true }).first()
  ).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'cities.tsv',
    mimeType: 'text/tab-separated-values',
    buffer: Buffer.from('城市\t地址\n台北\t"中山路\t一樓\n辦公室"')
  });
  await expect(page.getByTestId('text-result')).toHaveValue(
    JSON.stringify([{ 城市: '台北', 地址: '中山路\t一樓\n辦公室' }], null, 2)
  );
  await page
    .locator('#examples h2')
    .filter({ hasText: '轉換沒有欄名的表格' })
    .click();
  await expect(page.getByTestId('text-result')).toHaveValue(
    '[["正方形","三角形","圓形"],["立方體","圓錐體","球體"]]'
  );
});

test('explains an unclosed quote in the selected language and recovers after editing', async ({
  page
}) => {
  await page.goto('/csv/csv-to-json');
  const input = page.getByTestId('text-input');
  const output = page.getByTestId('text-result');
  await input.fill('城市,人數\n"台北,0');
  await expect(output).toHaveValue('欄位結尾缺少引號。');
  await page.locator('header [role="combobox"]').click();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(output).toHaveValue(
    'A quoted field is missing its closing quote.'
  );
  await input.fill('城市,人數\n"台北\n信義區",0\n台南');
  await expect(output).toHaveValue(
    JSON.stringify(
      [
        { 城市: '台北\n信義區', 人數: 0 },
        { 城市: '台南', 人數: '' }
      ],
      null,
      2
    )
  );
  await input.clear();
  await expect(output).toHaveValue('');
});

test('keeps the CSV example and result when switching localized option labels', async ({
  page
}) => {
  await page.goto('/csv/change-csv-separator');
  await expect(
    page.getByText('CSV 輸入設定', { exact: true }).first()
  ).toBeVisible();
  await page
    .locator('#examples h2')
    .filter({ hasText: '用分號分隔欄位' })
    .click();
  const input = page.getByTestId('text-input');
  const output = page.getByTestId('text-result');
  await expect(input).toHaveValue(/^國家,人口,密度\n/);
  await expect(output).toHaveValue(/^國家;人口;密度\n/);
  const original = await input.inputValue();
  const result = await output.inputValue();

  await page.locator('header [role="combobox"]').click();
  await page.getByRole('option', { name: 'Русский' }).click();
  await expect(
    page.getByText('Параметры исходного CSV', { exact: true }).first()
  ).toBeVisible();
  await expect(input).toHaveValue(original);
  await expect(output).toHaveValue(result);
});
