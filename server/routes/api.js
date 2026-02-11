const express = require('express');
const router = express.Router();
const db = require('../db');
const { apiKeyAuth } = require('../auth');

// Health check (public)
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// All API routes below require auth
router.use('/pages', apiKeyAuth);

// List all pages
router.get('/pages', (req, res) => {
  const pages = db.prepare('SELECT id, slug, type, title, description, published, created_at, updated_at FROM pages ORDER BY created_at DESC').all();
  res.json(pages);
});

// Get single page
router.get('/pages/:slug', (req, res) => {
  const page = db.prepare('SELECT * FROM pages WHERE slug = ?').get(req.params.slug);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  page.config = JSON.parse(page.config);
  page.content = JSON.parse(page.content);
  res.json(page);
});

// Create page
router.post('/pages', (req, res) => {
  const { slug, type = 'landing', title, description = '', og_image = '', config = {}, content = [], published = true, ai_prompt = '', seo_title = '', seo_description = '' } = req.body;
  if (!slug || !title) return res.status(400).json({ error: 'slug and title required' });

  try {
    const result = db.prepare(
      'INSERT INTO pages (slug, type, title, description, og_image, config, content, published, ai_prompt, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(slug, type, title, description, og_image, JSON.stringify(config), JSON.stringify(content), published ? 1 : 0, ai_prompt, seo_title, seo_description);
    res.status(201).json({ id: result.lastInsertRowid, slug });
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: err.message });
  }
});

// Update page
router.put('/pages/:slug', (req, res) => {
  const page = db.prepare('SELECT id FROM pages WHERE slug = ?').get(req.params.slug);
  if (!page) return res.status(404).json({ error: 'Page not found' });

  const { title, description, og_image, config, content, published, type, slug: newSlug, ai_prompt, seo_title, seo_description } = req.body;
  const updates = [];
  const values = [];

  if (title !== undefined) { updates.push('title = ?'); values.push(title); }
  if (description !== undefined) { updates.push('description = ?'); values.push(description); }
  if (og_image !== undefined) { updates.push('og_image = ?'); values.push(og_image); }
  if (config !== undefined) { updates.push('config = ?'); values.push(JSON.stringify(config)); }
  if (content !== undefined) { updates.push('content = ?'); values.push(JSON.stringify(content)); }
  if (published !== undefined) { updates.push('published = ?'); values.push(published ? 1 : 0); }
  if (type !== undefined) { updates.push('type = ?'); values.push(type); }
  if (newSlug !== undefined) { updates.push('slug = ?'); values.push(newSlug); }
  if (ai_prompt !== undefined) { updates.push('ai_prompt = ?'); values.push(ai_prompt); }
  if (seo_title !== undefined) { updates.push('seo_title = ?'); values.push(seo_title); }
  if (seo_description !== undefined) { updates.push('seo_description = ?'); values.push(seo_description); }

  if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

  updates.push("updated_at = datetime('now')");
  values.push(req.params.slug);

  db.prepare(`UPDATE pages SET ${updates.join(', ')} WHERE slug = ?`).run(...values);
  res.json({ ok: true });
});

// Delete page
router.delete('/pages/:slug', (req, res) => {
  const result = db.prepare('DELETE FROM pages WHERE slug = ?').run(req.params.slug);
  if (result.changes === 0) return res.status(404).json({ error: 'Page not found' });
  res.json({ ok: true });
});

module.exports = router;
