// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// Deploys to a university static host at https://…/~vpatel4/portfolio,
// so every route + asset is served under that base path. Reference public/
// assets through import.meta.env.BASE_URL (see src/lib/assets.ts) so they
// resolve correctly both in dev and on the deployed subpath.
export default defineConfig({
  site: 'https://vandanpatel.me',
  base: '/~vpatel4/portfolio',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
