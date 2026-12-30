import { Page, expect } from '@playwright/test';
import path from 'path';

export type OrgData = {
  name: string;
  tagline: string;
  description: string;
  type: 'Nonprofit Organization' | 'Informal Organization' | 'Public-IP Project';
  sector: string;
  location: string;      // text typed into the type-ahead
  size: string;
  workplace: 'Remote' | 'Onsite' | 'Hybrid';
  email: string;
  primaryContact?: string;
  website?: string;
};

export function buildOrg(overrides: Partial<OrgData> = {}): OrgData {
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
  return {
    name: `QA Org ${stamp}`,
    tagline: 'Automated test organization',
    description: 'Created by Playwright for EF-101 testing. Safe to delete.',
    type: 'Nonprofit Organization',
    sector: 'Science & Technology',
    location: 'Los Angeles',
    size: '1-10 team members',
    workplace: 'Remote',
    email: `qa-org-${stamp}@example.org`,
    primaryContact: 'QA Lead',
    website: 'https://www.example.org',
    ...overrides,
  };
}

// Page object for the 4-step registration: Basic Info, Company Details, Contact Info, Admin Settings.
export class RegistrationPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto(process.env.REGISTRATION_PATH ?? '/organizations/new');
  }

  next() {
    return this.page.getByRole('button', { name: /^next/i }).click();
  }

  // Step 1: Basic Info
  async fillBasicInfo(org: OrgData) {
    // TODO: confirm the organization name label on step 1.
    await this.page.getByLabel(/organization name|^name/i).first().fill(org.name);
    await this.page.getByLabel(/tagline/i).fill(org.tagline);
    await this.page.getByLabel(/description/i).fill(org.description);
    await this.page.locator('input[type="file"]').setInputFiles(path.join(__dirname, '../fixtures/logo.png'));
  }

  // Step 2: Company Details
  async fillCompanyDetails(org: OrgData) {
    await this.selectOption(/organization type/i, org.type);
    await this.selectOption(/sector/i, org.sector);
    const hq = this.page.getByLabel(/headquarters location/i);
    await hq.fill(org.location);
    await this.page.getByRole('option').first().click(); // pick the first type-ahead suggestion
    await this.selectOption(/^size/i, org.size);
    await this.page.getByLabel(org.workplace, { exact: true }).check();
  }

  // Step 3: Contact Info
  async fillContactInfo(org: OrgData) {
    await this.page.getByLabel(/^email/i).first().fill(org.email);
    if (org.primaryContact) await this.page.getByLabel(/^primary contact$/i).fill(org.primaryContact);
    if (org.website) await this.page.getByLabel(/website/i).fill(org.website);
  }

  // Custom dropdowns: open by label, then click the option text.
  private async selectOption(label: RegExp, option: string) {
    await this.page.getByLabel(label).click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  async expectOnStep(name: RegExp) {
    await expect(this.page.getByText(name).first()).toBeVisible();
  }
}
