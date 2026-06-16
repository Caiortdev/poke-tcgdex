# poke-tcg — Resumo

**poke-tcg** é uma Pokédex/coleção de cartas do Pokémon TCG focada no colecionador brasileiro. Permite cadastrar qualquer carta de qualquer região, mostra preço no mercado correto e tem um **modo booster** para cadastro rápido (proposta de ser o cadastro mais rápido do mercado).

## Estrutura (monorepo pnpm)

- **apps/web** — Next.js 15 (App Router + RSC + tRPC)
- **apps/worker** — consumer BullMQ em processo separado (jobs, sync TCGdex → DB + MinIO)
- **packages/db** — Prisma schema + client + migrations
- **packages/types** — Zod schemas + DTOs compartilhados
- **packages/queue** — tipagem das filas BullMQ (contrato web ↔ worker)
- **docker/** — compose para dev local (Postgres + Redis + MinIO) e stack completa para Dokploy
- **knowledge-base/** — wiki + ADRs

## Frontend (`apps/web`)

### Framework & runtime
- Next.js 15 (App Router, RSC)
- React 19 + React DOM 19
- TypeScript 5.7

### Dados / API
- tRPC 11 (`@trpc/client`, `@trpc/next`, `@trpc/react-query`, `@trpc/server`)
- TanStack React Query 5
- SuperJSON (serialização)
- Zod 3 (validação)

### Estilo
- Tailwind CSS 4 (beta) + `@tailwindcss/postcss`
- PostCSS + Autoprefixer

### Estado
- Zustand 5 (cliente)

### Auth & infra compartilhada
- Auth.js v5 (`next-auth` beta) + `@auth/prisma-adapter`
- `@t3-oss/env-nextjs` (env tipado)
- BullMQ + ioredis (enfileirar jobs para o worker)
- Packages internos: `@poke-tcg/db`, `@poke-tcg/types`, `@poke-tcg/queue`

### Em uma frase
**Next.js 15 + React 19 + tRPC 11 + TanStack Query + Tailwind 4 + Zustand + Auth.js v5**, com Zod nos contratos e tudo em TypeScript.
