const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// We will write the complete HTML content into an html file and then convert to PDF
async function buildPaperPdf() {
  const htmlPath = path.resolve(__dirname, 'paper_source.html');
  const pdfPath = path.resolve(__dirname, '..', 'VARTA_IEEE_Research_Paper.pdf');

  console.log('[*] Launching Chromium to generate PDF...');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle' });

  // Print PDF with standard IEEE margins
  await page.pdf({
    path: pdfPath,
    format: 'Letter',
    printBackground: true,
    margin: {
      top: '18mm',
      bottom: '20mm',
      left: '14mm',
      right: '14mm',
    },
    displayHeaderFooter: true,
    headerTemplate: `
      <div style="font-family: 'Times New Roman', serif; font-size: 8pt; width: 100%; display: flex; justify-content: space-between; padding: 0 14mm; color: #555;">
        <span>IEEE TRANSACTIONS ON COMPUTATIONAL LINGUISTICS &amp; MULTILINGUAL INFORMATION EXTRACTION, VOL. 18, 2026</span>
        <span>VARTA: ENTITY-CENTRIC OPINION EXTRACTION IN INDIAN NEWS</span>
      </div>
    `,
    footerTemplate: `
      <div style="font-family: 'Times New Roman', serif; font-size: 8pt; width: 100%; display: flex; justify-content: space-between; padding: 0 14mm; color: #555;">
        <span>PROJECT VARTA — COMPUTATIONAL JOURNALISM &amp; VERIFIED OPINION MINING</span>
        <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
      </div>
    `,
  });

  await browser.close();

  // Check generated page count
  const pdfBuffer = fs.readFileSync(pdfPath);
  const pageMatches = pdfBuffer.toString('latin1').match(/\/Type\s*\/Page\b/g);
  const numPages = pageMatches ? pageMatches.length : 0;
  console.log(`[SUCCESS] PDF generated at: ${pdfPath}`);
  console.log(`[*] Total Pages: ${numPages}`);
  return numPages;
}

buildPaperPdf();
