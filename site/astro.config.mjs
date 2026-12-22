// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import site from './src/data/site.json' with { type: 'json' };

// Steel pages are left out of the sitemap while the steel switch is off.
export default defineConfig({
  site: process.env.PAGES_SITE || site.siteUrl,
  integrations: [
    sitemap({
      filter: (page) => site.steelEnabled || !/\/(steel|work\/(interior-stair-railings))\//.test(page),
    }),
  ],
});
