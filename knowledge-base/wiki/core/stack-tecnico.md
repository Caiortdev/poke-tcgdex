---
title: Stack técnica
type: core
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [stack, tecnologia, infra]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/core/arquitetura.md, wiki/decisions/003-stack-nextjs-trpc-prisma.md, wiki/decisions/004-postgres-self-hosted.md, wiki/decisions/005-minio-storage.md, wiki/decisions/006-deploy-docker-dokploy.md, wiki/decisions/007-bullmq-jobs.md]
---

# Stack técnica

## Resumo

TypeScript-first, monorepo, **self-hosted via Docker Compose num único VPS gerenciado por Dokploy**. Único serviço externo: Resend (e-mail).

## Camadas

### Frontend + API

| Tecnologia | Versão | Função |
|---|---|---|
| Next.js | 15 | App Router, RSC, build standalone |
| React | 19 | UI |
| TypeScript | 5.x (estrito) | Type-safety |
| Tailwind CSS | 4 | Estilos utility-first |
| shadcn/ui | latest | Componentes copiados pro projeto (sem dependência de lib) |
| Zustand | latest | Estado client (modo booster, filtros) |
| TanStack Query | (via tRPC) | Cache de queries |
| tRPC | v11 | API type-safe end-to-end |
| Zod | latest | Validação |
| Auth.js v5 (NextAuth) | latest | Magic link + Google OAuth |
| next-pwa | latest | PWA installable + offline básico |

### Backend (workers)

| Tecnologia | Função |
|---|---|
| Node.js 22 | Runtime do `apps/worker` |
| BullMQ | Background jobs + repeat jobs (substitui cron/Inngest) |
| ioredis | Client Redis |
| Prisma | ORM compartilhado com o web |

### Persistência

| Tecnologia | Função |
|---|---|
| Postgres 16 (alpine) | DB principal, `pg_trgm` + `unaccent` pra busca cross-idioma |
| Redis 7 (alpine) | Cache + rate limit + backend BullMQ |
| MinIO (S3-compatible) | Mirror de imagens (~5GB no MVP) |

### Deploy/ops

| Tecnologia | Função |
|---|---|
| **Dokploy** | PaaS self-hosted no VPS: Traefik reverse proxy + SSL Let's Encrypt + deploy do GitHub + logs |
| Docker Compose | Orquestração dos 5 serviços (web, worker, postgres, redis, minio) |
| Cloudflare (free) | DNS + CDN/proxy + DDoS protection |
| Backblaze B2 (free 10GB) | Backup remoto de pg_dump + snapshot MinIO |
| Resend | E-mail transacional (magic link, notificações) — único serviço externo |

## Não-escolhidos

- ❌ **Vercel** — substituído por Docker Compose por preferência de self-hosting
- ❌ **Neon Postgres** — substituído por Postgres em container
- ❌ **Upstash Redis** — substituído por Redis em container
- ❌ **Inngest** — substituído por BullMQ (Redis já estará rodando)
- ❌ **Cloudflare R2** — substituído por MinIO self-hosted
- ❌ **Clerk** — pago acima de 10k MAU
- ❌ **MongoDB** — relações ricas exigem JOINs reais
- ❌ **Drizzle** — válido, mas Prisma acelera mais o MVP
- ❌ **Vite + Express separados** — perde SEO de detalhe de carta

## Custo

Veja [arquitetura.md — custo estimado](./arquitetura.md#custo-estimado).

## Ferramentas de dev

- **pnpm** workspaces (monorepo)
- **Prisma Studio** — GUI do DB via SSH tunnel
- **Bull Board** — UI do BullMQ (opcional, atrás de auth admin)
- **Playwright** — testes e2e (Fase 1+)
- **Vitest** — testes unitários

## Padrões de código

- TypeScript estrito (`strict: true`, `noUncheckedIndexedAccess: true`)
- ESLint + Prettier
- Conventional Commits (opcional, mas recomendado)
- Convenções do projeto vão pra `wiki/core/convencoes.md` quando emergirem
