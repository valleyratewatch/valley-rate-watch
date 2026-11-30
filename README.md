# Valley Rate Watch

Website files for valleyratewatch.com, a free educational site about Phoenix-area mortgage rates.

Pages (each is a folder with its own `index.html`):

- `/` home, `/phoenix-mortgage-rates/`, `/mortgage-payment-calculator/`, `/pay-off-mortgage-early/`, `/guides/`, `/newsletter/`
- Guides and niche pages: `/how-much-house-can-i-afford-phoenix/`, `/fha-vs-conventional-vs-va-loans/`, `/closing-costs-arizona-buyers/`, `/arizona-property-tax-maricopa/`
- `/newsletter/issues/` and `/newsletter/issue-N/` are draft sample issues (marked noindex, not in the sitemap)
- `assets/site.css` and `assets/site.js` are shared by every page
- `assets/rates.js` holds the Freddie Mac numbers. **The weekly update edits only this file** (plus the `lastmod` dates in `sitemap.xml`).
- `sitemap.xml`, `robots.txt`, `404.html`

The site is published by Cloudflare Pages from the `main` branch.
