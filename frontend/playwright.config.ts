import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests against the full app (Spring Boot serving the Angular build).
 * CI starts the jar, then runs: E2E_BASE_URL=http://localhost:8080 npx playwright test
 * Each test carries its Xray Test key as a "test_key" annotation, exported into the JUnit report.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: process.env['E2E_BASE_URL'] ?? 'http://localhost:8080',
    // Locally, reuse the installed Chrome instead of downloading browsers.
    channel: process.env['CI'] ? undefined : 'chrome',
  },
  reporter: [
    ['list'],
    ['junit', { outputFile: 'test-results/junit.xml', embedAnnotationsAsProperties: true }],
  ],
});
