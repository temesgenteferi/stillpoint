// @ts-check
import { defineConfig } from 'astro/config';

// Static marketing site for Stillpoint, served by Cloudflare Workers (see wrangler.jsonc).
export default defineConfig({
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  vite: {
    // Browsers the CSS is built for. Safari 15 keeps -webkit-backdrop-filter
    // (needed before Safari 18) next to the standard property.
    build: { cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari15'] },
  },
});
