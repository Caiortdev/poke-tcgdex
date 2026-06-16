---
title: Visão geral do poke-tcg
type: core
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [overview, projeto]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/core/visao-e-diferencial.md, wiki/core/stack-tecnico.md, wiki/core/arquitetura.md, wiki/features/roadmap.md]
---

# Visão geral do poke-tcg

## Propósito

**Pokédex de cartas Pokémon TCG focada no colecionador brasileiro.** Suporta cartas de qualquer região (EN, JP, PT, ES, FR, DE, IT, KO, ZH) com preço no mercado de origem, e tem o **cadastro mais rápido do mercado** (modo booster + cadastro guiado por imagem).

Detalhes em [Visão e diferencial](./core/visao-e-diferencial.md).

## Arquitetura

Stack TypeScript-first, **self-hosted via Docker Compose num único VPS** gerenciado por **Dokploy**:

- **Frontend + API:** Next.js 15 (App Router) + tRPC + Auth.js v5
- **Banco:** Postgres 16
- **Cache + jobs:** Redis 7 + BullMQ
- **Storage:** MinIO (S3-compatible) atrás de Cloudflare CDN
- **Workers:** processo separado (`apps/worker`) consumindo BullMQ
- **E-mail:** Resend (único serviço externo)

Diagrama e detalhes em [Arquitetura](./core/arquitetura.md) e [Stack técnica](./core/stack-tecnico.md).

## Estado atual

- ✅ **Planejamento concluído** (2026-06-15)
  - Vision + diferencial definido
  - Modelo de dados (7 entidades) com decisões travadas
  - Stack técnica fechada
  - Roadmap em 6 fases (0–5)
  - 5 fluxos críticos do MVP desenhados
- 🟡 **Próximo:** iniciar Fase 0 — Fundação (~7 pts) OU specar formalmente o Modo Booster como primeira feature Large

## Decisões principais

- [ADR-001 — Foco em SaaS público brasileiro](./decisions/001-foco-saas-publico-br.md)
- [ADR-002 — Diferencial PT-BR + modo booster + multi-região](./decisions/002-diferencial-ptbr-modo-booster.md)
- [ADR-003 — Stack Next.js + tRPC + Prisma](./decisions/003-stack-nextjs-trpc-prisma.md)
- [ADR-004 — Postgres self-hosted em container](./decisions/004-postgres-self-hosted.md)
- [ADR-005 — MinIO como storage de imagens](./decisions/005-minio-storage.md)
- [ADR-006 — Deploy via Docker Compose + Dokploy](./decisions/006-deploy-docker-dokploy.md)
- [ADR-007 — BullMQ + Redis pra jobs](./decisions/007-bullmq-jobs.md)
- [ADR-008 — Wishlist por CardVariant com flag accepts_any_variant](./decisions/008-wishlist-por-variant.md)
- [ADR-009 — Cada set regional é entidade separada](./decisions/009-set-regional-separado.md)
- [ADR-010 — CardVariant separado de Card](./decisions/010-cardvariant-separado.md)

Lista completa em [decisions/](./decisions/).

## Perguntas em aberto

- Provisão de contas externas (Cloudflare, Resend, Backblaze B2, Google OAuth, domínio) — pendente
- VPS específico onde o Dokploy vai rodar — escolha do usuário, sem impacto na stack
- Estratégia de monetização do tier premium — definir até Fase 2
- Política de privacidade + LGPD pra features sociais — antes de Fase 4
