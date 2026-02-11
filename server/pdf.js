let puppeteer;
try {
  puppeteer = require('puppeteer');
} catch {
  puppeteer = null;
}

const PORT = process.env.PORT || 3000;

async function generatePdf(slug, type) {
  if (!puppeteer) throw new Error('Puppeteer not available');

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    const url = `http://127.0.0.1:${PORT}/${slug}`;

    if (type === 'slides') {
      // Reveal.js print mode
      await page.goto(`${url}?print-pdf`, { waitUntil: 'networkidle0', timeout: 15000 });
    } else {
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
    }

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: type === 'slides' ? {} : { top: '1cm', bottom: '1cm', left: '1.5cm', right: '1.5cm' },
    });

    return pdf;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePdf };
