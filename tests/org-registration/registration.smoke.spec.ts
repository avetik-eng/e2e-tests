import { test, expect } from '@playwright/test';
import { RegistrationPage, buildOrg } from '../pages/RegistrationPage';

// Parked: registration is out of the regular runs until BUG-02 is fixed.

test.describe('EF-101 organization registration', () => {
  test('TC-05 empty Basic Info cannot move on', async ({ page }) => {
    const reg = new RegistrationPage(page);
    await reg.open();
    await reg.next();
    await reg.expectOnStep(/basic info/i);
    await expect(page.getByText(/required/i).first()).toBeVisible();
  });

  test('TC-06 invalid email is rejected on Contact Info', async ({ page }) => {
    const reg = new RegistrationPage(page);
    const org = buildOrg({ email: 'lead@' });
    await reg.open();
    await reg.fillBasicInfo(org);
    await reg.next();
    await reg.fillCompanyDetails(org);
    await reg.next();
    await reg.fillContactInfo(org);
    await reg.next();
    // UI-02: errors appear only after Next.
    await expect(page.getByText(/valid email/i).first()).toBeVisible();
  });

  test('TC-02 register an informal organization', async ({ page }) => {
    const reg = new RegistrationPage(page);
    const org = buildOrg({ type: 'Informal Organization' });
    await reg.open();
    await reg.fillBasicInfo(org);
    await reg.next();
    await reg.fillCompanyDetails(org);
    await reg.next();
    await reg.fillContactInfo(org);
    await reg.next();
    await reg.expectOnStep(/admin settings/i);
    test.fixme(true, 'Step 4 (Admin Settings) not mapped yet: finish once manual run reaches it');
  });

  test.fixme('TC-09/TC-10 invite and accept a co-lead', async () => {
    // Needs step 4 details and a way to read the invite link (test inbox or API).
  });

  test.fixme('TC-13 public profile visible to a contributor', async () => {
    // Needs a finished registration (blocked by BUG-02 on resume) and a contributor account.
  });
});
