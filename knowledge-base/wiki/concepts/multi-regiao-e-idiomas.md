---
title: Multi-região e idiomas
type: concept
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [conceito, dominio, multi-regiao, idioma]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/database/modelo-de-dados.md, wiki/decisions/009-set-regional-separado.md, wiki/concepts/precos-multi-mercado.md]
---

# Multi-região e idiomas

Um dos pilares do diferencial do produto ([ADR-002](../decisions/002-diferencial-ptbr-modo-booster.md)). Esta página explica como modelamos cartas de regiões/idiomas diferentes e por quê.

## A realidade do TCG

Pokémon TCG é lançado em **9 idiomas** principais: EN, PT, JA, ES, FR, DE, IT, KO, ZH (e mais alguns como ID/TH). Cada idioma tem seu próprio cronograma de lançamento, numeração de set, e às vezes cartas exclusivas.

**Fonte de catálogo:** usamos o [TCGdex](https://tcgdex.dev/) (open source, 14 idiomas nativos) — ver [ADR-012](../decisions/012-tcgdex-pokemontcg-hibrido.md). A API expõe a mesma carta em N idiomas via path (`/v2/{lang}/cards/{id}`), o que casa naturalmente com o modelo "Set por idioma".

Exemplo:
- **Obsidian Flames** (EN) → set release 2023-08-11, 197 cartas, vendido nos EUA
- **Chamas Obsidiana** (PT) → release em 2023-09 (algumas semanas depois), 197 cartas (mesma numeração que EN), vendido no Brasil
- **黒炎の支配者** (JA) → set anterior, com numeração e cartas levemente diferentes

## Como modelamos

### Set = um lançamento regional

Cada lançamento regional é um `Set` separado, com `language` + `region` próprios.

```
Set { code: "obf",  language: "EN", region: "US",   parent_set_id: NULL }
Set { code: "obf-pt", language: "PT", region: "BR", parent_set_id: <obf-id> }
Set { code: "sv3",  language: "JA", region: "JP",   parent_set_id: <obf-id> }
```

Detalhes em [ADR-009](../decisions/009-set-regional-separado.md).

### Card = uma carta dentro de UM Set

Charizard ex #125 no Set "Obsidian Flames" (EN) e Charizard ex #125 no Set "Chamas Obsidiana" (PT) são **Cards diferentes** (linhas distintas em `Card`).

### Cross-idioma via `parent_set_id` + `pokedex_number`

Pra "essa carta em todos os idiomas":

```sql
SELECT c2.*
FROM card c1
JOIN set s1 ON s1.id = c1.set_id
JOIN set s2 ON COALESCE(s2.parent_set_id, s2.id) = COALESCE(s1.parent_set_id, s1.id)
JOIN card c2 ON c2.set_id = s2.id AND c2.number = c1.number
WHERE c1.id = $1;
```

## UX

- **Busca padrão:** filtra pelo `preferred_language` do user; toggle "ver em todos os idiomas"
- **Detalhe da carta:** mostra abas/seletor pros outros idiomas se existirem ("Ver em PT", "Ver em JA")
- **Coleção:** modo "Por Set" agrupa por set (EN e PT são linhas separadas, esperado)
- **Apresentação:** "Charizard ex • Obsidian Flames #125 (EN)" pra não confundir

## Preços por região

Cada `CardVariant` tem `PriceSnapshot` por fonte de preço (TCGplayer pra EN, Cardmarket pra EU, Liga Pokémon pra BR via scraping, Cardrush/Yuyutei pra JP). Detalhes em [precos-multi-mercado.md](./precos-multi-mercado.md).

## Edge cases conhecidos

- **Cartas exclusivas de região:** existem; nosso modelo lida porque a carta simplesmente não tem equivalente em outro Set
- **Set PT com numeração diferente do EN:** raro em sets modernos; quando acontece, o `parent_set_id` resolve a ligação semântica mesmo sem match por número
- **Sets que mesclam vários sets gringos** (caso de alguns lançamentos asiáticos): tratados como Sets próprios sem `parent_set_id`
