---
title: Wishlist
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, wishlist]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/decisions/008-wishlist-por-variant.md, wiki/features/detalhe-carta.md]
---

# Wishlist

Lista priorizada de cartas que o usuário quer. Base do **trade matching** (Fase 4) e da **notificação de preço** (Fase 2).

## Layout

```
┌─────────────────────────────────────────────┐
│ Wishlist (23 cartas, valor estimado R$ 890)│
│ [filtro: prioridade▼] [set▼]                │
├─────────────────────────────────────────────┤
│ 🔴 Alta                                     │
│  ┌──┐ Charizard ex (SIR) • OBF #199 (EN)  │
│  │  │ R$ 1.380 — max: R$ 1.200            │
│  └──┘ "esperar baixar"                    │
│                                             │
│ 🟡 Média                                    │
│  ┌──┐ Pikachu ex • Surging Sparks         │
│  │  │ aceita qualquer variante 🌐          │
│  └──┘                                       │
│                                             │
│ 🟢 Baixa                                    │
│  ...                                        │
└─────────────────────────────────────────────┘
```

## Decisões

- **Por CardVariant + flag `accepts_any_variant`** — ver [ADR-008](../decisions/008-wishlist-por-variant.md)
- **Prioridade visual** (vermelho/amarelo/verde) — encoraja foco
- **`max_price`** opcional, na moeda configurável
- **Notas livres** — "esperar baixar", "preciso pra deck X", etc.
- **Indicador visual** quando `accepts_any_variant=true` (ícone 🌐)

## Como adicionar

- **1 clique no [detalhe da carta](./detalhe-carta.md)** — botão "+ Wish." por variante
- Edição de prioridade/max_price **inline** na lista (sem modal)

## Implementação técnica

- **Rota:** `(app)/wishlist`
- **tRPC procedures:**
  - `wishlist.add({ cardVariantId, priority, maxPrice?, acceptsAnyVariant })`
  - `wishlist.list({ filter })`
  - `wishlist.update({ id, ...patch })`
  - `wishlist.remove({ id })`
- **Trigger de notificação** (Fase 2): job BullMQ diário compara `WishlistItem.max_price` com snapshot do dia. Se preço atual < max, enfileira e-mail via Resend.

## Edge cases

- **Carta sem preço em nenhuma fonte:** mostra "—" em vez de comparar com max
- **Wishlist com mesma `CardVariant` já adicionada:** atualiza prioridade em vez de duplicar
- **`accepts_any_variant=true` + outra variante já na coleção:** aviso "Você já tem essa carta em outra variante — quer remover da wishlist?"

## Esforço

2 pts (parte da Fase 1)
