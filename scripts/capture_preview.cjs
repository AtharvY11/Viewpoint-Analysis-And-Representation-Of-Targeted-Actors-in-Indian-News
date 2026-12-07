const { chromium } = require('playwright');
const path = require('path');

async function capture() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1600 }
  });
  
  const htmlPath = path.join(__dirname, 'clean_paper_source.html');
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle' });
  
  await page.screenshot({
    path: path.join(__dirname, '..', 'clean_full_preview.png'),
    fullPage: true
  });
  
  await browser.close();
  console.log('Preview captured successfully.');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
