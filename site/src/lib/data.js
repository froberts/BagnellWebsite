import site from '../data/site.json';
import pricing from '../data/pricing.json';
import allAlbums from '../data/albums.json';

export { site, pricing };

/** Albums that may be shown right now. Steel albums disappear when the steel switch is off. */
export const albums = allAlbums.filter((a) => site.steelEnabled || a.area !== 'steel');

export const areas = {
  sanitary: { title: 'Sanitary Stainless Welding', path: '/sanitary-welding/', short: 'Sanitary Welding' },
  aluminum: { title: 'Aluminum Fabrication', path: '/aluminum/', short: 'Aluminum' },
  steel: { title: 'Steel Fabrication', path: '/steel/', short: 'Steel' },
};

export const albumsFor = (area) => albums.filter((a) => a.area === area);
export const handrailAlbums = albums.filter((a) => a.handrail);
export const photoCount = (list) => list.reduce((s, a) => s + a.photos.length, 0);
export const thumb = (id) => `/media/thumb/${id}.webp`;
export const full = (id) => `/media/full/${id}.webp`;
export const area = (key) => areas[key];

if (pricing.placeholder && process.env.NODE_ENV === 'production') {
  console.warn('\n[bagnell] WARNING: pricing.json still has PLACEHOLDER prices. Set real prices before launch.\n');
}
