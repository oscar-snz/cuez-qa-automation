import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/global-setup.ts',

  // The public demo is shared and can be slow: generous timeouts, and one retry
  // locally (two on CI) to absorb a data reset in the middle of a test.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: isCI ? 2 : 1,
  // Each test owns its own room, so tests can run in parallel. Kept low to be
  // polite to a shared public service.
  workers: 2,
  fullyParallel: true,
  forbidOnly: isCI,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'report', open: 'never' }],
    ['junit', { outputFile: 'report/junit.xml' }],
  ],

  use: {
    baseURL: env.baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Video and a final screenshot for every UI test, so report/ doubles as evidence of a run.
    // Traces are only kept for failures, to keep the report small.
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'on',
  },

  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'chromium', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
  ],
});
