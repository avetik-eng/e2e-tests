import { test, expect, Page } from '@playwright/test';

// Runs signed out: checks the entry point and sign-up form seen in manual testing (Dec 16).
test.use({ storageState: { cookies: [], origins: [] } });

// The modal's two options are links whose names include their description,
// which keeps them apart from other "Sign up to volunteer" links on the page.
const volunteerCard = (page: Page) => page.getByRole('link', { name: /Sign up to volunteer.*Build a profile/i });
const orgCard = (page: Page) => page.getByRole('link', { name: /Post a volunteer role.*Register your organization/i });

async function openJoinModal(page: Page) {
  await page.goto('/');
  await page.getByRole('link', { name: /sign up free/i }).or(page.getByRole('button', { name: /sign up free/i })).first().click();
  await expect(page.getByText('Join Equity Forge')).toBeVisible();
}

test('Join modal offers volunteer and organization paths @smoke', async ({ page }) => {
  await openJoinModal(page);
  await expect(volunteerCard(page)).toBeVisible();
  await expect(orgCard(page)).toBeVisible();
});

test('Organization sign-up form shows all account fields', async ({ page }) => {
  await openJoinModal(page);
  await orgCard(page).click();
  await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();
  for (const label of [/first name/i, /last name/i, /email address/i, /^password/i, /confirm password/i]) {
    await expect(page.getByLabel(label)).toBeVisible();
  }
  await expect(page.getByRole('button', { name: /create account/i })).toBeVisible();
});
