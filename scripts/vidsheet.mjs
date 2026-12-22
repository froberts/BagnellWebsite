import sharp from 'sharp';
import path from 'node:path';
const d = path.resolve(import.meta.dirname, '..', 'build-media', 'vid');
const comps = [];
for (let i = 1; i <= 15; i++) {
  const n = 'v' + String(i).padStart(2, '0');
  const b = await sharp(path.join(d, n + '.jpg')).resize(300, 300, { fit: 'cover' }).toBuffer();
  const x = ((i - 1) % 5) * 300, y = Math.floor((i - 1) / 5) * 300;
  comps.push({ input: b, left: x, top: y });
  comps.push({ input: Buffer.from(`<svg width="70" height="30"><rect width="70" height="30" fill="black" fill-opacity="0.75"/><text x="6" y="22" font-size="20" fill="white" font-family="Arial">${n}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: 1500, height: 900, channels: 3, background: '#222' } }).composite(comps).jpeg().toFile(path.join(d, 'sheet.jpg'));
