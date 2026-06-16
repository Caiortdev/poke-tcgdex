---
title: Coleções (navegação por set)
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, navegacao, discoverability, public]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/decisions/011-colecoes-navegacao-de-primeira-classe.md, wiki/features/minha-colecao.md, wiki/features/modo-booster.md, wiki/database/modelo-de-dados.md]
---

# Coleções (navegação por set)

Aba de primeira classe na navegação principal. **Navega todas as expansões oficiais do Pokémon TCG**, não só as que o usuário possui. Discoverability + planejamento.

> **Terminologia:** no jargão BR de TCG, "coleção" = "set/expansão". Esta feature usa "Coleção" na UI; o modelo de dados mantém o nome `Set` ([ADR-011](../decisions/011-colecoes-navegacao-de-primeira-classe.md)).

## Diferença pra "Minha Coleção"

| | **Coleções** (esta) | **Minha Coleção** |
|---|---|---|
| O que mostra | Todas as coleções oficiais (~200+) | Cartas que eu possuo |
| Público-alvo | Quem quer explorar | Quem quer gerir o próprio |
| Cartas que não tenho | Visíveis | Placeholder cinza no modo "Por Coleção" |
| Rota | `/(app)/colecoes` + `/(public)/colecoes/[code]` | `/(app)/minha-colecao` |

## Layout

### Aba "Coleções" — lista

```
┌─────────────────────────────────────────────────────┐
│  Coleções                       [+ Modo Booster]   │
│                                                     │
│  Filtros:  [Idioma ▼] [Região ▼] [Ano ▼] [Status ▼]│
│            Status: ⬜ Em progresso ⬜ Completas      │
│                                                     │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐    │
│  │ [logo] │  │ [logo] │  │ [logo] │  │ [logo] │    │
│  │ Surging│  │ Stellar│  │Paradox │  │Obsidian│    │
│  │ Sparks │  │ Crown  │  │ Rift   │  │ Flames │    │
│  │  EN    │  │   EN   │  │   EN   │  │  EN    │    │
│  │ 191c   │  │ 175c   │  │ 182c   │  │ 197c   │    │
│  │ ▓▓░░ 47│  │ ▓░░░ 12│  │  0/182 │  │▓▓▓▓142 │    │
│  └────────┘  └────────┘  └────────┘  └────────┘    │
│  ... (paginação por scroll)                         │
└─────────────────────────────────────────────────────┘
```

Card visual com símbolo/logo, nome, idioma, total de cartas, e barra de progresso (X/Y se já cadastrou alguma).

### Página da coleção

```
┌─────────────────────────────────────────────────────┐
│  [logo grande]  Obsidian Flames                     │
│                 EN • US • 2023-08-11 • 197 cartas   │
│                                                     │
│  Seu progresso: ▓▓▓▓░ 142/197 (72%) • R$ 234        │
│  [ + Modo Booster desta coleção ]                   │
│                                                     │
│  Filtros: [Raridade ▼] [Tipo ▼] [Tenho ⬜ Falta ⬜] │
│                                                     │
│  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐         │
│  │✓ │ │✓ │ │  │ │✓ │ │  │ │✓ │ │✓ │ │  │ ...     │
│  └──┘ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘         │
│                                                     │
│  Cartas que ainda faltam: 55                        │
│  [ Ver lista das que faltam ]                       │
│                                                     │
│  Outras versões desta coleção:                      │
│  • Chamas Obsidiana (PT) — 197 cartas               │
└─────────────────────────────────────────────────────┘
```

- ✓ = possui (mostra imagem real)
- placeholder cinza = não possui (clica → cadastro guiado pré-preenchido)
- Cartas faltantes destacáveis via filtro
- "Outras versões" usa `parent_set_id` pra mostrar mesma coleção em outros idiomas

## Decisões de UX

- **Aba top-level** (não escondida dentro de Minha Coleção) — comunica que é navegação de descoberta, não gestão
- **Card visual da coleção** com símbolo/logo (não só nome) — TCG é visual
- **Atalho contextual "Modo Booster desta coleção"** — fluxo natural quando o user acabou de abrir booster e quer cadastrar
- **Filtros simples no MVP** — idioma, região, ano, "em progresso". Avançados (raridade, tipo) ficam pra Fase 2
- **Placeholder clicável** vira atalho de cadastro — UX otimizada pra completar coleção

## Rotas e visibilidade

| Rota | Auth | Função |
|---|---|---|
| `/(app)/colecoes` | Sim | Lista com progresso pessoal sobreposto |
| `/(public)/colecoes/[code]` | Não | Página pública da coleção (sem progresso pessoal) |

Páginas públicas são **indexáveis pelo Google** — "Surging Sparks lista completa" vira tráfego orgânico.

## SEO

- Title: "Coleção {Set.name} ({Set.language}) — {totalCards} cartas | poke-tcg"
- Description: "Veja todas as {totalCards} cartas da coleção {Set.name}, com imagem, raridade e preços em USD, EUR e BRL."
- OG image: símbolo/logo da coleção + 4-6 cartas destacadas
- JSON-LD `CollectionPage` schema

## Implementação técnica

- **tRPC procedures:**
  - `set.list({ language?, region?, year?, status?, page })` — paginated
  - `set.get({ code })` → infos + cards (com flag `owned` por user se autenticado)
- **RSC server component** pra lista e detalhe (SEO)
- **Virtualização obrigatória** no grid da coleção (TanStack Virtual) — sets têm 100-200 cartas
- **Cache:** `revalidate: 3600` (1h) pra lista; `revalidate: 600` (10min) na página da coleção
- **Server action** "buscar minhas cartas neste set" injetada via Suspense (quando logado)

## Edge cases

- **Set sem imagens carregadas:** placeholder com símbolo + nome
- **Coleção JP recém-lançada sem equivalente PT:** seção "outras versões" mostra "exclusiva da região JP"
- **Set parent vs versões regionais:** lista por padrão a versão no idioma do user, com expansor "ver em outros idiomas"
- **User não autenticado:** progresso some, mas tudo o mais funciona (página pública)

## Esforço

**2 pts** (parte da Fase 1)
