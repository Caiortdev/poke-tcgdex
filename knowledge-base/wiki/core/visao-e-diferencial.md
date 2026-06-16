---
title: Visão e diferencial
type: core
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [visao, posicionamento, produto]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/overview.md, wiki/features/roadmap.md, wiki/decisions/001-foco-saas-publico-br.md, wiki/decisions/002-diferencial-ptbr-modo-booster.md]
---

# Visão e diferencial

## Pitch

> "Pokédex TCG global com foco no colecionador brasileiro: cadastra qualquer carta de qualquer região, com preço no mercado correto, e o cadastro mais rápido do mercado."

## Público

**Colecionadores brasileiros de TCG Pokémon**, do casual ao entusiasta, com abertura pra qualquer colecionador global de língua portuguesa.

Não é pra: hardcore competitivos focados em deck building (já bem servidos por Limitless/Pokémon Card Database).

## Problema

As pokédex existentes (Collectr, TCG Collector, Dragon Shield, Pokellector, TCGplayer Collection Tracker) têm três problemas pro colecionador BR:

1. **Em inglês**, com UX gringa
2. **Preços em USD/EUR** — colecionador BR não tem referência real
3. **Cadastro tedioso** — leva 5-10 min pra cadastrar 1 booster aberto

## Diferencial — 3 pilares

### A. PT-BR nativo

UI, conteúdo, preços e suporte pensados pro Brasil. Não é "tradução automática" — é produto BR.

### B. Modo Booster ⭐ — UX-killer

Abrir um booster e cadastrar as 11 cartas em **<60 segundos**. Detalhes em [features/modo-booster.md](../features/modo-booster.md).

### C. Multi-região com preço correto

Carta EN, JP, PT, ES, FR, DE, IT, KO, ZH — cada uma com preço no mercado de origem (TCGplayer pra EN, Cardmarket pra EU, Liga Pokémon pra BR via scraping em Fase 2, Cardrush/Yuyutei pra JP em fase futura).

Detalhes em [concepts/multi-regiao-e-idiomas.md](../concepts/multi-regiao-e-idiomas.md) e [concepts/precos-multi-mercado.md](../concepts/precos-multi-mercado.md).

### Roadmap futuro: foto/IA (Fase 3)

"Tira foto da carta → ela é cadastrada" via OCR híbrido (Tesseract on-device + Claude Vision premium como upsell). Detalhes em [features/backlog-pos-mvp.md](../features/backlog-pos-mvp.md).

## Trade-offs aceitos

- ❌ Não tenta ser plataforma global hardcore desde o dia 1
- ❌ Marketplace e IA não são diferenciais iniciais
- ✅ MVP defensável e enxuto, com diferencial claro

## Goals mensuráveis

| Marco | Critério |
|---|---|
| **Beta (Fase 1)** | Cadastrar 11 cartas de booster em <1 min, com valor estimado em USD/BRL convertido |
| **Lançamento oficial (Fase 2)** | Preço em R$ vindo de Liga Pokémon atualizado diariamente; >50 usuários beta ativos satisfeitos |
| **Diferencial mágico (Fase 3)** | 50 cartas em 5 min via câmera, 90%+ precisão |
| **Sustentabilidade (Fase 4+)** | Efeito de rede via trade matching local; premium pagando custos fixos |

## Concorrência

| Concorrente | Onde ganha | Onde perde |
|---|---|---|
| Collectr | Reconhecimento de foto pago | Inglês, sem foco BR |
| TCG Collector | Catálogo completo | Inglês, lento de cadastrar |
| Dragon Shield | Marca forte | App pesado, sem BR |
| Pokellector | Existe há anos | UX velha |
| TCGplayer Tracker | Preço integrado (USD) | Só EN; trava em fora-EUA |
