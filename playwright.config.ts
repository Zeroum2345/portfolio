import { defineConfig, devices } from '@playwright/test';

// Playwright is pinned to 1.59.0: newer versions cannot drive the last WebKit built for macOS 14
const url = 'http://localhost:4322/portfolio/';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: url },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  // the built site, not the dev server. --ignore-lock keeps Astro in the foreground when an AI agent runs the tests
  webServer: { command: 'npm run build && npm run preview -- --port 4322 --ignore-lock', url, reuseExistingServer: false },
});
