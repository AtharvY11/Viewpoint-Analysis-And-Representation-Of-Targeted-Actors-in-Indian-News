const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const page = await browser.newPage();
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          @page { size: letter; margin: 15mm; }
          body { font-family: 'Times New Roman', serif; font-size: 10pt; margin: 0; }
          .cols { column-count: 2; column-gap: 18pt; text-align: justify; }
        </style>
      </head>
      <body>
        <div class="cols">
          ${'<p>This is a test paragraph designed to verify that multi-page two-column layout flows continuously and naturally across page breaks in Chromium PDF rendering. The text wraps smoothly from column to column and page to page.</p>'.repeat(60)}
        </div>
      </body>
    </html>
  `;

  await page.setContent(html);
  await page.pdf({ path: 'col_test.pdf', format: 'Letter' });
  await browser.close();

  const data = fs.readFileSync('col_test.pdf');
  const matches = data.toString('latin1').match(/\/Type\s*\/Page\b/g);
  console.log('Detected pages:', matches ? matches.length : 0);
})();
