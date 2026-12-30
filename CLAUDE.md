# Project overview

A personal 2027 bullet journal: goals, trips, money, wins and reflections.
Static GitHub Pages site and installable offline app. No backend.

## Stack and commands

- React 18, TypeScript (strict), Vite, Tailwind CSS v3, vite-plugin-pwa
- ESLint, Prettier, Vitest, React Testing Library, Playwright with axe
- Use Node.js 20 (`.nvmrc`)
- Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`,
  `npm run format`, `npm run typecheck`, `npm test`, and `npm run test:e2e`
  (tests `dist`, so build first)
- Base path: `/2027_Okkar_Vision_Board/`. It must match the repository name. It
  is set in `vite.config.ts`, `public/404.html` and `playwright.config.ts`.

## Structure

- `src/data/goals.ts`: seed categories and goals
- `src/state/`: pure board logic
  - `schema.ts`: `BoardState` type, validation, length limits
  - `migrate.ts`: reads any supported saved or imported version
  - `resolve.ts`: seed + edits + progress → `Category[]` for the UI
  - `actions.ts`: every state change as a pure function
  - `storage.ts`: local storage keys, load and save
- `src/hooks/`: `useGoals` (owns the board), `useTheme`, `useHashRoute`,
  `useToday`, `useGoalDrag`, `useStillness`
- `src/views/`: one file per page. All but the cover are lazy-loaded
- `src/components/`: shared UI. `BoardContext` gives components the board API
  - `journal/`: drawing primitives (highlight, ink checkbox, strike, doodles,
    mascot)
  - `travel/`, `money/`, `share/`: parts of those features
- `src/lib/`: dates, petals, file download
- `e2e/`: browser and accessibility tests

## Data model

**goals.ts is the source of truth. Local storage holds only what the user
changed.** Keep goal IDs stable: progress, map pins (`travel/trips.ts`) and the
default money trackers refer to them.

- `vb2027:board`: current `BoardState` (version 2), also the export format
- `vb2027:progress`: version 1 progress. Migrated on load, never written
- `vb2027:board:unreadable`: copy of saved data that failed to parse. Later
  copies get a timestamp suffix, and the UI offers a download
- `vb2027:theme`: `day` or `night`. Missing means follow the system. Also read
  by the inline script in `index.html`
- `vb2027:still`: `yes` when the puppy's idle movement is switched off

To change the saved shape: bump `BOARD_VERSION`, add a migration in
`migrate.ts`, and add a test with a real file of the old version.

Never invent money amounts or completion dates. Never add money, notes or
reflections to `share/Poster.tsx`.

## Design

An open paper notebook on a desk: a two-page spread from 1024px, one page below
that, bottom tabs under 700px.

- Colour tokens are CSS variables in `src/index.css`, with a `night` set under
  `:root[data-theme="night"]`, and are exposed as Tailwind colours. Use tokens,
  not hex values, except inside illustrations that look the same in both themes.
- `src/tokens.test.ts` checks contrast. Add new text and background pairs there.
- `highlight`, `lavender` and `sage` are fills. For text use `ink`, `ink-soft`,
  `lavender-ink`, `sage-ink` or `alert`.
- Fonts, self-hosted: Gaegu Bold (`title`, headings), Patrick Hand (`hand`,
  goals and notes), Figtree (controls, small text).
- Motifs: pink highlighter swipe, washi tape, purple flowers, tiny crown.
- The mascot is Dumpling, an original round caramel puppy with a flower crown.
  Moods: `idle`, `happy`, `celebrating`. It must not resemble any existing
  character.
- All animation lives in the `prefers-reduced-motion: no-preference` block in
  `src/index.css`, apart from petals, which check the setting themselves. The
  finished state must look right with no animation.
- Touch targets are at least 44px. Inputs are at least 16px so iOS doesn't zoom.
- Go through `useBoard().toggleGoal` to tick goals, so petals, the mascot and
  the screen-reader announcement stay in step. Use `offerUndo` for anything
  destructive.
