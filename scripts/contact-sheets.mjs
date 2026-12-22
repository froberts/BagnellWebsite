// Builds numbered contact sheets (5 x 4 grid of thumbnails) so photos can be reviewed and sorted.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const out = path.resolve(import.meta.dirname, '..', 'build-media');
const sheets = path.join(out, 'sheets');
fs.mkdirSync(sheets, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'))).filter((x) => !x.error);

const COLS = 5, ROWS = 4, T = 300, PER = COLS * ROWS;
for (let s = 0; s * PER < manifest.length; s++) {
  const items = manifest.slice(s * PER, (s + 1) * PER);
  const comps = [];
  for (let i = 0; i < items.length; i++) {
    const x = (i % COLS) * T, y = Math.floor(i / COLS) * T;
    const img = await sharp(path.join(out, 'thumb', items[i].id + '.webp')).resize(T - 4, T - 4, { fit: 'cover' }).toBuffer();
    comps.push({ input: img, left: x + 2, top: y + 2 });
    const label = Buffer.from(`<svg width="70" height="30"><rect width="70" height="30" fill="black" fill-opacity="0.75"/><text x="6" y="22" font-size="20" fill="white" font-family="Arial">${items[i].id}</text></svg>`);
    comps.push({ input: label, left: x + 2, top: y + 2 });
  }
  await sharp({ create: { width: COLS * T, height: ROWS * T, channels: 3, background: '#222' } })
    .composite(comps).jpeg({ quality: 80 }).toFile(path.join(sheets, `sheet${String(s + 1).padStart(2, '0')}.jpg`));
}
console.log('sheets done');
