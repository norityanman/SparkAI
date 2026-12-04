// Builds the curriculum PDF from index.html with Playwright (Chromium).
// Usage: node build_pdf.js <NotoSansJP.ttf> <out.pdf>
// The font is copied next to index.html temporarily (not committed).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [fontSrc, out] = process.argv.slice(2);
const dir = __dirname;
const fontDst = path.join(dir, 'NotoSansJP.ttf');

(async () => {
  fs.copyFileSync(fontSrc, fontDst);
  try {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('file://' + path.join(dir, 'index.html'));
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#8a94a6;text-align:right;padding-right:15mm;"><span class="pageNumber"></span></div>',
    });
    const sections = await page.evaluate(() => document.querySelectorAll('section.page').length);
    console.log('sections:', sections);
    await browser.close();
  } finally {
    fs.unlinkSync(fontDst);
  }
})();
