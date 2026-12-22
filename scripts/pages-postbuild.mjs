// GitHub Pages serves this site under /BagnellWebsite/, but the pages use root links like /handrails/.
// After the build, point every internal link at the sub-folder and mark the preview noindex.
// Run from the repo root: node scripts/pages-postbuild.mjs /BagnellWebsite
import fs from 'node:fs';
import path from 'node:path';
const base = (process.argv[2] || '').replace(/\/$/, '');
const dist = path.resolve(import.meta.dirname, '..', 'site', 'dist');
let n = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (/\.html$/.test(e.name)) {
      let s = fs.readFileSync(p, 'utf8');
      s = s.replace(/\b(href|src|action|poster|data-full)="\/(?!\/)/g, `$1="${base}/`);
      s = s.replace(/'\/api\/quote'|"\/api\/quote"/g, (m) => m[0] + base + '/api/quote' + m[0]);
      if (!/name="robots"/.test(s)) s = s.replace('</head>', '<meta name="robots" content="noindex, nofollow" /></head>');
      fs.writeFileSync(p, s); n++;
    } else if (/\.js$/.test(e.name)) {
      let s = fs.readFileSync(p, 'utf8');
      s = s.replace(/(["'`])\/api\/quote\1/g, (m, q) => q + base + '/api/quote' + q);
      fs.writeFileSync(p, s);
    }
  }
})(dist);
console.log('rewrote', n, 'html files for base', base);
