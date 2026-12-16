import { test, expect } from '@playwright/test';
test('real browser recruiter transition persists and appears in audit history', async ({ page, request }) => {
  test.skip(process.env.E2E_API !== '1', 'Disposable MySQL API only');
  const auth = await request.post('http://127.0.0.1:3100/api/auth/login', { data: {
    email: process.env.BOOTSTRAP_USER_EMAIL, password: process.env.BOOTSTRAP_USER_PASSWORD
  }});
  expect(auth.ok()).toBeTruthy();
  const { accessToken } = await auth.json();
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Data source' }).selectOption('api');
  await page.getByRole('textbox', { name: 'API email' }).fill(process.env.BOOTSTRAP_USER_EMAIL);
  await page.getByLabel('API password').fill(process.env.BOOTSTRAP_USER_PASSWORD);
  await page.getByRole('button', { name: 'Sign in to API' }).click();
  await page.getByRole('button', { name: 'View hiring workflow for Demo Candidate 01' }).click();
  await expect(page.getByText('Current status:', { exact: false })).toContainText('New');
  await page.getByLabel('Next status').selectOption('Contacted');
  await page.getByRole('button', { name: 'Confirm server transition' }).click();
  await expect(page.getByText('Current status:', { exact: false })).toContainText('Contacted');
  await expect(page.getByText('New → Contacted')).toBeVisible();
  const response = await request.get('http://127.0.0.1:3100/api/candidates/00000000-0000-4000-8000-000000000001/application', {
    headers: { Authorization: 'Bearer ' + accessToken }
  });
  expect(await response.json()).toMatchObject({ status: 'Contacted', version: 2 });
});
