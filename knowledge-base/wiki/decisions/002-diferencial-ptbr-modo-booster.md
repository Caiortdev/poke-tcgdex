---
title: ADR-002 — Diferencial PT-BR + modo booster + multi-região
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-002: Diferencial PT-BR + modo booster + multi-região

## Contexto

Existem várias pokédex de TCG no mercado: Collectr, Dragon Shield Card Manager, TCG Collector, Pokellector, TCGplayer Collection Tracker. Lançar "mais um" sem diferencial é caminho difícil. Precisamos de uma bandeira clara que torne defensável o produto.

Candidatos de diferencial avaliados:

| Pilar | Esforço | Defensibilidade | Risco |
|---|---|---|---|
| A — PT-BR de verdade + mercado BR | Médio | **Alta** (mercado mal servido por gringos) | Mercado menor |
| B — Modo booster rápido | Baixo-médio | Baixa (copiável) | Sozinho não vende |
| C — Cadastro por foto/IA | Alto | Média | Atrasa MVP em meses |
| D — Trade matching local | Alto | Altíssima (rede) | Galinha-ovo: sem massa, não funciona |

## Decisão

**A + B combinados:** "Pokédex TCG brasileira com o cadastro mais rápido do mercado." Multi-região adicionado depois como requisito do usuário: cartas EN, JP, PT, ES etc. com preço no mercado de origem.

**C** vai pra Fase 3 (depois de produto estabilizado).
**D** vai pra Fase 4 (com gate de >2k usuários ativos).

## Alternativas consideradas

- **A sozinho:** posicionamento forte, mas a experiência pode ser igual aos concorrentes — ganha por idioma, não por produto.
- **B sozinho:** é feature, não bandeira. Concorrente copia em uma sprint.
- **A + C juntos:** atrasa MVP em meses por causa do C; lançamento muito tarde.
- **A + D juntos:** D depende de massa, que ainda não existe — começa quebrado.

## Consequências

- ✅ MVP defensável e enxuto
- ✅ Lançamento beta possível com Fase 1 sozinha
- ✅ Multi-região cobre colecionador BR que tem cartas JP/EN
- ✅ "C" como roadmap visível é diferencial de marketing
- ⚠️ Abre mão de virar plataforma global desde o dia 1
- ⚠️ Multi-região complica modelo de dados ([ADR-009](./009-set-regional-separado.md), [ADR-010](./010-cardvariant-separado.md))
- ⚠️ Preço BR via scraping é frágil ([Fase 2 roadmap](../features/roadmap.md))

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seções 3-6
- [wiki/core/visao-e-diferencial.md](../core/visao-e-diferencial.md)
- [wiki/features/modo-booster.md](../features/modo-booster.md)
- [wiki/concepts/multi-regiao-e-idiomas.md](../concepts/multi-regiao-e-idiomas.md)
