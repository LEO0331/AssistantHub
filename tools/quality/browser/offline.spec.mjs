import { test, expect } from '@playwright/test';
test('offline demo permits shortlist, portable export and blocks API access', async ({ page }) => {
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    return u.hostname === '127.0.0.1' ? route.continue() : route.abort();
  });
  await page.goto('./');
  await expect(page.getByRole('combobox', { name: 'Data source' })).toHaveValue('local');
  await expect(page.locator('option[value="api"]')).toBeDisabled();
  await page.getByRole('button', { name: 'List Mode' }).click();
  const row = page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Shortlist', exact: true }) }).first();
  await row.getByRole('button', { name: 'Shortlist', exact: true }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('talentShortlist') || '[]').length)).toBe(1);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.json$/);
  await page.reload();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('talentShortlist') || '[]').length)).toBe(1);
});
test('offline golden control contract stays stable', async ({ page }) => {
  await page.goto('./');
  const actual = await page.getByRole('combobox', { name: 'Data source' }).locator('option').evaluateAll(options =>
    options.map(option => ({ value: option.value, disabled: option.disabled })));
  expect(actual).toEqual([{ value: 'local', disabled: false }, { value: 'mock-api', disabled: false }, { value: 'api', disabled: true }]);
  await expect(page.getByRole('group', { name: 'Pool setup' })).toBeVisible();
  await page.getByRole('group', { name: 'Pool setup' }).screenshot({ path: 'test-results/offline-pool-setup.png', animations: 'disabled' });
});
