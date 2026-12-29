import { defineConfig, devices } from '@playwright/test';

// End-to-end tests against the production build (`npm run build` first).
// Locally they use the installed Chrome; in CI, Playwright's Chromium.
const PORT = Number(process.env.PORT || 3200);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    channel: process.env.CI ? undefined : 'chrome',
    // The theme follows the system on a first visit: the tests start at night, as most visitors do.
    colorScheme: 'dark',
    // A French browser, as most visitors have: an English one is offered the English pages.
    locale: 'fr-FR',
  },
  projects: [
    // The other engines read the pages: what they could break is layout. Safari's also piles up the folders.
    ...(process.env.CI
      ? [
          { name: 'firefox', testMatch: 'pages.spec.ts', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', testMatch: ['pages.spec.ts', 'build.spec.ts'], use: { ...devices['iPhone 14'] } },
        ]
      : []),
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
