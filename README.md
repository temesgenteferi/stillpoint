# Stillpoint site

Marketing site for Stillpoint, a calm calendar from Copenhagen that turns meetings into short async notes.

Built with [Astro](https://astro.build) as a fully static site, served by Cloudflare Workers.

## Run it

Needs Node 22.12 or newer (see `.node-version`).

```sh
npm install
npm run dev       # local dev server at http://localhost:4321
npm run build     # type-check, then build to dist/
npm run preview   # serve the built dist/ locally
```

## Where things live

| Path | What it is |
|---|---|
| `src/pages/*.astro` | One file per page. The file name is the URL (`about.astro` → `/about`). |
| `src/layouts/Layout.astro` | The page shell: `<head>`, nav, hero wrapper, footer, scripts. Every page uses it. |
| `src/components/` | Shared pieces: `Nav.astro`, `Footer.astro`. |
| `src/data/site.ts` | Nav links and footer columns. Edit links here, not in the pages. |
| `src/styles/tokens.css` | Design tokens: colours, radii, easing. Change the palette here. |
| `src/styles/global.css` | All site styles (ported unchanged from v1). |
| `src/scripts/main.js` | Site behaviour: waitlist validation, menu, reveals, hero week-shelf motion. |
| `public/assets/` | Logos, favicon, photos. Served as-is at `/assets/...`. |

## Adding a page

1. Create `src/pages/new-page.astro`:

   ```astro
   ---
   import Layout from '../layouts/Layout.astro';
   ---
   <Layout title="New page · Stillpoint" description="One sentence for search results.">
     <Fragment slot="hero">
       <!-- hero content, sits under the nav -->
     </Fragment>

     <!-- sections -->
   </Layout>
   ```

2. Link it from `src/data/site.ts` if it belongs in the nav or footer.

## Deploy

Cloudflare Workers (static assets) builds on every push. `wrangler.jsonc` tells it to serve `dist/` and to use the site's own 404 page.

In the Cloudflare dashboard, under the worker's **Settings → Builds**:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/` (the repo root)

## History

The pre-Astro static HTML version is tagged `v1-static`. Check it out with `git checkout v1-static` to compare.
