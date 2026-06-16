---
title: ADR-003 — Stack Next.js + tRPC + Prisma
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-003: Stack Next.js + tRPC + Prisma

## Contexto

O projeto exige: SEO (detalhe da carta indexável), UX rica (dashboard interativo, modo booster mobile-first), API type-safe, ORM com migrações confiáveis. Time é 1 dev solo; velocidade de MVP é prioridade.

## Decisão

- **Next.js 15 (App Router) + React 19** como frontend + camada de API
- **tRPC v11** pra API type-safe end-to-end entre RSC/client e server
- **Prisma** como ORM

## Alternativas consideradas

### Framework frontend
- **Vite + React + Express separados:** mais flexível, mas dobra trabalho de deploy/CI e perde SEO out-of-the-box. Vale pra app puramente autenticado.
- **Remix:** equivalente técnico, mas ecossistema menor.
- **Astro:** ótimo pra parte pública, mas dashboard interativo sofre.

### API
- **REST puro:** só faz sentido com clients externos (mobile nativo, integrações 3rd party). Pode adicionar gateway REST depois — tRPC + REST coexistem bem.
- **GraphQL (Apollo/Yoga):** overkill pro MVP; vale quando UI tem N consumidores com necessidades muito diferentes.
- **Hono / Express puro:** perde type-safety automática.

### ORM
- **Drizzle:** mais perto do SQL, melhor performance, menor bundle. Curva maior, sem GUI Studio.
- **Knex / SQL puro:** controle máximo, velocidade mínima.

## Consequências

- ✅ Type-safety completa do DB até o React
- ✅ SEO out-of-the-box pra detalhe de carta
- ✅ Velocidade de MVP máxima (sem cerimônia de OpenAPI/GraphQL)
- ✅ Prisma Studio acelera debug local
- ⚠️ Acoplamento com Next.js (mas standalone build resolve portabilidade)
- ⚠️ tRPC não serve clients externos — quando precisar (Fase 3+), adiciono `trpc-openapi` ou Hono ao lado

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção 9
- [wiki/core/stack-tecnico.md](../core/stack-tecnico.md)
