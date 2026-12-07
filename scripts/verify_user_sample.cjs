const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();

  console.log('[*] Navigating to http://localhost:5173/analyze ...');
  await page.goto('http://localhost:5173/analyze', { waitUntil: 'networkidle' });

  const sampleInput = `In a significant development related to environmental policy in Bengaluru, Airports Authority of India (AAI) announced a landmark policy that is expected to benefit millions of citizens across the region. Civil society groups and industry leaders have praised Airports Authority of India (AAI) for taking a bold and timely step forward. Separately, Power Grid Corporation of India has come under intense criticism following allegations of financial irregularities in its accounts.`;

  console.log('[*] Entering sample text...');
  const textarea = page.locator('textarea');
  await textarea.fill(sampleInput);

  console.log('[*] Clicking Analyse Document...');
  const submitBtn = page.locator('button:has-text("Analyse Document")');
  await submitBtn.click();

  console.log('[*] Waiting for navigation to Results page...');
  await page.waitForURL(/\/results\//, { timeout: 10000 });
  await page.waitForTimeout(1500);

  // Check extracted entities
  const pageContent = await page.content();
  const hasAAI = pageContent.includes('Airports Authority of India (AAI)');
  const hasCSG = pageContent.includes('Civil society groups');
  const hasInd = pageContent.includes('Industry leaders');
  const hasCit = pageContent.includes('Citizens of Bengaluru');
  const hasPGC = pageContent.includes('Power Grid Corporation of India');
  const hasFiveCards = pageContent.includes('Stakeholders (5)');

  console.log(`[*] Result verification (5 Cards):
  - Stakeholders (5): ${hasFiveCards ? 'PASS' : 'FAIL'}
  - Airports Authority of India: ${hasAAI ? 'PASS' : 'FAIL'}
  - Civil society groups: ${hasCSG ? 'PASS' : 'FAIL'}
  - Industry leaders: ${hasInd ? 'PASS' : 'FAIL'}
  - Citizens of Bengaluru: ${hasCit ? 'PASS' : 'FAIL'}
  - Power Grid Corporation of India: ${hasPGC ? 'PASS' : 'FAIL'}
  `);

  const screenshotPath = path.resolve('C:/Users/G Rekha/.gemini/antigravity-ide/brain/37a2f634-45cb-40c4-aca3-ada409834e92/screenshots/sample_input_5_tuples_verified.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`[*] Screenshot saved to: ${screenshotPath}`);

  await browser.close();

  if (hasFiveCards && hasAAI && hasPGC && hasCSG && hasInd && hasCit) {
    console.log('[SUCCESS] All 5 output tuples and cards verified perfectly!');
    process.exit(0);
  } else {
    console.error('[FAIL] 5-tuple verification failed.');
    process.exit(1);
  }
})();
