---
title: ADR-012 — Catálogo via TCGdex; preços via pokemontcg.io (híbrido)
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-012: Catálogo via TCGdex; preços via pokemontcg.io (híbrido)

## Contexto

O plano original usava **pokemontcg.io** como fonte única do catálogo. Em meados de 2026 o projeto foi absorvido pelo **Scrydex** (versão comercial paga) — `pokemontcg.io` continua gratuito, mas é EN-centric: cartas PT-BR não são tratadas como entidades de primeira classe, e idiomas asiáticos têm cobertura limitada.

Nosso diferencial é justamente **multi-região com PT-BR nativo** ([ADR-002](./002-diferencial-ptbr-modo-booster.md)). Precisamos de catálogo multilingual de verdade.

## Decisão

**Estratégia híbrida:**

- **Catálogo** (Sets + Cards + variantes + imagens) via **TCGdex** (open source, 14 idiomas, sem chave/rate limit pesado)
- **Preços EN (TCGplayer USD) e EU (Cardmarket EUR)** via **pokemontcg.io** (gratuito, ainda no ar)
- **Preços BR** via scraping Liga Pokémon + Card Universe (**Fase 2** — sem mudança)
- **Preços JP** via scraping Cardrush/Yuyutei (**Fase futura** — sem mudança)

Internamente: o sync popula `Card` e `CardVariant` por TCGdex, depois um segundo passo casa cartas EN com `pokemontcg.io` (por `set.code` + `number`) pra puxar preços e gravar `PriceSnapshot`.

## Alternativas consideradas

- **Só pokemontcg.io:** simples, mas PT-BR vira tradução manual / sets não-existentes. Quebra o diferencial.
- **Só TCGdex:** simplifica catálogo, mas perde preços USD/EUR no MVP — preço só entra na Fase 2 (scraping BR). Atrasa demais a percepção de valor.
- **Scrydex:** comercial, paga por requisição. Não-iniciante.
- **PokéWallet:** alternativa free com 10k req/mês, mas comunidade pequena e menor estabilidade.
- **JustTCG / PriceCharting:** só preços, sem catálogo. Considerável pra Fase 2+ se quiser mais fontes.

## Consequências

- ✅ Cartas PT-BR **nativas** (path `/v2/pt/cards/...` no TCGdex) — sem hack de `parent_set_id` traduzido
- ✅ JP nativo já no MVP — vira diferencial sem esperar fase futura
- ✅ Catálogo sem rate-limit relevante (TCGdex é generoso)
- ✅ Mantemos TCGplayer como fonte canônica de preço EN via pokemontcg.io
- ✅ Sem dependência do Scrydex pago
- ⚠️ **Dois syncs separados** no worker — mais código, mais surface pra falhar
- ⚠️ **Matching entre as duas APIs** (TCGdex ↔ pokemontcg.io) é por `set.code` + `number` (heurística); divergências precisam ser tratadas com log + admin tool eventual
- ⚠️ TCGdex não dá pra alguns sets antigos com numeração diferente — fallback pra pokemontcg.io em último caso
- 🔗 `external_ids` no `Set` e `Card` precisa armazenar **os dois IDs** (`tcgdex` + `pokemontcg_io`) — já previsto no schema

## Identificadores externos no schema

O campo `Set.externalIds` (JSON) passa a guardar ambos os IDs sempre que houver correspondência:

```json
{
  "tcgdex": "swsh3",
  "pokemontcg_io": "swsh3"
}
```

Quando um set TCGdex não tem equivalente pokemontcg.io (ex: set asiático exclusivo), apenas o ID do TCGdex é armazenado e preços ficam vazios até Fase 2/futura.

## Implementação no MVP

### Fase 0 (sync inicial)

Job BullMQ one-off:
1. Pega últimos 5 sets do TCGdex em EN (`/v2/en/sets`)
2. Popula `Set`, `Card`, `CardVariant`, baixa imagens pra MinIO
3. Mesmo set em PT-BR (`/v2/pt/sets/{id}`) se existir → cria Set separado com `parent_set_id`
4. Pra cada Card EN, busca preço em `pokemontcg.io` (`/v2/cards/{setCode}-{number}`) → grava `PriceSnapshot`

### Fase 1 (sync diário)

- Repeat job 3am UTC: sync incremental (sets atualizados ou novos) em EN + PT + JA (idiomas mais relevantes inicialmente)
- Repeat job 6am UTC: atualiza preços via pokemontcg.io (`tcgplayer.updatedAt:[<ontem> TO *]`)
- Idiomas adicionais (ES, FR, DE, IT) habilitáveis via flag por usuário ou expansão futura

## Endpoints relevantes

### TCGdex
- `GET https://api.tcgdex.net/v2/{lang}/sets` — lista sets do idioma
- `GET https://api.tcgdex.net/v2/{lang}/sets/{setId}` — detalhe + cards
- `GET https://api.tcgdex.net/v2/{lang}/cards/{cardId}` — uma carta
- GraphQL também disponível em `https://api.tcgdex.net/v2/graphql`
- SDK TypeScript oficial: [@tcgdex/sdk](https://github.com/tcgdex/javascript-sdk)

### pokemontcg.io (preços)
- `GET https://api.pokemontcg.io/v2/cards?q=set.id:{setCode}` — preços por set
- `GET https://api.pokemontcg.io/v2/cards/{setCode}-{number}` — preço de carta
- Header: `X-Api-Key` opcional (20k req/dia com chave, 1k sem)

## Referências

- TCGdex docs: [tcgdex.dev](https://tcgdex.dev/)
- pokemontcg.io docs: [docs.pokemontcg.io](https://docs.pokemontcg.io/)
- [wiki/concepts/precos-multi-mercado.md](../concepts/precos-multi-mercado.md)
- [wiki/concepts/multi-regiao-e-idiomas.md](../concepts/multi-regiao-e-idiomas.md)
- [wiki/core/arquitetura.md](../core/arquitetura.md)
