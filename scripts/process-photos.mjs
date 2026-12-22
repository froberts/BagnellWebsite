// Converts originals in ../Photos into web-ready images in ../build-media (originals are never modified).
// - HEIC decoded with heic-convert, everything resized with sharp
// - sharp drops EXIF/GPS by default (no withMetadata), so location data is stripped
// - neutral file names (p001...) so no personal names or camera names leak
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import convert from 'heic-convert';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'Photos');
const out = path.join(root, 'build-media');
const full = path.join(out, 'full');
const thumb = path.join(out, 'thumb');
fs.mkdirSync(full, { recursive: true });
fs.mkdirSync(thumb, { recursive: true });

const files = fs.readdirSync(src)
  .filter((f) => /\.(heic|jpe?g|png)$/i.test(f))
  .sort();

const manifest = [];
let n = 0;
for (const f of files) {
  n++;
  const id = 'p' + String(n).padStart(3, '0');
  const m = f.match(/^(\d{4})(\d{2})(\d{2})/);
  const date = m ? `${m[1]}-${m[2]}-${m[3]}` : null;
  try {
    let input = fs.readFileSync(path.join(src, f));
    if (/\.heic$/i.test(f) || input.subarray(4, 12).toString() === 'ftypheic') {
      input = Buffer.from(await convert({ buffer: input, format: 'JPEG', quality: 0.95 }));
    }
    const base = sharp(input).rotate();
    const meta = await base.clone().metadata();
    await base.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(path.join(full, id + '.webp'));
    await base.clone().resize({ width: 480, height: 480, fit: 'cover' })
      .webp({ quality: 70 }).toFile(path.join(thumb, id + '.webp'));
    manifest.push({ id, date, original: f, width: meta.width, height: meta.height });
  } catch (e) {
    console.error('FAILED', f, e.message);
    manifest.push({ id, date, original: f, error: e.message });
  }
  if (n % 25 === 0) console.log(n, '/', files.length);
}
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log('done', manifest.length, 'failed', manifest.filter((x) => x.error).length);
