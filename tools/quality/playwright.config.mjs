import { defineConfig } from '@playwright/test';
const api = process.env.E2E_API === '1';
export default defineConfig({
  testDir: './browser', timeout: 30000, retries: 0, workers: 1,
  outputDir: '../../test-results',
  reporter: [['list'], ['html', { outputFolder: '../../playwright-report', open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4173/AssistantHub/', browserName: 'chromium',
    trace: 'retain-on-failure', screenshot: 'only-on-failure', viewport: { width: 1280, height: 900 } },
  projects: [
    { name: 'offline', testMatch: 'offline.spec.mjs' },
    { name: 'api', testMatch: 'api.spec.mjs' }
  ],
  webServer: [
    { command: 'npm run preview', cwd: '../../', url: 'http://127.0.0.1:4173/AssistantHub/', reuseExistingServer: false },
    ...(api ? [{ command: 'npm start --prefix api', cwd: '../../', url: 'http://127.0.0.1:3100/api/health/ready', reuseExistingServer: false }] : [])
  ]
});
