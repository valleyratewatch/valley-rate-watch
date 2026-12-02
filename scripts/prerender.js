#!/usr/bin/env node
/*
  Pre-render for Valley Rate Watch.

  The rates, market tables, charts and calculator results are drawn by JavaScript from
  assets/rates.js and assets/market.js. This script loads every page in a headless browser and
  copies what JavaScript drew back into the static HTML, inside the elements marked with the
  data-prerender attribute. Search engines and AI crawlers that do not run JavaScript then read
  the real numbers, and the page does not jump when the script runs.

  Run it after changing assets/rates.js, assets/market.js or any script that draws content:

      node scripts/prerender.js

  Needs Node 18+ and Playwright with Chromium. Safe to run repeatedly: a second run changes nothing.
  Elements are found by id; the chart range buttons (class "seg rng", data-for=<chart id>) are
  written too so the layout is final before the script loads.
*/
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { console.error('Playwright is not installed. Install it or run this where it is available.'); process.exit(2); }

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.xml': 'application/xml', '.pdf': 'application/pdf' };

function pagesList() {
  const out = [];
  if (fs.existsSync(path.join(root, 'index.html'))) out.push('');
  for (const d of fs.readdirSync(root, { withFileTypes: true })) {
    if (d.isDirectory() && !['assets', 'downloads', 'scripts', 'node_modules', '.git'].includes(d.name) &&
        fs.existsSync(path.join(root, d.name, 'index.html'))) out.push(d.name);
  }
  return out.sort();
}

/* Find the element with this id; return where its inner HTML starts and ends. */
function locate(src, id) {
  const open = new RegExp('<([a-zA-Z][\\w-]*)\\b[^>]*\\bid="' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>').exec(src);
  if (!open) return null;
  const tag = open[1].toLowerCase();
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*?(/?)>', 'gi');
  re.lastIndex = open.index + open[0].length;
  let depth = 1, t;
  while ((t = re.exec(src))) {
    if (t[1]) { depth--; if (!depth) return { start: open.index, innerStart: open.index + open[0].length, innerEnd: t.index }; }
    else if (!t[2]) depth++;
  }
  return null;
}

(async () => {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]), f = path.join(root, p);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.statusCode = 404; return res.end('not found'); }
    res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream');
    res.end(fs.readFileSync(f));
  }).listen(0);
  const port = srv.address().port;
  const browser = await chromium.launch();
  let changedPages = 0, total = 0;
  for (const slug of pagesList()) {
    const file = path.join(root, slug, 'index.html');
    let src = fs.readFileSync(file, 'utf8');
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://localhost:' + port + '/' + (slug ? slug + '/' : ''), { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const items = await page.evaluate(() => [...document.querySelectorAll('[data-prerender]')].map(e => {
      const p = e.previousElementSibling;
      return { id: e.id, html: e.innerHTML, bar: p && p.classList && p.classList.contains('rng') ? p.outerHTML : null };
    }));
    await ctx.close();
    if (errors.length) { console.error('Script error on /' + slug + ':', errors.join('; ')); process.exitCode = 1; }
    const before = src;
    for (const it of items) {
      if (!it.id) continue;
      if (it.bar) {   // chart range buttons: replace any existing copy, then insert before the chart
        const dataFor = it.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        src = src.replace(new RegExp('<div class="seg rng" data-for="' + dataFor + '"[\\s\\S]*?</div>\\s*', 'g'), '');
        const loc0 = locate(src, it.id);
        if (loc0) src = src.slice(0, loc0.start) + it.bar + '\n    ' + src.slice(loc0.start);
      }
      const loc = locate(src, it.id);
      if (!loc) { console.error('Missing element #' + it.id + ' on /' + slug); process.exitCode = 1; continue; }
      src = src.slice(0, loc.innerStart) + it.html + src.slice(loc.innerEnd);
      total++;
    }
    if (src !== before) { fs.writeFileSync(file, src); changedPages++; }
  }
  await browser.close();
  srv.close();
  console.log('Pre-rendered ' + total + ' elements; ' + changedPages + ' page(s) changed.');
})();
