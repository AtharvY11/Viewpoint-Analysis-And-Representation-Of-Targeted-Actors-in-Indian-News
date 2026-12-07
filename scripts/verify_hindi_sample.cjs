const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/analyze', { waitUntil: 'networkidle' });

  const hindiInput = `पुणे में सड़क बुनियादी ढांचे से जुड़े एक घटनाक्रम में, कौथर बिन हानिया ने कहा कि जब मैंने हिंद रजब की असल ऑडियो रिकॉर्डिंग सुनी, वह आवाज़ मेरा पीछा करती रही। मैंने यह फ़िल्म इसलिए बनाई क्योंकि ऐसा न करके मैं भी उस घटना में खुद को लिप्त महसूस करती। इतिहासकारों का मानना है कि कौथर बिन हानिया और शाहजहां का वैवाहिक जीवन प्रेम और आपसी लगाव से भरपूर था।`;

  await page.locator('textarea').fill(hindiInput);
  await page.locator('button:has-text("Analyse Document")').click();

  await page.waitForURL(/\/results\//, { timeout: 10000 });
  await page.waitForTimeout(1200);

  const content = await page.content();
  const hasKaouther = content.includes('कौथर बिन हानिया');
  const hasShahjahan = content.includes('शाहजहां');

  console.log(`[*] Hindi Result: Kaouther: ${hasKaouther ? 'PASS' : 'FAIL'}, Shahjahan: ${hasShahjahan ? 'PASS' : 'FAIL'}`);

  const screenshotPath = path.resolve('C:/Users/G Rekha/.gemini/antigravity-ide/brain/37a2f634-45cb-40c4-aca3-ada409834e92/screenshots/hindi_sample_verified.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });

  await browser.close();
})();
