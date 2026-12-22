// Sorts photos into service areas and albums, and builds the site's photo data.
// Sorting was done by reviewing every photo (contact sheets) and comparing against what each metal and
// job type looks like in the real world:
//   Sanitary stainless: polished/brushed bright stainless, tri-clamp & sanitary unions, smooth full-penetration
//       TIG welds, tanks, process piping inside food/beverage plants, pumps.
//   Aluminum: lighter, softer-gray satin metal, "stack of dimes" TIG ripples, boat towers/rod holders, white
//       or anodized railing and stairs with diamond/perforated grip treads.
//   Steel: dark / black painted or powder-coated structural and railing work (bar, cable, spiral stair), mill-scale.
// Anything uncertain is flagged "review" and NOT published until the owner confirms.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'build-media', 'manifest.json')));

const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ids = (...parts) => parts.flat();

const albums = [
  // ---- Sanitary stainless ----
  { slug: 'process-tanks-and-frames', area: 'sanitary', title: 'Process Tanks & Frames',
    blurb: 'Stainless tanks, support legs and frames built for food and beverage production.',
    photos: ids(R(1, 12), 102, 103) },
  { slug: 'sanitary-piping-installs', area: 'sanitary', title: 'Sanitary Piping Installations',
    blurb: 'Stainless process piping installed in working production facilities.',
    photos: ids(R(24, 30), R(35, 38), R(55, 62), R(80, 84), 149, 150, R(158, 161)) },
  { slug: 'pumps-and-equipment', area: 'sanitary', title: 'Pumps & Process Equipment',
    blurb: 'Piping, mounts and fittings integrated with pumps and production equipment.',
    photos: ids(85, R(91, 98), 104, 105, 112) },
  { slug: 'tri-clamp-fittings-and-ports', area: 'sanitary', title: 'Tri-Clamp Fittings & Tank Ports',
    blurb: 'Sanitary fittings, unions and tank ports welded in clean, crevice-free joints.',
    photos: ids(R(63, 79), R(86, 90), 107, 108, 147, 148) },
  { slug: 'sanitary-weld-detail', area: 'sanitary', title: 'Weld Detail',
    blurb: 'Close-ups of TIG welds on stainless tube, fittings and sheet.',
    photos: ids(R(13, 20), 31, 33, 40, R(42, 48), 99, 100, 109, 125, 128, 133, R(151, 157)) },
  { slug: 'sanitary-shop-fabrication', area: 'sanitary', title: 'In the Shop',
    blurb: 'Stainless assemblies being fit, welded and checked on the shop table.',
    photos: ids(R(21, 23), 34, 41, R(49, 54), R(113, 124), 126, 127, R(129, 132), R(134, 146)) },
  // ---- Aluminum ----
  { slug: 'boat-towers', area: 'aluminum', title: 'Boat Towers & Canopy Frames',
    blurb: 'Custom aluminum towers, rod-holder racks and canopy frames for fishing boats.',
    photos: ids(R(162, 173), R(177, 206), R(215, 218), R(272, 282), R(343, 375)) },
  { slug: 'aluminum-stairs', area: 'aluminum', title: 'Aluminum Stairs & Railings',
    blurb: 'White-finished aluminum stairs with horizontal-bar railings.',
    photos: ids(R(219, 228), 232), handrail: true },
  // ---- Steel ----
  { slug: 'treehouse-walkway', area: 'steel', title: 'Steel Walkway, Stairs & Cable Railing',
    blurb: 'Black steel walkway, stairs, deck frame and cable railing in a forest setting.',
    photos: R(233, 271), handrail: true },
  { slug: 'interior-stair-railings', area: 'steel', title: 'Interior Stair & Loft Railings',
    blurb: 'Black steel horizontal-bar railing and a decorative spiral staircase.',
    photos: ids(R(283, 301), 376, 377), handrail: true },
  { slug: 'lookout-cable-railing', area: 'steel', title: 'Balcony Cable Railing',
    blurb: 'Black steel cable railing wrapped around a two-story lookout building.',
    photos: R(302, 323), handrail: true },
];

// Cable-railing deck on a lake home: white posts, material not certain from photos -> owner to confirm.
const reviewAlbum = { slug: 'lakehouse-cable-railing', area: 'aluminum', title: 'Cable Railing & Stairs',
  blurb: 'White cable railing and stairs on a lakeside deck.', photos: R(324, 342), handrail: true, review: 'Material (aluminum vs steel) not certain from photos' };

// Photos held back from the public site, with reasons.
const hold = {
  32: 'Not clearly sanitary work (gray cast part on cart)',
  39: 'Surface pitting/damage; not a good showcase photo',
  101: 'Screenshot of CAD drawing; may show customer design',
  106: 'Visible heat tint on weld; confirm owner is happy showing it',
  110: 'Heavy heat tint (purple/blue) on weld; not what sanitary buyers want to see',
  111: 'Heavy heat tint with coin; same concern as p110',
  173: 'Trailer registration number visible',
  174: 'Text message screenshot (private)', 175: 'Text message screenshot (private)', 176: 'Text message screenshot (private)',
  ...Object.fromEntries(R(207, 214).map((n) => [n, 'Orange painted frame repair; material and customer unclear, shows damage'])),
  229: 'People in photo (consent needed)', 230: 'People in photo (consent needed)', 231: 'People in photo (consent needed)',
  244: 'Person at work in photo (consent needed)',
};
// Customer boat names visible in some photos
for (const n of R(199, 204)) hold[n] = hold[n] || 'Customer boat name visible; need customer OK';

const pid = (n) => 'p' + String(n).padStart(3, '0');
const byId = Object.fromEntries(manifest.map((m) => [m.id, m]));
const out = { albums: [], held: [], unsorted: [] };
const used = new Set();

for (const a of [...albums, reviewAlbum]) {
  const keep = [], held = [];
  for (const n of a.photos) {
    const id = pid(n);
    if (!byId[id]) continue;
    used.add(id);
    if (hold[n]) held.push({ id, reason: hold[n] }); else keep.push(id);
  }
  if (a.review) { held.push(...keep.map((id) => ({ id, reason: a.review }))); keep.length = 0; }
  out.albums.push({ slug: a.slug, area: a.area, title: a.title, blurb: a.blurb, handrail: !!a.handrail, review: a.review || null, photos: keep });
  out.held.push(...held);
}
for (const n of Object.keys(hold)) { const id = pid(+n); if (!used.has(id) && byId[id]) { used.add(id); out.held.push({ id, reason: hold[n] }); } }
out.unsorted = manifest.filter((m) => !used.has(m.id)).map((m) => m.id);

fs.writeFileSync(path.join(root, 'build-media', 'classification.json'), JSON.stringify(out, null, 1));
const count = (area) => out.albums.filter((a) => a.area === area).reduce((s, a) => s + a.photos.length, 0);
console.log('sanitary', count('sanitary'), 'aluminum', count('aluminum'), 'steel', count('steel'));
console.log('held', out.held.length, 'unsorted', out.unsorted);
