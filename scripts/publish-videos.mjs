// Compresses the approved videos (720p, no audio) into the site. v01 = first .mp4 in Photos/ (sorted by name), and so on.
// Held back (people visible or unclear): v09, v10, v15.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
const files = fs.readdirSync(path.join(root, 'Photos')).filter((f) => /\.mp4$/i.test(f)).sort();
const approved = [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14];
const out = path.join(root, 'site', 'public', 'media', 'video');
fs.mkdirSync(out, { recursive: true });
for (const n of approved) {
  const id = 'v' + String(n).padStart(2, '0');
  const src = path.join(root, 'Photos', files[n - 1]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-an', '-vf', 'scale=-2:720', '-c:v', 'libx264', '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart', path.join(out, id + '.mp4')]);
  fs.copyFileSync(path.join(root, 'build-media', 'vid', id + '.jpg'), path.join(out, id + '.jpg'));
  console.log(id, files[n - 1]);
}
