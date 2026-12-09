# web (Flagship Console)

Next.js App Router frontend for inspecting, toggling, and creating feature flags backed by `flags-api`.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19
- **Styling:** Tailwind CSS v4
- **Tooling:** `pnpm`, TypeScript, Biome, `tsx` (`node:test`), `portless`

## Quick Start

```bash
mise run setup   # install deps, hydrate .env.local, clone Chrome profile, link agent rules
mise run dev     # start behind portless (https://<branch>.web.localhost)
mise run check   # typecheck + lint + unit tests
```

## VS Code Debugging (`F5`)

`.vscode/launch.json` runs `pnpm dev` via `node-terminal` and uses `serverReadyAction` to open a dedicated Chrome instance once Next.js reports ready:

- Resolves the branch URL dynamically via `pnpm --silent portless get web`
- Uses an isolated per-worktree Chrome profile at `.vscode/.chrome-profile/web` (cloned via APFS Copy-on-Write from `../.chrome-profile-template` when available) so concurrent worktrees never collide on browser locks or cookies

## Environment Variables

Hydrated automatically into `.env.local` by `mise run setup`:

- `NEXT_PUBLIC_API_URL` - Matching `flags-api` worktree URL (e.g. `https://feat-flag-rollouts.flags-api.localhost`)
- `NEXT_PUBLIC_WORKTREE_SLUG` - Current branch slug displayed in the console header

## Project Layout

- `src/app/` - Next.js App Router layout, global theme tokens (`globals.css`), and pages
- `src/components/FlagsConsole.tsx` - Main interactive feature flags console
- `src/lib/types.ts` - Client-side DTOs matching `flags-api`
- `src/lib/api.ts` - Typed fetch client for `flags-api`
- `src/lib/format.ts` - Formatting helpers covered by `test/format.test.ts`
