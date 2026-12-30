import { test, expect } from '@playwright/test';
import fs from 'fs';

// Read-only checks of the staff tools home, as an Owner. Nothing is created or changed.
test.beforeAll(() => {
  if (!fs.existsSync('.auth/staff.json')) {
    throw new Error('No saved staff session. Run: npm run save:staff  (sign in with your passkey, then close the window)');
  }
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  if (/login|sign-?in/i.test(page.url())) {
    throw new Error('Saved staff session has expired. Run: npm run save:staff');
  }
});

test('Home shows the test environment banner and Owner role @smoke', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible();
  await expect(page.getByText('internal-test.equityforge.io')).toBeVisible();
  await expect(page.getByText(/from your roles:.*Owner/i)).toBeVisible();
});

test('Home shows Owner requests and Staff summary cards @smoke', async ({ page }) => {
  await expect(page.getByText('Owner requests for you')).toBeVisible();
  await expect(page.getByText(/Across \d+ roles?/)).toBeVisible();
  await expect(page.getByRole('link', { name: /manage staff/i })).toBeVisible();
});

test('Home lists recent staff actions with a link to the full record @smoke', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Recent staff actions' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Full record' })).toBeVisible();
});

const navItems = ['Home', 'Organizations', 'Users', 'Projects', 'Reports', 'Content', 'Shared lists', 'Skills'];

test('Sidebar shows every section @smoke', async ({ page }) => {
  for (const name of navItems) {
    await expect(page.getByRole('link', { name: new RegExp(`^${name}`) }).first()).toBeVisible();
  }
});

for (const name of navItems.slice(1)) {
  test(`Sidebar link "${name}" opens its page`, async ({ page }) => {
    await page.getByRole('link', { name: new RegExp(`^${name}`) }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(new RegExp(name, 'i'));
  });
}

test('Manage staff opens the staff list', async ({ page }) => {
  await page.getByRole('link', { name: /manage staff/i }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/staff/i);
});
