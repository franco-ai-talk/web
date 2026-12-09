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
- When working inside a multi-root feature workspace, also read the shared `.ai/AGENTS.md`, `.ai/docs/adr/`, and `.ai/skills/` playbooks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
