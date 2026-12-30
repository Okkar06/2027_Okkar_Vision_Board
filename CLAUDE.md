# Project overview

A personal 2027 vision board and goal tracker deployed as a static GitHub Pages
site.

## Stack and commands

- React 18, TypeScript (strict), Vite, Tailwind CSS v3
- ESLint, Prettier, Vitest, and React Testing Library
- Use Node.js 20 (`.nvmrc`)
- Commands: `npm run dev`, `npm run build`, `npm run preview`,
  `npm run lint`, `npm run format`, `npm run typecheck`, and `npm test`

## Structure

- `src/data/goals.ts`: default categories and goals
- `src/hooks/useGoals.ts`: goal state, local storage, and progress import
- `src/components/`: reusable UI components
- `src/App.tsx`: responsive page composition
- `.github/workflows/deploy.yml`: checks and GitHub Pages deployment

## Data model

`Goal` contains `id`, `text`, and `done`, with optional `note` and `doneDate`.
`Category` contains `id`, `title`, `emoji`, and a list of goals.

**goals.ts is the source of truth; progress lives in localStorage.** Keep goal
IDs stable when editing the defaults so saved progress and JSON backups continue
to match.
