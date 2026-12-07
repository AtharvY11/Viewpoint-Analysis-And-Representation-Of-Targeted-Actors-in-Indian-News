const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

async function run() {
  const screenshotDir = path.resolve('C:/Users/G Rekha/.gemini/antigravity-ide/brain/37a2f634-45cb-40c4-aca3-ada409834e92/screenshots');

  console.log('Launching Chrome for End-to-End Workflow Verification...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  // 1. Log in first so all protected routes are authorized
  console.log('Logging in with demo credentials...');
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
  await page.click('button:has-text("Fill Credentials")');
  await page.click('button[type="submit"]:has-text("Sign In")');
  await page.waitForTimeout(600);
  await page.fill('input[placeholder="123456"]', '123456');
  await page.click('button:has-text("Verify Code")');
  await page.waitForURL('**/analyze', { timeout: 10000 });
  console.log('Logged in and arrived at Analyze page!');

  // 2. Analyze Screen (Hindi Sample Flow)
  console.log('Capturing Analyze screen...');
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_analyze_screen.png') });

  // Load Hindi Sample
  console.log('Loading Hindi Sample in Analyze workspace...');
  await page.click('button:has-text("हिन्दी नमूना")');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_analyze_hindi_loaded.png') });

  // Click Analyse Document
  console.log('Submitting analysis...');
  await page.click('button:has-text("Analyse Document")');
  await page.waitForURL(/.*\/results\/.*/, { timeout: 10000 });
  await page.waitForTimeout(800);
  console.log('Arrived at Results page!');
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_results_screen.png') });

  // Open Statistics
  console.log('Navigating to Statistics page...');
  await page.click('a:has-text("Open Statistics")');
  await page.waitForURL(/.*\/statistics\/.*/, { timeout: 10000 });
  await page.waitForTimeout(800);
  console.log('Arrived at Statistics page!');
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_statistics_both.png') });

  // Scroll to charts in statistics
  console.log('Capturing Statistics charts...');
  await page.evaluate(() => window.scrollBy(0, 700));
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_statistics_charts.png') });

  // 3. History Screen
  console.log('Navigating to http://localhost:5173/history...');
  await page.goto('http://localhost:5173/history', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_history_screen.png') });

  // 4. Settings Screen (Developer Colab Tunnel Section)
  console.log('Navigating to http://localhost:5173/settings...');
  await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_settings_colab.png') });

  // Test Connection in Settings
  console.log('Testing GET /health in Settings developer section...');
  await page.click('button:has-text("Test Connection")');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_settings_test_health.png') });

  // 5. Profile Screen
  console.log('Navigating to http://localhost:5173/profile...');
  await page.goto('http://localhost:5173/profile', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(screenshotDir, 'e2e_profile_screen.png') });

  await browser.close();
  console.log('All End-to-End checks and screenshots finished successfully!');
}

run().catch((err) => {
  console.error('E2E Verification Error:', err);
  process.exit(1);
});
