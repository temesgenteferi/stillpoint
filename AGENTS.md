# Notes for AI coding agents

Read `README.md` first for the layout of the repo. These are the rules that keep the site consistent.

## Stack

- Astro 7, static output only (`output: 'static'`). No UI framework (React etc.) is installed; don't add one for a marketing page.
- Plain CSS with custom properties. No Tailwind.
- `npm run build` runs `astro check` first. It must finish with 0 errors before you commit.

## Design system

- Use the tokens in `src/styles/tokens.css` (`--sky`, `--haze`, `--cloud`, `--horizon`, `--ink`, `--slate`, `--deep`, `--ease`, radii). Never hard-code a new colour.
- Type is Geist 300/400/500 only.
- Motion is quiet: use `--ease`, keep durations short, and always respect `prefers-reduced-motion` (the `reduceMotion` flag in `main.js`).
- Content that fades in uses `data-reveal`. The `.js` class on `<html>` gates it, so pages still read fine without JS.

## Conventions

- Internal links are root-relative without `.html`: `/about`, `/about#contact`, `/`.
- Assets are referenced as `/assets/...` and live in `public/assets/`.
- Nav and footer links come from `src/data/site.ts`. Don't hand-write them in pages.
- Each page passes `title`, `description` and `active` (the nav key) to `Layout`. Only the home page passes `home`.
- A page without its own `id="join"` waitlist section passes `joinHref="/#join"` so the waitlist links still land somewhere (see `404.astro`).
- New sections that repeat across pages should become components in `src/components/`.

## Copy

- Calm, plain, short sentences. No hype words, no exclamation marks.
- People names, LinkedIn links and blog post links are placeholders for now.
