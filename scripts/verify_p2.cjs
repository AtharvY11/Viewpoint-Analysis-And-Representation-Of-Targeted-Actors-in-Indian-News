const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

async function run() {
  const screenshotDir = path.resolve('C:/Users/G Rekha/.gemini/antigravity-ide/brain/37a2f634-45cb-40c4-aca3-ada409834e92/screenshots');

  console.log('Launching Chrome for Phase 2 Auth Testing...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  // 1. Visit /register
  console.log('Navigating to http://localhost:5173/register...');
  await page.goto('http://localhost:5173/register', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(screenshotDir, 'p2_register_step1.png') });

  // Fill Step 1
  console.log('Filling Step 1...');
  await page.fill('input[placeholder="e.g. Radhika Roy"]', 'Vikram Sen');
  await page.fill('input[placeholder="journalist@media-outlet.in"]', 'vikram.sen@editorial.in');
  await page.fill('input[placeholder="Min. 12 characters"]', 'KashmirPolicy2026!Secure');
  await page.fill('input[placeholder="Re-enter password"]', 'KashmirPolicy2026!Secure');
  await page.waitForTimeout(600); // Let HIBP check finish
  await page.screenshot({ path: path.join(screenshotDir, 'p2_register_step1_filled.png') });

  // Click Continue to Profile
  console.log('Clicking Continue to Profile...');
  await page.click('button:has-text("Continue to Profile")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(screenshotDir, 'p2_register_step2_profile.png') });

  // Fill Step 2
  console.log('Filling Step 2...');
  await page.fill('input[placeholder="e.g. PTI / Daily Chronicle"]', 'The Indian Tribune');
  await page.fill('textarea[placeholder*="Briefly describe"]', 'Analysing daily parliamentary news on economy.');
  await page.click('button:has-text("Continue to Consent")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(screenshotDir, 'p2_register_step3_consent.png') });

  // Fill Step 3
  console.log('Submitting Step 3...');
  await page.check('input[type="checkbox"]:nth-of-type(1)');
  await page.click('button:has-text("Complete Registration")');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotDir, 'p2_register_verification_gate.png') });

  // 2. Visit /login
  console.log('Navigating to http://localhost:5173/login...');
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(screenshotDir, 'p2_login_screen.png') });

  // Click Demo Credentials
  console.log('Clicking Fill Credentials...');
  await page.click('button:has-text("Fill Credentials")');
  await page.waitForTimeout(300);
  await page.click('button[type="submit"]:has-text("Sign In")');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotDir, 'p2_login_mfa_step.png') });

  // Fill MFA
  console.log('Entering MFA code 123456...');
  await page.fill('input[placeholder="123456"]', '123456');
  await page.click('button:has-text("Verify Code")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotDir, 'p2_logged_in_dashboard.png') });

  await browser.close();
  console.log('Phase 2 verification successfully completed!');
}

run().catch((err) => {
  console.error('Error during Phase 2 verification:', err);
  process.exit(1);
});
