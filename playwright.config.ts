import {defineConfig} from '@playwright/test';

export default defineConfig({
  testMatch: /(e2e|tests)\/.*\.spec\.(ts|mjs)$/,
  workers: 3,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'line',
  use: {
    baseURL: 'http://127.0.0.1:4171',
    // GitHub keeps these for a failed run, since a failure there may not repeat on another machine.
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    launchOptions: {executablePath: process.env.CHROMIUM_PATH || undefined},
  },
  webServer: {
    command: 'node tests/browser-servers.mjs',
    url: 'http://127.0.0.1:4170',
    gracefulShutdown: {signal: 'SIGTERM', timeout: 5000},
  },
});
