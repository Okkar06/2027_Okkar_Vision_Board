# 2027 vision board

Two bullet journals for 2027, one for Okkar and one for Myat Thiri, that live in
the browser. Tick goals, watch the year
go round, collect passport stamps and look back on your wins. It works offline,
installs like an app, and keeps everything on your own device.

![The first page: two notebooks, one for each person](docs/screenshots/chooser-day.png)

![The cover: a year ring around the hand-lettered 2027, and the contents page](docs/screenshots/cover-day.png)

| Goals                                           | Travel in night mode                                           | On a phone                                            |
| ----------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| ![Goals spread](docs/screenshots/goals-day.png) | ![Travel map in night mode](docs/screenshots/travel-night.png) | ![Cover on a phone](docs/screenshots/cover-phone.png) |

## Features

- **First page:** choose whose journal to open. Each has its own goals, saved
  data and backups, and opens with a PIN
- **Cover:** year-progress ring, overall completion and a contents page
- **Goals:** ink ticks and strike-throughs, notes, petals for each goal and a
  bigger celebration when a category is complete
- **Edit board:** add, rename, move, reorder and delete goals and categories,
  with Undo
- **Travel:** a map with pins for China, Tioman and Kashmir, and a passport
  stamp for each finished trip
- **Money:** savings and loan trackers. Every amount starts blank
- **Wins:** finished goals on a timeline by month
- **Reflect:** one short note for each month
- **Back pocket:** day or night paper, share image, backup and reset
- **Offline:** install it from the browser menu ("Install app" or "Add to Home
  Screen")

## Your data

Everything is saved in this browser's local storage and is never uploaded.
Clearing site data deletes it, so export a backup now and then from **Back
pocket → Export**. Import the file on another device to move your journal. Older
backups still work. A backup only opens in the journal it came from.

The share image contains only goals, ticks and the completion percentage. Money
amounts, notes and reflections are left out.

## Local setup

Use Node.js 20:

```sh
npm ci
npm run dev
```

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `npm run lint`      | ESLint                                   |
| `npm run typecheck` | TypeScript                               |
| `npm test`          | Unit tests                               |
| `npm run build`     | Production build in `dist`               |
| `npm run preview`   | Serves the production build              |
| `npm run test:e2e`  | Browser tests. Run `npm run build` first |
| `npm run format`    | Prettier                                 |

Before the first browser test, run
`npx playwright install chromium-headless-shell`.

## Changing the PINs

Run `npm run pin`, type the new PIN, and paste the result into that person's
`lock` in `src/data/profiles.ts`. Never commit the PIN itself.

The PIN keeps casual readers out. It is not encryption: the default goals are in
this repository and in the published site, and a short number can be guessed by
someone determined.

## Changing the default goals

Edit `src/data/okkar.ts` for Okkar or `src/data/goals.ts` for Myat Thiri. Changes
made in the app are stored separately and layered on top, so new and reworded defaults still show up. Keep each `id`
unchanged so saved progress still matches its goal.

## Deployment

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub
   Actions**.
2. Push to `main`, or run the "Deploy to GitHub Pages" workflow by hand.

The workflow runs every check above before it publishes. The site is served from
`/2027_Okkar_Vision_Board/`. If the repository is renamed, update `base` in
`vite.config.ts`, the links in `public/404.html` and the URL in
`playwright.config.ts`.

The map outline is simplified from [Natural Earth](https://www.naturalearthdata.com/)
(public domain).
