import { defineConfig, devices } from '@playwright/test';

const PORT = 8099;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

/** Browser checks against the static web export in `dist/` (`npx expo export -p web`). */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    // Checks run without animations, so they never see content halfway through a transition.
    // A test of motion itself opts back in with test.use({ reducedMotion: 'no-preference' }).
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx expo serve --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
  },
});
