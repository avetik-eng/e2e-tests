import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const PUBLIC_URL = process.env.BASE_URL ?? 'https://test-ef.equityforge.io';
const STAFF_URL = process.env.STAFF_URL ?? 'https://internal-test.equityforge.io';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Staff tools: signed in with a session you saved by hand (passkey sign-in can't be scripted).
    {
      name: 'staff',
      testMatch: /staff\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: STAFF_URL, storageState: '.auth/staff.json' },
    },
    // Public site, signed out.
    {
      name: 'public',
      testMatch: /public\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: PUBLIC_URL },
    },
    // Registration (EF-101): parked until BUG-02 is fixed. Run on purpose with: npx playwright test --project=registration
    {
      name: 'registration',
      testMatch: /org-registration\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: PUBLIC_URL, storageState: '.auth/owner.json' },
    },
  ],
});
