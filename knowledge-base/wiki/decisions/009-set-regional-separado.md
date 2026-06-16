---
title: ADR-009 — Cada set regional é entidade separada
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-009: Cada set regional é entidade separada

## Contexto

A mesma "coleção" lançada em regiões diferentes (Obsidian Flames EN, Chamas Obsidiana PT, 黒炎の支配者 JP) tem características diferentes:

- Numeração diferente em sets antigos
- Cartas exclusivas de uma região
- Preços em mercados distintos
- Lançamento em datas diferentes

Como modelar isso?

## Decisão

**Cada lançamento regional é um `Set` separado**, com seu próprio idioma, total de cartas, datas. Liga ao "pai" via campo `parent_set_id` (self-ref). Ex: Set "Chamas Obsidiana" (PT) tem `parent_set_id` apontando pro Set "Obsidian Flames" (EN).

`Card` vive dentro de um Set específico. Charizard ex #125 EN e Charizard ex #125 PT são **Cards diferentes**, em Sets diferentes.

## Alternativas consideradas

- **Set único + idioma como atributo da Card:** unifica UI ("Charizard ex" único, com 3 idiomas como variantes), mas mascara diferenças reais (numeração, cartas exclusivas, datas).
- **Set único + tabela `CardLocalization`:** acoplamento extra; complica queries simples.
- **3 modelos de "set" (master, regional, edition):** overkill.

## Consequências

- ✅ Fiel à realidade do colecionador (cada set é um lançamento)
- ✅ Permite cartas exclusivas de uma região sem hacks
- ✅ Sync do pokemontcg.io é direto (cada set lá vira um Set aqui)
- ✅ Cross-idioma resolvido via `parent_set_id` + busca cross-idioma cataloga ([core/arquitetura.md](../core/arquitetura.md#busca-cross-idioma))
- ⚠️ UI precisa apresentar bem (ex: "Charizard ex • Obsidian Flames #125 (EN)" pra não confundir)
- ⚠️ Trade matcher precisa cuidar pra não misturar idiomas indesejados

## Referências

- [wiki/database/modelo-de-dados.md — Set](../database/modelo-de-dados.md#1-set--coleção-lançada-numa-regiãoidioma)
- [wiki/concepts/multi-regiao-e-idiomas.md](../concepts/multi-regiao-e-idiomas.md)
- [ADR-010 — CardVariant separado de Card](./010-cardvariant-separado.md)
