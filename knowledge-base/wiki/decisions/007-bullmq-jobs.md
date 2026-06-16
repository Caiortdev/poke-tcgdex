---
title: ADR-007 — BullMQ + Redis pra background jobs
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-007: BullMQ + Redis pra background jobs

## Contexto

O projeto precisa de background jobs: sync diário do catálogo, sync de preços, scraping de lojas BR (Fase 2), notificações de wishlist (Fase 2), processamento de fotos (Fase 3). Inicialmente considerado **Inngest** (managed, com DX excelente). Trocado por decisão de self-hosting.

Como o Redis já estará rodando no Compose (cache + rate limit), adicionar BullMQ não traz container/serviço extra.

## Decisão

**BullMQ + Redis**, com worker em processo separado (`apps/worker`). Repeat jobs do BullMQ substituem cron/Inngest.

## Alternativas consideradas

- **Inngest self-hosted:** container oficial, DX excelente (retries, observabilidade, agendamento). Custaria mais um serviço pra cuidar.
- **node-cron + tabela jobs:** mínimo possível. Funciona pra MVP, mas escala mal (sem retries, sem dedup, sem dashboards).
- **Trigger.dev v3 self-hosted:** ainda novo pra self-host; mais complexo de operar.
- **Temporal:** pesado pro MVP.

## Consequências

- ✅ Zero serviços extras (Redis já está lá)
- ✅ Worker rodando como processo separado mantém web responsivo
- ✅ Bull Board UI opcional (atrás de auth admin) pra observabilidade
- ✅ Compartilha tipagem com web via `packages/queue`
- ⚠️ Sem o polish DX do Inngest (precisa montar observabilidade)
- ⚠️ Dependência de Redis sólido — backup do RDB recomendado

## Estrutura

- `apps/worker/src/index.ts` — bootstrap (conecta Redis, registra processadores)
- `apps/worker/src/jobs/{sync-catalog,sync-prices,scrape-liga}.ts` — handlers
- `apps/worker/src/scheduler.ts` — repeat jobs (cron-like via BullMQ)
- `packages/queue` — definição das queues + tipagem de payloads (importado por web + worker)

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção 9
- [wiki/core/arquitetura.md](../core/arquitetura.md)
