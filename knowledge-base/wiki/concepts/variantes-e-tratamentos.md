---
title: Variantes e tratamentos de cartas
type: concept
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [conceito, dominio, variantes, treatments]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/database/modelo-de-dados.md, wiki/decisions/010-cardvariant-separado.md]
---

# Variantes e tratamentos de cartas

A entidade `CardVariant` ([modelo-de-dados.md](../database/modelo-de-dados.md#3-cardvariant----chave-do-modelo)) representa um tratamento físico específico de uma `Card`. Esta página define a taxonomia que usamos.

## Por que importa

O mesmo Charizard ex #125 pode existir em:
- Versão **normal** (arte padrão, sem holo)
- Versão **reverse holo** (mesma arte, fundo holográfico)
- Versão **holo** (arte holográfica)
- Versão **special illustration rare** (arte alternativa, full bleed)
- ... etc.

Cada uma tem **preço próprio**, **raridade percebida diferente**, e pode ser entrada distinta na coleção do usuário.

## Taxonomia (enum `treatment`)

| Treatment | Descrição | Exemplo |
|---|---|---|
| `normal` | Versão base, sem efeito holográfico | Common, Uncommon, Rare comum |
| `reverse_holo` | Mesma arte, fundo da carta holográfico | Toda carta common/uncommon de packs modernos tem essa versão |
| `holo` | Arte com efeito holográfico | "Holo Rare", "Double Rare" (ex) |
| `full_art` | Arte ocupa a carta inteira, sem moldura padrão | EX, V, VMAX, V-UNION |
| `alt_art` | Arte alternativa, geralmente full art | "Alternative Art" rares |
| `special_illustration` | Arte ilustração especial, full art com personagem em cena | "Special Illustration Rare" — sets modernos |
| `gold` | Borda/superfície dourada metálica | "Hyper Rare" |
| `jumbo` | Carta tamanho grande (promo/ETB) | Cards de blisters especiais |
| `stamped` | Carta carimbada (promo, event) | Pre-release, prize cards |

## Atributos adicionais

- `is_first_edition` (bool): só relevante em sets antigos (Base Set, Jungle, Fossil). Em sets modernos sempre `false`.
- `finish` (enum opcional): `matte`, `glossy`, `textured`. Pra distinguir mesmo treatment com acabamento diferente (raro).
- `image_url_override` (string opcional): quando o tratamento muda a arte (ex: alt art tem imagem diferente da normal).

## Mapeamento do pokemontcg.io

A API do pokemontcg.io expõe `rarity` e `tcgplayer.prices` com chaves indicativas:

| pokemontcg.io key | Nosso treatment |
|---|---|
| `normal` | `normal` |
| `reverseHolofoil` | `reverse_holo` |
| `holofoil` | `holo` |
| `1stEditionNormal` | `normal` + `is_first_edition=true` |
| `1stEditionHolofoil` | `holo` + `is_first_edition=true` |
| Raridade `Special Illustration Rare` sem chave específica de preço | `special_illustration` |
| Raridade `Hyper Rare` | `gold` |

O sync (job BullMQ) faz esse mapeamento ao popular `CardVariant`.

## Unicidade

```sql
UNIQUE (card_id, treatment, is_first_edition)
```

Mesmo `card_id` + `treatment` + `is_first_edition` → mesma variante.

## Como UX expõe

- **Detalhe da carta:** seletor de variante (chips: ⚪ Normal • ◐ Reverse Holo • ✨ Holo • 🎨 Alt Art ...) com preço por variante
- **Modo Booster:** tap simples = `normal`; toque longo abre menu pra escolher variante
- **Wishlist:** padrão é a variante atual; flag `accepts_any_variant` permite "qualquer variante serve"
- **Coleção (Por Set):** mostra contagem total por carta; clique abre breakdown por variante
