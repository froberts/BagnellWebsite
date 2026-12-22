// Contact sheets of the published photos only, grouped by album, for picking the best welds.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const albums = JSON.parse(fs.readFileSync(path.join(root, 'site/src/data/albums.json')));
const out = path.join(root, 'build-media/pick');
const ids = []; for (const a of albums) for (const p of a.photos) ids.push([p.id, a.slug]);
const COLS = 5, ROWS = 4, T = 320, PER = COLS * ROWS;
for (let s = 0; s * PER < ids.length; s++) {
  const chunk = ids.slice(s * PER, (s + 1) * PER);
  const comps = [];
  for (let i = 0; i < chunk.length; i++) {
    const [id] = chunk[i];
    const buf = await sharp(path.join(root, 'build-media/thumb', id + '.webp')).resize(T, T, { fit: 'contain', background: '#222' }).png().toBuffer();
    const x = (i % COLS) * T, y = Math.floor(i / COLS) * T;
    comps.push({ input: buf, left: x, top: y });
    const lbl = Buffer.from(`<svg width="90" height="26"><rect width="90" height="26" fill="#000" opacity=".75"/><text x="6" y="19" font-size="18" fill="#fff" font-family="Arial">${id}</text></svg>`);
    comps.push({ input: lbl, left: x, top: y });
  }
  await sharp({ create: { width: COLS * T, height: ROWS * T, channels: 3, background: '#222' } }).composite(comps).jpeg({ quality: 82 }).toFile(path.join(out, `pick${String(s + 1).padStart(2, '0')}.jpg`));
  console.log('pick' + (s + 1), chunk[0][1], chunk[0][0], '-', chunk.at(-1)[0], chunk.at(-1)[1]);
}
