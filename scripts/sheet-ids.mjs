// Usage: node scripts/sheet-ids.mjs out.jpg p037 p038 ...  -> larger labeled contact sheet (3 columns) from build-media/full
import sharp from 'sharp';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const [out, ...ids] = process.argv.slice(2);
const C = 3, T = 500, rows = Math.ceil(ids.length / C), comps = [];
for (let i = 0; i < ids.length; i++) {
  const b = await sharp(path.join(root, 'build-media/full', ids[i] + '.webp')).resize(T, T, { fit: 'contain', background: '#222' }).png().toBuffer();
  const x = (i % C) * T, y = Math.floor(i / C) * T;
  comps.push({ input: b, left: x, top: y });
  comps.push({ input: Buffer.from(`<svg width="90" height="28"><rect width="90" height="28" fill="#000" opacity=".75"/><text x="6" y="21" font-size="19" fill="#fff" font-family="Arial">${ids[i]}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: C * T, height: rows * T, channels: 3, background: '#222' } }).composite(comps).jpeg({ quality: 85 }).toFile(out);
