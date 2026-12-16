// @ts-check
import { defineConfig } from 'astro/config';
import imageSizes from './src/integrations/image-sizes.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Published on GitHub Pages from the funkadr0me/funkadr0me.github.io repository, served on the custom
  // domain set in that repository's Settings → Pages (see README).
  site: 'https://purnadyka.com',
  integrations: [imageSizes()],
  // The advertising page was renamed on December 16, 2026; its old address had been shared, so it forwards.
  redirects: { '/work/advertising-and-scriptwriting': '/work/advertising/' },
});
