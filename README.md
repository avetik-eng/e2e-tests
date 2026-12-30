# Equity Forge E2E tests

Playwright tests for the QA environments:
- Staff tools: https://internal-test.equityforge.io (project `staff`)
- Public site: https://test-ef.equityforge.io (project `public`)

## First-time setup (Windows, PowerShell)

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
npm run save:staff     # a browser opens: sign in with your passkey, wait for Home, then close the window
npm run test:smoke
npm run report
```

Staff sign-in uses a passkey (fingerprint), which tests can't type. Instead you sign in once by hand
and the session is saved to `.auth/staff.json`. When tests say the session expired, run `npm run save:staff` again.

## Projects

| Project | What | Signed in |
| --- | --- | --- |
| staff | Staff tools, read-only checks | Saved session `.auth/staff.json` |
| public | Public site, signed out | No |
| registration | EF-101 registration, parked until BUG-02 is fixed | Saved session `.auth/owner.json` |

## Rules

- Never commit `.env` or `.auth/` (both are in .gitignore)
- Staff tests are read-only: they never approve, suspend or edit anything
- Test IDs (TC-xx) match the EF test case sheets
