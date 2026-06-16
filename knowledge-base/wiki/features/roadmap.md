---
title: Roadmap
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [roadmap, fases, planejamento]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/overview.md, wiki/features/modo-booster.md, wiki/features/backlog-pos-mvp.md]
---

# Roadmap

Roadmap em **6 fases (0–5)**. Unidade de esforço: 1 ponto ≈ 1 dia focado (~3h) de 1 dev experiente.

| Fase | Nome | Pts | Status |
|---|---|---|---|
| 0 | Fundação | 7 | PLANNED |
| 1 | MVP | 26 | PLANNED |
| 2 | Diferencial BR | 14 | PLANNED |
| 3 | Foto/IA | 18 | PLANNED |
| 4 | Social / Trade matching | 25 | PLANNED (com gate de >2k users) |
| 5 | Mobile nativo (opcional) | 20 | PLANNED (gate por métrica) |

Total até lançamento oficial (Fase 0+1+2): **~45 pts** (~10 semanas solo a ~3h/dia).

---

## Fase 0 — Fundação (7 pts)

**Goal:** esqueleto técnico rodando no VPS via Dokploy. Sem feature de produto ainda.
**Critério de saída:** `https://poketcg.com.br` acessível, login funciona, "Hello {user}" visível, DB com ≥5 sets.

- Setup monorepo + scaffolding (1)
- Docker Compose + Dokploy setup (1.5)
- Postgres + Prisma + schema inicial (1)
- Redis + BullMQ stub (0.5)
- MinIO inicial (0.5)
- Auth.js v5 (1)
- tRPC setup (0.5)
- Sync inicial do catálogo via TCGdex (EN + PT + JA, 5 sets mais recentes) (1)
- Backup automático (pg_dump + mc mirror → B2) (0.5)

## Fase 1 — MVP (26 pts)

**Goal:** colecionador brasileiro consegue gerir sua coleção end-to-end usando catálogo global do pokemontcg.io.
**Critério de saída:** cadastrar 11 cartas de booster em <1 min.

- [Onboarding](./onboarding.md) (1)
- Dashboard (1.5)
- [Busca global cross-idioma](./busca-global.md) (2)
- [Detalhe da carta](./detalhe-carta.md) (2)
- [⭐ Modo Booster](./modo-booster.md) (4)
- [Coleções (navegação por set)](./colecoes.md) (2)
- [Minha Coleção — Por Coleção](./minha-colecao.md) (3)
- Minha Coleção — Lista + filtros (1.5)
- [Wishlist](./wishlist.md) (2)
- [Adicionar carta avulsa](./adicionar-carta-avulsa.md) (2)
- Sync diário do catálogo via TCGdex (BullMQ repeat, 14 idiomas configuráveis) (1)
- Sync diário de preços via pokemontcg.io (BullMQ repeat, USD/EUR) (1.5)
- Mirror de imagens MinIO (1.5)
- Settings (1)

## Fase 2 — Diferencial BR (14 pts)

**Goal:** preço em real vindo de lojas brasileiras; "brasileiro de verdade".
**Critério de saída:** carta da coleção tem preço em R$ próximo ao real, atualizado nas últimas 24h, e um amigo consegue ver a coleção via link público.

- Scraper Liga Pokémon (4)
- Scraper Card Universe (fallback) (2)
- Pipeline match variante (2.5)
- Câmbio diário (BCB API) (0.5)
- Histórico de preço (1.5)
- Página pública `/u/{username}` (1.5)
- Notificação "preço caiu" (0.5)
- Detecção de match (admin tool) (1.5)

## Fase 3 — Cadastro por foto / IA (18 pts)

**Goal:** "tira foto, carta cadastrada".
**Critério de saída:** 50 cartas em 5 min via câmera, 90%+ precisão.

- Upload foto (1.5)
- Pipeline detect/crop/normalize (2)
- OCR (Tesseract on-device + Claude Vision premium) (3)
- Matching com catálogo (2.5)
- Detecção de variante (4)
- Tela de confirmação top-3 (1.5)
- Modo scan rápido (2)
- Limites por plano (0.5)
- Telemetria opt-in (1)

## Fase 4 — Social + Trade matching (25 pts)

**⚠️ Gate de entrada: >2k usuários ativos.** Trade sem volume morre.

**Critério de saída:** consigo achar match de trade na minha cidade, propor troca e completar.

- Perfil público + seguir (2)
- Feed de booster (2)
- Marcar `for_trade` (0.5)
- Trade matcher (4)
- Filtro geográfico CEP/cidade (2)
- Chat 1-1 (4)
- Sistema de reputação (3)
- Proposta de trade estruturada (3)
- Moderação básica (2.5)
- LGPD + ToS + Privacidade (2)

## Fase 5 — Mobile nativo (opcional) (20 pts)

**Goal:** só se PWA não bastar (câmera limitada, push iOS, performance).
**Gate:** decisão por métrica — disparada se ≥10k usuários ativos e relatórios consistentes de limitação do PWA.

- App Expo (React Native) reutilizando `packages/types`
- Câmera nativa pra Fase 3 melhorada
- Push notifications reais
- App Store / Play Store

---

## Future considerations

- Decklists + validador de formato (Standard, Expanded)
- Sets de Japão / Coreia / China com preços nativos
- Produtos selados (booster boxes, ETBs, blisters)
- Marketplace (compra/venda direta)
- Integrações (Discord bot, importação Collectr/TCG Collector, exportação TCGplayer)
- Eventos / torneios (ligas locais)
- Internacionalização da UI (ES, JP)
