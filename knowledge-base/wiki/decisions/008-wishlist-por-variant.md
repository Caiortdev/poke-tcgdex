---
title: ADR-008 — Wishlist por CardVariant com flag accepts_any_variant
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-008: Wishlist por CardVariant com flag `accepts_any_variant`

## Contexto

Quando o usuário diz "quero um Charizard ex", ele pode querer:
- Uma **variante específica** (Charizard ex #125 OBF, reverse holo, em inglês), ou
- A **carta lógica** (qualquer variante/idioma serve)

O modelo precisa cobrir os dois sem virar pesadelo de query.

## Decisão

`WishlistItem` referencia uma `CardVariant` específica, mas tem **flag booleana `accepts_any_variant`** que, quando `true`, faz o trade matcher (Fase 4) considerar qualquer `CardVariant` da mesma `Card` como match.

## Alternativas consideradas

- **Wishlist apenas por Card:** simples, mas perde precisão pro colecionador que quer só a "special illustration".
- **Wishlist por CardVariant sem flag:** preciso, mas força o usuário a criar 1 item por variante se aceita várias.
- **Wishlist polimórfica (refer Card OU CardVariant):** complica join e indexação.

## Consequências

- ✅ Cobre os dois casos com 1 campo a mais
- ✅ Query do trade matcher é simples: `JOIN ON variant.card_id = wishlist.card_id` quando `accepts_any_variant`, senão `JOIN ON variant.id = wishlist.card_variant_id`
- ✅ Default razoável (`false` — específico) pra evitar match inesperado
- ⚠️ UI precisa expor a flag de forma clara ("aceita qualquer variante 🌐")
- 🔗 Trade matcher (Fase 4) precisa lidar com os dois casos

## Referências

- [wiki/database/modelo-de-dados.md — WishlistItem](../database/modelo-de-dados.md#7-wishlistitem)
- [wiki/features/wishlist.md](../features/wishlist.md)
