const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

async function run() {
  const screenshotDir = path.resolve('C:/Users/G Rekha/.gemini/antigravity-ide/brain/37a2f634-45cb-40c4-aca3-ada409834e92/screenshots');
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  console.log('Launching Chrome from local installation...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

  // 1. Hero Screenshot
  console.log('Capturing Hero screenshot...');
  await page.screenshot({ path: path.join(screenshotDir, 'p1_hero_desktop.png') });

  // 2. Scroll to live example
  console.log('Testing Live Example...');
  const exampleSection = await page.$('#live-example');
  if (exampleSection) {
    await exampleSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, 'p1_live_example_en.png') });

    // Click Hindi sample button
    console.log('Clicking Hindi sample button...');
    const hiButton = await page.getByRole('button', { name: 'हिन्दी नमूना' });
    if (hiButton) {
      await hiButton.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(screenshotDir, 'p1_live_example_hi.png') });
    }

    // Hover on 'किसान संयुक्त मोर्चा' to test Entity Lens
    console.log('Testing Entity Lens on Hindi entity...');
    const entityCard = await page.getByRole('heading', { name: 'किसान संयुक्त मोर्चा' });
    if (entityCard) {
      await entityCard.hover();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(screenshotDir, 'p1_entity_lens_active.png') });
    }
  }

  // 3. Test Dark Mode
  console.log('Testing Dark Mode toggle...');
  const themeToggle = await page.getByLabel(/Dark Theme|Light Theme/);
  if (themeToggle) {
    await themeToggle.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, 'p1_dark_mode.png') });
  }

  // 4. Test Hindi UI Language Switcher
  console.log('Testing Hindi UI translation switch...');
  const langHiButton = await page.getByRole('button', { name: 'हिन्दी' }).first();
  if (langHiButton) {
    await langHiButton.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, 'p1_ui_hindi_mode.png') });
  }

  await browser.close();
  console.log('Verification complete! Screenshots saved in:', screenshotDir);
}

run().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
