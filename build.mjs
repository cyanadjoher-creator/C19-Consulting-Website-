/* Vercel runs this on every deployment, including those the admin panel triggers.
   It copies the site to dist/ and writes one HTML file per page, each with its own
   title, description, canonical address and social tags, plus robots.txt and sitemap.xml. */
import { createRequire } from 'node:module';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const SEO = createRequire(import.meta.url)('./assets/seo.js');
const C = JSON.parse(readFileSync('content.json', 'utf8'));
const html = readFileSync('index.html', 'utf8');
const SLOT = /<!-- seo -->[\s\S]*<!-- \/seo -->/;
if (!SLOT.test(html)) throw new Error('index.html has lost its seo markers');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (k, name, v) => `<meta ${k}="${name}" content="${esc(v)}">`;

const head = p => [
  `<title>${esc(p.title)}</title>`,
  meta('name', 'description', p.description), meta('name', 'robots', 'index, follow'),
  `<link rel="canonical" href="${esc(p.url)}">`,
  meta('property', 'og:type', 'website'), meta('property', 'og:site_name', 'C19 Consulting'),
  meta('property', 'og:title', p.title), meta('property', 'og:description', p.description),
  meta('property', 'og:url', p.url), meta('property', 'og:image', p.image), meta('property', 'og:image:alt', p.alt),
  meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', p.title),
  meta('name', 'twitter:description', p.description), meta('name', 'twitter:image', p.image),
  `<script type="application/ld+json">${JSON.stringify(SEO.structured).replace(/</g, '\\u003c')}</script>`,
].join('\n  ');
const write = (file, text) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };

rmSync('dist', { recursive: true, force: true });
for (const f of ['assets', 'uploads', 'admin.html', 'content.json']) cpSync(f, 'dist/' + f, { recursive: true });
const pages = SEO.pages(C);
for (const p of pages) write(`dist${p.path === '/' ? '' : p.path}/index.html`, html.replace(SLOT, () => head(p)));
write('dist/404.html', html.replace(SLOT, () => '<title>Page not found | C19 Consulting</title>\n  <meta name="robots" content="noindex">'));
write('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SEO.ORIGIN}/sitemap.xml\n`);
write('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${esc(p.url)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${pages.length} pages`);
