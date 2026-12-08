import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

// Screenshot comparison, kept apart from the main tests: reference images
// depend on the operating system's fonts, so they are made and checked on the
// same machine (`npm run test:visual:update`, then `npm run test:visual`).
export default defineConfig({
  ...base,
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/__snapshots__/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, channel: process.env.CI ? undefined : 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' } },
  ],
});
