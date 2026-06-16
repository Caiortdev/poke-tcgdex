---
title: Preços multi-mercado
type: concept
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [conceito, dominio, precos, mercados, scraping]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/database/modelo-de-dados.md, wiki/concepts/multi-regiao-e-idiomas.md, wiki/features/backlog-pos-mvp.md]
---

# Preços multi-mercado

Cada `CardVariant` pode ter preço em **vários mercados** (TCGplayer pra US, Cardmarket pra EU, Liga Pokémon pra BR, Cardrush/Yuyutei pra JP). Esta página descreve as fontes, estratégia de captura e exibição.

## Fontes por região

| Região | Fonte primária | Fonte fallback | API oficial? | Quando entra |
|---|---|---|---|---|
| US / Global EN | TCGplayer (via pokemontcg.io) | — | Sim (gratuita, ~20k req/dia com chave) | **Fase 1** |
| Europa | Cardmarket (via pokemontcg.io) | — | Sim (gratuita) | **Fase 1** |
| Brasil | Liga Pokémon | Card Universe | **Não** (scraping) | **Fase 2** |
| Japão | Cardrush | Yuyutei | **Não** (scraping) | Fase futura |
| Coreia / China | — | — | Sem fonte confiável | — |

## Modelagem

Tabela append-only `PriceSnapshot`:

```
PriceSnapshot
- card_variant_id (FK)
- source (enum)
- currency (enum)
- market, low, mid, high (numeric)
- captured_at
- raw_payload (json — auditoria)
```

**Preço "atual"** = `MAX(captured_at)` por `(card_variant_id, source)`. Quando virar gargalo, criar view materializada `current_prices`.

Detalhes em [modelo-de-dados.md — PriceSnapshot](../database/modelo-de-dados.md#4-pricesnapshot--append-only).

## Captura

### Fase 1 — pokemontcg.io (só preços; catálogo vem do TCGdex)

> Catálogo (Sets + Cards) é puxado do **TCGdex** ([ADR-012](../decisions/012-tcgdex-pokemontcg-hibrido.md)). O `pokemontcg.io` entra **só pra preços** USD/EUR.

Job BullMQ diário (~6am UTC):
- `GET /v2/cards?q=tcgplayer.updatedAt:[<ontem> TO *]` — preços TCGplayer (USD)
- `GET /v2/cards?q=cardmarket.updatedAt:[<ontem> TO *]` — preços Cardmarket (EUR)
- Matching com `CardVariant` por `Set.externalIds.pokemontcg_io` + `Card.number`
- Upsert em `PriceSnapshot` (1 linha por variante por fonte por dia)

### Fase 2 — Scraping BR

Jobs BullMQ diários com Playwright headless:
- Liga Pokémon: navega categorias, extrai cartas + preços
- Card Universe (fallback): mesma estrutura
- Pipeline: scrape → normalizar variante → casar com `CardVariant` → snapshot
- Matching: heurística (número + set + treatment + idioma); fallback admin tool pra revisar não-casados
- Monitoring: alerta se rendimento cair drasticamente (sinal de mudança de HTML)

### Câmbio diário (Fase 2)

Job BullMQ pega USD/EUR/JPY → BRL via **API Banco Central**, cacheia. Permite mostrar preços convertidos quando não há fonte BR.

## Exibição

`User.preferred_currency` (BRL default) + `User.preferred_price_source` (`liga_pokemon` default, fallback `tcgplayer`).

Regra de exibição na carta:
1. Tem snapshot recente da `preferred_price_source` na `preferred_currency`? → mostra direto
2. Tem snapshot recente de outra fonte em outra moeda? → converte via câmbio diário, marca "convertido"
3. Sem snapshot recente? → mostra "—" ou "preço não disponível"

Detalhe da carta mostra **todas as fontes disponíveis** lado a lado pra transparência.

## Histórico

Como `PriceSnapshot` é append-only, gráfico de histórico vem de graça (90 dias = 90 linhas por (variant, source)).

UI: gráfico simples no detalhe da carta (Fase 2). Hover mostra valor exato + data.

## Riscos identificados

- **Scraping quebrar:** monitoring + alerta + fallback (Card Universe) + admin tool
- **Diferenças de raridade entre lojas:** ex: Liga Pokémon não distingue "holo" de "reverse holo" em alguns casos. Solução: heurística + revisão manual
- **Preços muito antigos:** marcar como "desatualizado" se snapshot > 7 dias
- **LGPD/scraping:** documentar política de uso; respeitar `robots.txt`; não fazer load excessivo
