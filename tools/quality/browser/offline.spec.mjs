import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const baseline = JSON.parse(readFileSync(new URL('./fixtures/pool-setup.golden.json', import.meta.url), 'utf8'));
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
  const image = await page.getByRole('group', { name: 'Pool setup' }).screenshot({ path: 'test-results/offline-pool-setup.png', animations: 'disabled' });
  const actualImage = await page.evaluate(async ({ png, cols, rows }) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + png;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, img.width, img.height);
    const rgb = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const totals = [0, 0, 0];
      let count = 0;
      for (let y = Math.floor(r * img.height / rows); y < Math.floor((r + 1) * img.height / rows); y++)
        for (let x = Math.floor(c * img.width / cols); x < Math.floor((c + 1) * img.width / cols); x++) {
          const i = 4 * (y * img.width + x);
          for (let k = 0; k < 3; k++) totals[k] += data[i + k];
          count++;
        }
      rgb.push(totals.map(sum => Math.round(sum / count)));
    }
    return { width: img.width, height: img.height, rgb };
  }, { png: image.toString('base64'), cols: baseline.cols, rows: baseline.rows });
  expect(actualImage.width).toBe(baseline.width);
  expect(actualImage.height).toBe(baseline.height);
  const differences = actualImage.rgb.flatMap((tile, i) => tile.map((value, j) => Math.abs(value - baseline.rgb[i][j])));
  expect(differences.reduce((sum, n) => sum + n, 0) / differences.length).toBeLessThanOrEqual(5);
  expect(Math.max(...differences)).toBeLessThanOrEqual(30);
});
