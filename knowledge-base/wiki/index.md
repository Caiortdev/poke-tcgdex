# Index

Catálogo organizado de todas as páginas da wiki. Atualizado a cada ingest.

## Overview

- [overview.md](./overview.md) — visão geral, estado atual, decisões principais, perguntas em aberto • **active** • 2026-06-15

## Core

- [core/visao-e-diferencial.md](./core/visao-e-diferencial.md) — pitch, público, posicionamento competitivo • **active** • 2026-06-15
- [core/stack-tecnico.md](./core/stack-tecnico.md) — stack completo, dependências, rejeitados • **active** • 2026-06-15
- [core/arquitetura.md](./core/arquitetura.md) — diagrama de sistema, Docker Compose, sync, custo, env vars • **active** • 2026-06-15

## Database

- [database/modelo-de-dados.md](./database/modelo-de-dados.md) — 7 entidades centrais, índices, constraints • **active** • 2026-06-15

## Bugs

(vazio — nenhum bug documentado)

## Features

- [features/roadmap.md](./features/roadmap.md) — 6 fases (0–5) com features, pts, critérios de saída • **active** • 2026-06-15
- [features/onboarding.md](./features/onboarding.md) — primeira sessão (3 passos, ~30s) • **active** • 2026-06-15
- [features/modo-booster.md](./features/modo-booster.md) ⭐ — feature-bandeira: 11 cartas em <60s • **active** • 2026-06-15
- [features/busca-global.md](./features/busca-global.md) — autocomplete cross-idioma com imagem • **active** • 2026-06-15
- [features/detalhe-carta.md](./features/detalhe-carta.md) — página pública da carta com variantes e preços • **active** • 2026-06-15
- [features/colecoes.md](./features/colecoes.md) — aba de navegação por todas as coleções (Sets) oficiais • **active** • 2026-06-15
- [features/minha-colecao.md](./features/minha-colecao.md) — 3 modos (Por Coleção default, Por Tipo, Lista) • **active** • 2026-06-15
- [features/wishlist.md](./features/wishlist.md) — lista priorizada com max_price • **active** • 2026-06-15
- [features/adicionar-carta-avulsa.md](./features/adicionar-carta-avulsa.md) — cadastro guiado nome+número → candidatos visuais • **active** • 2026-06-15
- [features/backlog-pos-mvp.md](./features/backlog-pos-mvp.md) — Fases 2-5 + ideias adiadas • **active** • 2026-06-15

## Decisions (ADRs)

- [decisions/001-foco-saas-publico-br.md](./decisions/001-foco-saas-publico-br.md) — Foco em SaaS público brasileiro • **accepted** • 2026-06-15
- [decisions/002-diferencial-ptbr-modo-booster.md](./decisions/002-diferencial-ptbr-modo-booster.md) — Diferencial PT-BR + modo booster + multi-região • **accepted** • 2026-06-15
- [decisions/003-stack-nextjs-trpc-prisma.md](./decisions/003-stack-nextjs-trpc-prisma.md) — Stack Next.js + tRPC + Prisma • **accepted** • 2026-06-15
- [decisions/004-postgres-self-hosted.md](./decisions/004-postgres-self-hosted.md) — Postgres self-hosted em container • **accepted** • 2026-06-15
- [decisions/005-minio-storage.md](./decisions/005-minio-storage.md) — MinIO como storage de imagens • **accepted** • 2026-06-15
- [decisions/006-deploy-docker-dokploy.md](./decisions/006-deploy-docker-dokploy.md) — Deploy via Docker Compose + Dokploy • **accepted** • 2026-06-15
- [decisions/007-bullmq-jobs.md](./decisions/007-bullmq-jobs.md) — BullMQ + Redis pra background jobs • **accepted** • 2026-06-15
- [decisions/008-wishlist-por-variant.md](./decisions/008-wishlist-por-variant.md) — Wishlist por CardVariant com flag accepts_any_variant • **accepted** • 2026-06-15
- [decisions/009-set-regional-separado.md](./decisions/009-set-regional-separado.md) — Cada set regional é entidade separada • **accepted** • 2026-06-15
- [decisions/010-cardvariant-separado.md](./decisions/010-cardvariant-separado.md) — CardVariant separado de Card • **accepted** • 2026-06-15
- [decisions/011-colecoes-navegacao-de-primeira-classe.md](./decisions/011-colecoes-navegacao-de-primeira-classe.md) — Coleções (Sets do TCG) como navegação de primeira classe • **accepted** • 2026-06-15
- [decisions/012-tcgdex-pokemontcg-hibrido.md](./decisions/012-tcgdex-pokemontcg-hibrido.md) — Catálogo via TCGdex; preços via pokemontcg.io (híbrido) • **accepted** • 2026-06-15

## Clipping

(vazio — nenhum clipping externo ainda)

## Concepts

- [concepts/multi-regiao-e-idiomas.md](./concepts/multi-regiao-e-idiomas.md) — como tratamos cartas de regiões/idiomas diferentes • **active** • 2026-06-15
- [concepts/variantes-e-tratamentos.md](./concepts/variantes-e-tratamentos.md) — taxonomia de tratamentos (normal, reverse holo, holo, alt art etc.) • **active** • 2026-06-15
- [concepts/precos-multi-mercado.md](./concepts/precos-multi-mercado.md) — fontes de preço por região, captura, exibição • **active** • 2026-06-15
