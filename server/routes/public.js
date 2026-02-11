const express = require('express');
const router = express.Router();
const db = require('../db');
const { renderLanding, renderSlides, renderIndex } = require('../render');
const { generatePdf } = require('../pdf');

const INDEX_MODE = process.env.INDEX_MODE || 'list'; // list | redirect
const INDEX_REDIRECT = process.env.INDEX_REDIRECT || '';

// Index
router.get('/', (req, res) => {
  if (INDEX_MODE === 'redirect' && INDEX_REDIRECT) {
    return res.redirect(INDEX_REDIRECT);
  }
  const pages = db.prepare('SELECT slug, title, type FROM pages WHERE published = 1 ORDER BY created_at DESC').all();
  res.send(renderIndex(pages));
});

// PDF export
router.get('/:slug/pdf', async (req, res) => {
  try {
    const page = db.prepare('SELECT * FROM pages WHERE slug = ? AND published = 1').get(req.params.slug);
    if (!page) return res.status(404).send('Page not found');

    const pdf = await generatePdf(page.slug, page.type);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${page.slug}.pdf"`,
    });
    res.send(pdf);
  } catch (err) {
    console.error('PDF generation failed:', err.message);
    res.status(500).send('PDF generation failed: ' + err.message);
  }
});

// Render page
router.get('/:slug', (req, res) => {
  const page = db.prepare('SELECT * FROM pages WHERE slug = ? AND published = 1').get(req.params.slug);
  if (!page) return res.status(404).send('Page not found');

  if (page.type === 'slides') {
    res.send(renderSlides(page));
  } else {
    res.send(renderLanding(page));
  }
});

module.exports = router;
