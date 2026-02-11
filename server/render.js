const SITE_TITLE = process.env.SITE_TITLE || 'schildi-pages';
const BASE_URL = process.env.BASE_URL || '';

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderMeta(page) {
  const title = escapeHtml(page.seo_title || page.title);
  const desc = escapeHtml(page.seo_description || page.description);
  const ogImage = page.og_image ? `<meta property="og:image" content="${escapeHtml(page.og_image)}">` : '';
  return `
    <title>${title} — ${escapeHtml(SITE_TITLE)}</title>
    <meta name="description" content="${desc}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${desc}">
    ${ogImage}
    <meta name="viewport" content="width=device-width, initial-scale=1">
  `;
}

function renderLanding(page) {
  const config = typeof page.config === 'string' ? JSON.parse(page.config) : page.config;
  const sections = typeof page.content === 'string' ? JSON.parse(page.content) : page.content;

  const sectionsHtml = sections.map(s => {
    const style = s.background ? `background:${escapeHtml(s.background)};` : '';
    const cls = s.class || s.type || 'section';
    return `<section class="${escapeHtml(cls)}" style="${style}">${s.html || s.content || ''}</section>`;
  }).join('\n');

  const customCss = config.css || '';
  const customJs = config.js || '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.lang || 'de')}">
<head>
  ${renderMeta(page)}
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1a1a1a; }
    section { padding: 4rem 2rem; }
    .hero { min-height: 60vh; display: flex; align-items: center; justify-content: center; text-align: center; }
    .container { max-width: 1100px; margin: 0 auto; }
    @media print { section { page-break-inside: avoid; } }
    ${customCss}
  </style>
</head>
<body>
  ${sectionsHtml}
  ${customJs ? `<script>${customJs}</script>` : ''}
</body>
</html>`;
}

function renderSlides(page) {
  const config = typeof page.config === 'string' ? JSON.parse(page.config) : page.config;
  const slides = typeof page.content === 'string' ? JSON.parse(page.content) : page.content;

  const slidesHtml = slides.map(s => `<section>${s.html || s.content || ''}</section>`).join('\n');
  const theme = config.theme || 'white';
  const customCss = config.css || '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.lang || 'de')}">
<head>
  ${renderMeta(page)}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@5/dist/reveal.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@5/dist/theme/${escapeHtml(theme)}.css">
  <style>
    @media print {
      .reveal .slides section { page-break-after: always; min-height: 100vh; }
    }
    ${customCss}
  </style>
</head>
<body>
  <div class="reveal">
    <div class="slides">
      ${slidesHtml}
    </div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/reveal.js@5/dist/reveal.js"></script>
  <script>Reveal.initialize({ hash: true, pdfSeparateFragments: false });</script>
</body>
</html>`;
}

function renderIndex(pages) {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <title>${escapeHtml(SITE_TITLE)}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: system-ui, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; }
    h1 { margin-bottom: 1.5rem; }
    .page-list { list-style: none; padding: 0; }
    .page-list li { padding: 0.75rem 0; border-bottom: 1px solid #eee; }
    .page-list a { text-decoration: none; color: #0066cc; font-size: 1.1rem; }
    .page-list a:hover { text-decoration: underline; }
    .meta { color: #666; font-size: 0.85rem; }
  </style>
</head>
<body>
  <h1>${escapeHtml(SITE_TITLE)}</h1>
  <ul class="page-list">
    ${pages.map(p => `<li><a href="/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> <span class="meta">${escapeHtml(p.type)}</span></li>`).join('\n    ')}
  </ul>
</body>
</html>`;
}

module.exports = { renderLanding, renderSlides, renderIndex };
