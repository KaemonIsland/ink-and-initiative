@AGENTS.md

# Ink & Initiative

A D&D campaign management tool for Dungeon Masters. Full product spec is in MVP_PROMPT.md.

## Stack

- Next.js 16 App Router, TypeScript, React 19
- Tailwind CSS v4 with custom paper/tabletop theme tokens
- PostgreSQL via Docker Compose + Drizzle ORM
- Auth.js v5 (NextAuth) with GitHub OAuth
- Zod for validation

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in:
   - `AUTH_SECRET` — run `npx auth secret` to generate
   - `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` — create a GitHub OAuth App
   - `DATABASE_URL` — defaults to the Docker Compose config below

2. Start PostgreSQL:

   ```bash
   docker compose up -d
   ```

3. Run database migrations:

   ```bash
   npm run db:migrate
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   App runs at <http://localhost:3000>.

## Key Commands

- `npm run dev` — development server
- `npm run build` — production build
- `npm run db:generate` — generate Drizzle migrations after schema changes
- `npm run db:migrate` — apply migrations to the database
- `npm run db:push` — push schema directly (dev shortcut, no migration file)
- `npm run db:studio` — open Drizzle Studio UI

## Architecture

- `src/app/(marketing)/` — landing page (public)
- `src/app/(auth)/` — sign-in page
- `src/app/(dashboard)/` — all authenticated app screens
  - `dashboard/` — overview
  - `campaigns/` — campaign list + CRUD
  - `campaigns/[campaignId]/` — campaign-scoped pages with campaign sidebar nav
    - `vault/` — content entries (items, NPCs, locations, notes, etc.)
    - `sessions/` — session prep boards
    - `shops/` — shop generator + saved shops
    - `loot/` — loot pool builder
    - `settings/` — campaign settings
  - `sources/` — source library (licensing/content tracking)
- `src/db/` — Drizzle schema + migrations + client
- `src/features/` — server actions and queries per feature domain
- `src/lib/` — auth, generators (deterministic shop/NPC generation)
- `src/components/` — shared UI components

## Design System

Custom Tailwind CSS v4 tokens (paper/tabletop theme):

- `bg-paper`, `bg-paper-soft`, `bg-paper-deep` — warm parchment backgrounds
- `text-ink`, `text-ink-muted` — dark ink text
- `text-leather`, `bg-leather` — leather accent (primary actions)
- `text-brass`, `text-moss`, `text-wine`, `text-blue-ink` — semantic colors
- `border-border-soft`, `shadow-soft` — soft borders and shadows
- `rounded-card`, `font-serif`, `font-sans` — card rounding and typography

## Content Safety Model

Content entries have `visibility` (private/campaign/public) and `publicSafetyStatus`.
Sources have `publicSharingAllowed`. The source type determines what can be published:

- `srd` — shareable with attribution
- `original_homebrew` — shareable if user declares original
- `private_reference` — never publishable (paid books)
- `third_party_private` — never publishable without license

## Current Phase

Phase 0 (Foundation) + Phase 1 (MVP) — all core features built.
Next: Phase 1.5 (Live table tools / panic drawer).
