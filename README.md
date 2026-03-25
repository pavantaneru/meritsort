# MeritSort

MeritSort ranks paragraph-length candidate answers with pairwise LLM comparisons, merge-sort ordering, and Borda aggregation.

## Stack

- Next.js full-stack app
- Postgres + Prisma
- Redis + BullMQ workers
- xAI Grok provider abstraction
- Tailwind-based glassmorphism UI

## Run

1. Copy `.env.example` to `.env`.
2. Add your `XAI_API_KEY`.
3. Run `docker compose up --build`.
4. Open `http://localhost:3000`.

## Workspace

- `apps/web`: Next.js app, API routes, worker, Prisma schema
- `packages/core`: ranking, parsing, export, shared domain logic
- `packages/ai`: provider abstraction and xAI adapter
- `packages/ui`: glassmorphism design system primitives
