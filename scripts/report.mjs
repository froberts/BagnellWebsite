import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const cls = JSON.parse(fs.readFileSync(path.join(root, 'build-media', 'classification.json')));
const man = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'build-media', 'manifest.json'))).map((m) => [m.id, m]));
const rng = (ids) => { const n = ids.map((i) => +i.slice(1)).sort((a, b) => a - b); const out = []; let s = n[0], p = n[0]; for (const x of n.slice(1).concat([null])) { if (x === p + 1) { p = x; continue; } out.push(s === p ? `p${s}` : `p${s}–p${p}`); s = p = x; } return out.join(', '); };
const L = ['# Photo sorting report', '', 'Every photo was reviewed and sorted by what it shows. Photo IDs (p001…) map to the original files in `build-media/manifest.json`. Originals in `Photos/` were not changed.', ''];
const areaName = { sanitary: 'Sanitary stainless welding', aluminum: 'Aluminum', steel: 'Steel' };
for (const a of ['sanitary', 'aluminum', 'steel']) {
  L.push(`## ${areaName[a]}`, '');
  for (const al of cls.albums.filter((x) => x.area === a && x.photos.length)) L.push(`- **${al.title}** (${al.photos.length} photos${al.handrail ? ', handrails' : ''}): ${rng(al.photos)}`);
  L.push('');
}
L.push('## Held back from the website (need owner decision)', '', '| Photo | Original file | Why |', '|---|---|---|');
for (const h of cls.held.sort((a, b) => a.id.localeCompare(b.id))) L.push(`| ${h.id} | ${man[h.id].original} | ${h.reason} |`);
L.push('', '## How the sorting was decided', '',
 '- **Sanitary stainless:** bright polished or brushed stainless, tri-clamp and sanitary union fittings, smooth TIG welds, tanks, pumps and piping inside food/beverage plants.',
 '- **Aluminum:** satin gray lightweight metal with "stacked dime" TIG ripples, boat towers and rod holders, white-finished stairs with perforated grip treads.',
 '- **Steel:** black painted or powder-coated structural and railing work (cable, horizontal bar, spiral stair, deck frames).',
 '- Sorting is from photos only. The owner should confirm material on anything marked "not certain" (the white lakeside cable railing could be aluminum or steel).');
fs.writeFileSync(path.join(root, 'PHOTO-SORTING.md'), L.join('\n'));
console.log(L.length, 'lines');
