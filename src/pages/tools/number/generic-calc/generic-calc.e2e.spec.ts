import { expect, test } from '@playwright/test';

test('locks initial preset-bound fields and unlocks only custom fields', async ({
  page
}) => {
  await page.route('https://**/*', (route) => route.abort());
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/number/generic-calc/cable-voltage-drop');

  const row = (name: string) =>
    page
      .locator('div.MuiGrid-container')
      .filter({ has: page.locator(`input[type=radio][value="${name}"]`) })
      .last();

  for (const name of ['p', 'A']) {
    await expect(row(name).locator('input[type=number]')).toBeDisabled();
    await expect(row(name).locator('input[type=radio]')).toBeDisabled();
    await expect(row(name).getByRole('combobox').nth(0)).toBeDisabled();
    await expect(row(name).getByRole('combobox').nth(1)).toBeDisabled();
  }
  await expect(row('L').locator('input[type=number]')).toBeEnabled();
  await expect(row('x').locator('input[type=radio]')).toBeChecked();
  await expect(row('x').locator('input[type=number]')).toBeDisabled();

  const material = page.getByRole('combobox', { name: 'Preset' }).first();
  await material.click();
  await page.getByRole('option', { name: '<custom>', exact: true }).click();
  await expect(row('p').locator('input[type=number]')).toBeEnabled();
  await expect(row('p').locator('input[type=radio]')).toBeEnabled();
  await expect(row('A').locator('input[type=number]')).toBeDisabled();

  await material.click();
  await page.getByRole('option', { name: 'Aluminum', exact: true }).click();
  await expect(row('p').locator('input[type=number]')).toHaveValue('28.2');
  await expect(row('p').locator('input[type=number]')).toBeDisabled();

  await material.click();
  await page.getByRole('option', { name: 'Copper', exact: true }).click();
  await expect(row('p').locator('input[type=number]')).toBeDisabled();
  await expect(row('p').locator('input[type=radio]')).toBeDisabled();
});

test('keeps solve-for choices enabled for a calculator without presets', async ({
  page
}) => {
  await page.route('https://**/*', (route) => route.abort());
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/number/generic-calc/ohms-law');
  for (const name of ['V', 'I', 'R']) {
    await expect(
      page.locator(`input[type=radio][value="${name}"]`)
    ).toBeEnabled();
  }
  await expect(page.locator('input[type=radio][value="R"]')).toBeChecked();
});

test('disables preset-bound solve-for options on a narrow viewport', async ({
  page
}) => {
  await page.route('https://**/*', (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/number/generic-calc/cable-voltage-drop');
  await page
    .getByText('Solve for', { exact: true })
    .locator('..')
    .getByRole('combobox')
    .click();
  await expect(
    page.getByRole('option', { name: 'Resistivity', exact: true })
  ).toBeDisabled();
  await expect(
    page.getByRole('option', { name: 'Wire Area', exact: true })
  ).toBeDisabled();
  await expect(
    page.getByRole('option', { name: 'Length', exact: true })
  ).toBeEnabled();
});
