---
title: Detalhe da carta
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, seo, public]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/busca-global.md, wiki/features/wishlist.md, wiki/concepts/variantes-e-tratamentos.md, wiki/concepts/precos-multi-mercado.md]
---

# Detalhe da carta

Página de uma carta com imagem grande, infos completas, variantes e preços. **Página pública** (rota indexável pra SEO).

## Layout

```
┌─────────────────────────────────────────────────────────┐
│  [imagem grande]   Charizard ex                         │
│                    Obsidian Flames • #125               │
│                    Special Illustration Rare            │
│                    🎨 Yuu Nishida                        │
│                                                          │
│  Preços:                                                 │
│   TCGplayer (USD)     $ 245.00  market                  │
│   Cardmarket (EUR)    € 224.50                          │
│   Liga Pokémon (BRL)  R$ 1.380  (Fase 2)                │
│                                                          │
│  Variantes:                                              │
│   ○ Normal              [+ Cole.] [+ Wish.]             │
│   ◐ Reverse Holo        [+ Cole.] [+ Wish.]             │
│   ● Special Illustration [+ Cole.] [+ Wish.]            │
│                                                          │
│  Você tem: 1× Normal NM                                  │
│                                                          │
│  📊 Histórico de preço (Fase 2)                          │
│                                                          │
│  Esta carta em outros idiomas: [PT] [JP]                 │
└─────────────────────────────────────────────────────────┘
```

## Rota

`(public)/cards/[setCode]/[number]` — ex: `/cards/obf/125`. Pública pra indexação Google.

## SEO

- Title: "{Card.name} • {Set.name} #{number} | poke-tcg"
- Description: "Preço, imagem e variantes de {Card.name} ({Set.name} #{number}) em USD, EUR e BRL."
- OG image: imagem large da carta
- JSON-LD `Product` schema com preço (importante pra Google Shopping no futuro)
- Canonical: rota com set EN (parent) — versões PT/JP apontam pra mesma canonical via `<link rel="alternate" hreflang="pt">`

## Decisões

- **+Coleção / +Wishlist por variante** — usuário escolhe qual variante adicionar
- **"Você tem" inline** — feedback imediato sem precisar abrir outro lugar
- **"Esta carta em outros idiomas"** — usa `parent_set_id` + `number` pra achar equivalentes
- **Preços de TODAS as fontes disponíveis** lado a lado pra transparência

## Implementação técnica

- **RSC server component:** busca Card + variants + last PriceSnapshot por (variant, source)
- **Streaming:** imagem + infos básicas renderizam primeiro; preços e variantes em Suspense
- **Cache:** preços têm `revalidate: 3600` (1h); infos da carta `revalidate: 86400` (1d)
- **Botões +Cole./+Wish.:** client component que chama `userCard.add` / `wishlist.add` via tRPC
- **Sem auth:** página pública. Botões mostram CTA "Entrar pra adicionar" se não logado.

## Edge cases

- **Carta sem preço em nenhuma fonte:** mostra "—" e link "Ajude a melhorar: reportar preço"
- **Variante sem imagem própria:** usa imagem da Card pai
- **Carta exclusiva de região:** seção "outros idiomas" mostra "exclusiva desta região"

## Esforço

2 pts (parte da Fase 1)
