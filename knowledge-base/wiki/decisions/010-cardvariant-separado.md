---
title: ADR-010 — CardVariant separado de Card
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-010: `CardVariant` separado de `Card`

## Contexto

Uma carta como "Charizard ex #125 (Obsidian Flames)" pode existir em vários tratamentos físicos: normal, reverse holo, holo, full art, alt art, special illustration, gold, jumbo. Um colecionador pode ter **mais de uma variante** da mesma carta (ex: normal **E** reverse holo).

Tratar treatment como atributo da `Card` força duplicação de linhas pra mesma carta lógica e atrapalha a leitura.

## Decisão

Criar entidade `CardVariant` com `card_id` (FK) + `treatment` + `finish` + `is_first_edition`. `UserCardCopy` e `WishlistItem` referenciam `CardVariant`, não `Card`.

## Alternativas consideradas

- **Treatment como string na Card:** mistura semântica. Pra cada tratamento, vira uma "carta" no catálogo, poluindo busca e detalhe.
- **Treatment como array na UserCardCopy:** perde a granularidade (não dá pra ter "2 reverse + 1 normal" como linhas separadas).
- **Tabela polimórfica:** complicação sem ganho.

## Consequências

- ✅ Colecionador pode ter múltiplas variantes da mesma carta como entradas distintas
- ✅ Wishlist consegue pedir "só a special illustration" ou "qualquer variante" via [ADR-008](./008-wishlist-por-variant.md)
- ✅ Detalhe da carta mostra todas as variantes disponíveis e preços por variante
- ✅ Sync do pokemontcg.io mapeia raridades pra treatments com regra clara
- ⚠️ Mais uma tabela pra entender; queries de coleção precisam JOIN extra
- ⚠️ Algumas variantes têm arte diferente (`image_url_override` resolve)

## Treatments suportados

`normal`, `reverse_holo`, `holo`, `full_art`, `alt_art`, `special_illustration`, `gold`, `jumbo`, `stamped`

Detalhes em [concepts/variantes-e-tratamentos.md](../concepts/variantes-e-tratamentos.md).

## Referências

- [wiki/database/modelo-de-dados.md — CardVariant](../database/modelo-de-dados.md#3-cardvariant----chave-do-modelo)
- [ADR-008 — Wishlist por CardVariant](./008-wishlist-por-variant.md)
- [ADR-009 — Set regional separado](./009-set-regional-separado.md)
