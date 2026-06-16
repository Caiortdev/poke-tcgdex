---
title: Modelo de dados
type: core
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [database, schema, entidades, prisma]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/core/arquitetura.md, wiki/decisions/008-wishlist-por-variant.md, wiki/decisions/009-set-regional-separado.md, wiki/decisions/010-cardvariant-separado.md, wiki/concepts/variantes-e-tratamentos.md, wiki/concepts/multi-regiao-e-idiomas.md]
---

# Modelo de dados

## 7 entidades centrais

```
┌─────────┐ 1─*  ┌─────────┐ 1─*  ┌──────────────┐ 1─*  ┌──────────────┐
│   Set   ├──────►  Card   ├──────► CardVariant  ├──────► UserCardCopy │
└─────────┘      └─────────┘      └──────┬───────┘      └──────┬───────┘
   │ parent                              │ 1─*                  │ *
   └─self-ref                            ▼                      │
                                ┌─────────────────┐             ▼
                                │ PriceSnapshot   │       ┌─────────┐
                                └─────────────────┘       │  User   │
                                                          └────┬────┘
                                                               │ 1─*
                                                               ▼
                                                     ┌──────────────────┐
                                                     │   WishlistItem   │
                                                     └──────────────────┘
```

## Terminologia: `Set` (modelo) = "Coleção" (UI)

No jargão BR de TCG, "coleção" = "set/expansão". O modelo de dados mantém o nome `Set` (consistência com pokemontcg.io, evita conflito com `Set` JS e com uma futura entidade `Collection` custom do user). Na **UI sempre usamos "Coleção"** ([ADR-011](../decisions/011-colecoes-navegacao-de-primeira-classe.md)).

## 1. `Set` — coleção lançada numa região/idioma

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `code` | string | "obf", "sv3", "ces" |
| `name` | string | "Obsidian Flames" |
| `language` | enum | EN, PT, JA, ES, FR, DE, IT, KO, ZH |
| `region` | enum | US, EU, JP, BR, KR, CN, INTL |
| `release_date` | date | |
| `total_cards` | int | |
| `symbol_url` | string | |
| `logo_url` | string | |
| `external_ids` | json | `{ tcgdex: "swsh3", pokemontcg_io: "swsh3", ... }` — chave do hybrid sync ([ADR-012](../decisions/012-tcgdex-pokemontcg-hibrido.md)) |
| `parent_set_id` | cuid? | self-ref pra ligar set regional ao pai EN |

**Decisão chave:** cada lançamento regional é um Set separado — ver [ADR-009](../decisions/009-set-regional-separado.md). `parent_set_id` permite "essa carta em todos os idiomas".

## 2. `Card` — uma carta dentro de um Set

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `set_id` | cuid | FK → Set |
| `number` | string | "125/197" |
| `name` | string | no idioma do Set |
| `name_normalized` | string | lowercased + sem acentos (pra busca) |
| `supertype` | enum | Pokémon, Trainer, Energy |
| `subtypes` | string[] | "Stage 2", "EX", "ex", "VMAX"... |
| `types` | string[] | "Fire", "Dragon"... |
| `hp` | int? | |
| `rarity` | enum | Common, Uncommon, Rare, Holo Rare, Double Rare, Ultra Rare, Illustration Rare, Special Illustration Rare, Hyper Rare... |
| `artist` | string? | |
| `flavor_text` | text? | |
| `image_small` | string | URL MinIO |
| `image_large` | string | URL MinIO |
| `pokedex_number` | int? | pra cross-linking entre idiomas |

**Índices necessários:**
- `UNIQUE (set_id, number)`
- `gin (name_normalized gin_trgm_ops)` pra busca fuzzy
- `(pokedex_number)` pra cross-idioma

## 3. `CardVariant` ⚠️ — chave do modelo

Tratamento físico específico de uma `Card`.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `card_id` | cuid | FK → Card |
| `treatment` | enum | normal, reverse_holo, holo, full_art, alt_art, special_illustration, gold, jumbo, stamped |
| `is_first_edition` | bool | só relevante em sets antigos |
| `finish` | enum? | matte, glossy, textured |
| `image_url_override` | string? | quando o tratamento muda a arte |

**Por quê separar de Card:** ver [ADR-010](../decisions/010-cardvariant-separado.md). Resumo: colecionador pode ter Charizard #125 normal **E** reverse holo — entradas distintas. Wishlist pode pedir só "special illustration".

**Constraint:** `UNIQUE (card_id, treatment, is_first_edition)`

Detalhes da taxonomia em [concepts/variantes-e-tratamentos.md](../concepts/variantes-e-tratamentos.md).

## 4. `PriceSnapshot` — append-only

Histórico de preço por variante por fonte.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `card_variant_id` | cuid | FK → CardVariant |
| `source` | enum | tcgplayer, cardmarket, liga_pokemon, card_universe, cardrush, yuyutei |
| `currency` | enum | USD, EUR, BRL, JPY |
| `market` | numeric? | preço de mercado (TCGplayer) |
| `low` | numeric? | |
| `mid` | numeric? | |
| `high` | numeric? | |
| `captured_at` | timestamptz | |
| `raw_payload` | json | auditoria |

**Preço "atual"** = `MAX(captured_at)` por `(card_variant_id, source)`. View materializada `current_prices` é candidata se a query ficar pesada.

**Índices:** `(card_variant_id, source, captured_at DESC)`

Detalhes em [concepts/precos-multi-mercado.md](../concepts/precos-multi-mercado.md).

## 5. `User`

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `email` | string | único |
| `name` | string? | |
| `username` | string? | único, pra `/u/{username}` |
| `avatar_url` | string? | |
| `preferred_language` | enum | default `pt-BR` |
| `preferred_currency` | enum | default `BRL` |
| `preferred_price_source` | enum | default `liga_pokemon` (com fallback TCGplayer) |
| `plan_tier` | enum | free, premium |
| `is_public` | bool | controla `/u/{username}` |
| `created_at` | timestamptz | |

**Tabelas auxiliares Auth.js:** `Account`, `Session`, `VerificationToken` (geradas pelo adapter Prisma).

## 6. `UserCardCopy` — uma cópia que o usuário possui

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `user_id` | cuid | FK → User |
| `card_variant_id` | cuid | FK → CardVariant |
| `quantity` | int | default 1 |
| `condition` | enum | NM, LP, MP, HP, DMG |
| `language_override` | enum? | quando difere da variante padrão (raro) |
| `is_graded` | bool | |
| `grade_company` | enum? | PSA, CGC, BGS |
| `grade_score` | numeric? | 1-10 |
| `acquired_at` | date? | |
| `acquired_price` | numeric? | |
| `acquired_currency` | enum? | |
| `for_trade` | bool | default false (Fase 4) |
| `notes` | text? | |
| `created_at` | timestamptz | |

**Granularidade:** uma cópia por linha quando condições/grades diferem; senão, `quantity` agrega.

## 7. `WishlistItem`

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `user_id` | cuid | FK → User |
| `card_variant_id` | cuid | FK → CardVariant |
| `priority` | enum | low, med, high |
| `accepts_any_variant` | bool | se true, match com qualquer CardVariant da mesma Card |
| `max_price` | numeric? | |
| `max_price_currency` | enum? | |
| `notes` | text? | |
| `created_at` | timestamptz | |

**Decisão:** wishlist por `CardVariant` + flag `accepts_any_variant` — ver [ADR-008](../decisions/008-wishlist-por-variant.md).

## Entidades futuras (planejadas, fora do MVP)

- `SealedProduct` — booster boxes, ETBs, blisters (depois de Fase 1)
- `Deck` + `DeckCard` — montagem e validação de decks (a definir)
- `Collection` (nomeada) — agrupamentos tipo "meus charizards" (fácil migration depois)
- `Trade` + `TradeOffer` — Fase 4
- `Follow` — seguir outros usuários (Fase 4)

## Migrations

A primeira migration (`packages/db/prisma/migrations/`) cria as 7 entidades + tabelas Auth.js. Detalhes em ADRs e quando a migration for criada vira página própria em `database/`.
