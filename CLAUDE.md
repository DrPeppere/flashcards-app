# flashcards-app

React 19 + Vite + Tailwind 4 flashcard PWA. Live at https://drpeppere.github.io/flashcards-app/
Almost everything is in `src/App.jsx` (one large component).

## Commands
- Install: `bun install` (CI uses Bun and `bun.lock`). Locally without Bun: `npm install --no-package-lock`
  (don't commit a package-lock.json).
- Dev server: `npm run dev` (port 3000). Production build: `npm run build` -> `dist/`. Preview build: `npx vite preview`.

## Deploy
- Push to `main` -> `.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages
  (Pages source = GitHub Actions). Don't commit `dist/`.
- `vite.config.js` uses `base: './'` so it works under /flashcards-app/; keep asset paths relative (no leading `/`).

## Library / data
- Library decks come from the databank repo: `GITHUB_BASE` in `src/App.jsx` =
  `raw.githubusercontent.com/DrPeppere/flashcard-databank/main/public/` (catalog.json, decks/, images/).
  See that repo's CLAUDE.md for the deck format.
- Installed decks are copied into the browser's localStorage (`flashcard_decks`). Card fields: `id, subj, doc, sec, q, a`
  and optional `img` (image URL; relative paths resolve against the databank via `resolveImg`).
- Images are never stored in localStorage (only URLs). The service worker caches raw.githubusercontent images
  (`card-images` cache) for offline use.

## Pitfalls
- The Claude desktop browser pane can't register service workers; test offline/PWA behaviour in a normal browser.
- Pushing to GitHub is expected for this repo (it is how the site updates).
