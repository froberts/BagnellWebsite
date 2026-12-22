// Copies approved photos into the site and writes the album data the pages read.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const bm = path.join(root, 'build-media');
const site = path.join(root, 'site');
// The website shows only the curated short list (scripts/curated.json), not every classified photo.
const cls = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'curated.json')));
const man = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(bm, 'manifest.json'))).map((m) => [m.id, m]));
// Only clear the photo folders. Videos are published separately by publish-videos.mjs.
for (const d of ['full', 'thumb']) fs.rmSync(path.join(site, 'public', 'media', d), { recursive: true, force: true });
for (const d of ['full', 'thumb']) fs.mkdirSync(path.join(site, 'public', 'media', d), { recursive: true });
fs.mkdirSync(path.join(site, 'src', 'data'), { recursive: true });
const albums = [];
for (const a of cls.albums) {
  if (!a.photos.length) continue;
  const photos = a.photos.map((id) => {
    for (const d of ['full', 'thumb']) fs.copyFileSync(path.join(bm, d, id + '.webp'), path.join(site, 'public', 'media', d, id + '.webp'));
    const m = man[id];
    // scale full size to fit 1600 box for stored dimensions
    const s = Math.min(1, 1600 / Math.max(m.width, m.height));
    return { id, w: Math.round(m.width * s), h: Math.round(m.height * s) };
  });
  albums.push({ slug: a.slug, area: a.area, title: a.title, blurb: a.blurb, handrail: a.handrail, photos });
}
fs.writeFileSync(path.join(site, 'src', 'data', 'albums.json'), JSON.stringify(albums, null, 1));
console.log('published', albums.reduce((s, a) => s + a.photos.length, 0), 'photos in', albums.length, 'albums');
