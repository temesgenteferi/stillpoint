// @ts-check
import { defineConfig } from 'astro/config';

// Static marketing site for Stillpoint, served by Cloudflare Pages.
export default defineConfig({
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
