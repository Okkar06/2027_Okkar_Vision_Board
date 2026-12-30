# 2027 Vision Board

A personal vision board and goal tracker for 2027. Check goals off, add notes,
and keep a portable backup of progress. The app is a static site hosted on
GitHub Pages; progress stays in this browser's local storage.

## Local setup

Use Node.js 20, then install dependencies and start the development server:

```sh
npm ci
npm run dev
```

Available commands:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
npm run format
```

## Editing goals

Edit `src/data/goals.ts` to change the default categories, goal labels, or
initial completion states. Each goal has a stable `id`, display `text`, and
`done` value. Keep IDs unique so saved progress continues to match the right
goals. Optional notes and completion dates belong to progress, not the default
goal list.

The app loads these defaults and layers saved progress from local storage under
`vb2027:progress`. Use **Export progress** to download a JSON backup and
**Import progress** to restore one on this or another device. **Reset progress**
asks for confirmation before removing saved changes.

## GitHub Pages deployment

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub
   Actions**.
2. Push to the `main` branch (or manually start the Deploy to GitHub Pages
   workflow).
3. The workflow installs dependencies, runs lint, typecheck, tests, and build,
   then publishes `dist` to GitHub Pages.

The Vite base path is `/2027_Okkar_Vision_Board/`; update it in `vite.config.ts` if
the repository name changes.
