# web Agent Instructions

## Repo Map

- `src/app/layout.tsx` & `src/app/globals.css` - Root layout and Tailwind CSS v4 tokens.
- `src/app/page.tsx` - Main Feature Flags Console page.
- `src/components/FlagsConsole.tsx` - Interactive flags table, KPI strip, and creation modal.
- `src/lib/types.ts` - Client-side `FeatureFlag` DTOs matching `flags-api/src/types.ts`.
- `src/lib/api.ts` - Typed fetch helpers reading `NEXT_PUBLIC_API_URL`.
- `src/lib/format.ts` - Pure formatting helpers covered by unit tests.
- `test/format.test.ts` - Fast unit tests (`node:test`).

## Commands

- Setup worktree: `mise run setup`
- Start dev server (via `portless`): `mise run dev`
- Run full verification (typecheck + lint + test): `mise run check`

## Conventions

- Always use `pnpm`, never `npm` or `yarn`.
- Never hardcode `localhost:3000` or `localhost:4000`; always read `NEXT_PUBLIC_API_URL`.
- Keep UI clean, accessible, and responsive with Tailwind CSS utility classes.
- Run `mise run check` after every meaningful edit and before finishing.
