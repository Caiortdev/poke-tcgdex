---
title: Busca global
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, busca, cross-idioma]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/detalhe-carta.md, wiki/core/arquitetura.md, wiki/concepts/multi-regiao-e-idiomas.md]
---

# Busca global

Barra de busca persistente no header. Autocomplete cross-idioma. Funciona em qualquer página do app.

## Fluxo

```
Digita "charizard" → autocomplete (debounce 200ms)
   ┌─────────────────────────────────────────────┐
   │ 🔍 charizard                                │
   ├─────────────────────────────────────────────┤
   │ [img] Charizard ex   • Obsidian Flames #125 (EN)  │
   │ [img] Charizard ex   • Chamas Obsidiana #125 (PT) │
   │ [img] Charizard ex   • 黒炎の支配者 #95 (JP)         │
   │ [img] Charizard      • Base Set #4 (EN) ⭐         │
   │ ... (paginação)                                    │
   └─────────────────────────────────────────────┘
   Toggle: [ ✓ ] Só meu idioma   →   filtra
```

## Decisões

- **Cross-idioma ligada por padrão**, com filtro "meu idioma" como toggle visível. Cobre o caso "tenho um Charizard JP" sem trocar configuração.
- **Mostra imagem na autocomplete** — reconhecimento visual é instantâneo.
- **Ordenação:**
  1. Similaridade do nome
  2. Idioma preferido (boost)
  3. Recência do set (release_date DESC)
  4. Raridade desc

## Implementação técnica

- **Endpoint tRPC:** `card.search({ query, languageFilter?, limit })`
- **Postgres:**
  - Coluna `name_normalized` em `Card` (lowercased + accent-stripped via `unaccent`)
  - Índice `gin (name_normalized gin_trgm_ops)`
  - Query: `name_normalized ILIKE %term%` + ordenação por `similarity(name_normalized, term)`
- **Cache Redis:** queries idênticas cacheadas por 60s
- **Debounce client:** 200ms antes de chamar a procedure

## Edge cases

- **Query muito curta** (`< 2 chars`): não dispara busca; mostra dica
- **Sem resultados:** sugere "tente com outro idioma" + link pra cadastro guiado ([adicionar-carta-avulsa.md](./adicionar-carta-avulsa.md))
- **Carta tem várias variantes:** linha única com indicador (ex: "3 variantes")
- **Performance:** se busca > 100ms, sinal pra avaliar Meilisearch/Typesense (Fase 2+)

## Esforço

2 pts (parte da Fase 1)
