---
title: Adicionar carta avulsa (cadastro guiado)
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, ux, cadastro-guiado, diferencial]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/minha-colecao.md, wiki/features/busca-global.md, wiki/concepts/multi-regiao-e-idiomas.md]
---

# Adicionar carta avulsa (cadastro guiado)

Fluxo dedicado pra cadastrar **uma carta avulsa** na coleção — vinda de compra, presente, troca, lance solto. Disparado pelo botão **"+ Adicionar carta"** em [Minha Coleção](./minha-colecao.md).

**Inovação vs concorrentes:** grid de **candidatos pré-renderizados com imagem** elimina ambiguidade. Em apps com nome comum ("Pikachu", "Charizard"), uma lista de texto é dolorosa; um grid visual é instantâneo.

## Fluxo

```
Aba Minha Coleção
       │
       ▼
Botão "+ Adicionar carta" (FAB no mobile, header no desktop)
       │
       ▼
┌──────────────────────────────────────────────────┐
│ Modal/sheet — Cadastro guiado                    │
│                                                  │
│  Nome da carta *                                 │
│  [ Charizard ex                          ]       │
│  (autocomplete cross-idioma, debounce 200ms)     │
│                                                  │
│  Número (opcional, ajuda a desambiguar)          │
│  [ 125 ] / [ 197 ]   ou   [ 125/197 ]            │
│  (aceita "125", "125/197", "125/", "/197",       │
│   "SVI 125")                                     │
│                                                  │
│  Idioma (default = preferência do user)          │
│  [ PT-BR ▼ ]   [ Qualquer ]                     │
│                                                  │
│  Set (opcional, refina)                          │
│  [ todos ▼ ]                                     │
│                                                  │
│           [ Buscar candidatos ▶ ]                │
└──────────────────────────────────────────────────┘
       │
       ▼ tRPC: card.searchByNameAndNumber
       │
┌──────────────────────────────────────────────────┐
│ Grid de candidatos (PRÉ-RENDERIZADOS COM IMAGEM) │
│                                                  │
│  Encontrei 3 cartas:                             │
│                                                  │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐     │
│  │ [imagem] │   │ [imagem] │   │ [imagem] │     │
│  │          │   │          │   │          │     │
│  └──────────┘   └──────────┘   └──────────┘     │
│  Charizard ex   Charizard ex   Charizard ex     │
│  Obs Flames     Chamas Obs     黒炎の支配者       │
│  #125 EN        #125 PT        #95 JA           │
│  SIR            SIR            SIR              │
│                                                  │
│  [Não encontrou? Refinar busca]                  │
└──────────────────────────────────────────────────┘
       │
       ▼ usuário toca na correta
       │
┌──────────────────────────────────────────────────┐
│ Confirmação rápida                               │
│                                                  │
│  Charizard ex • Obsidian Flames #125 (EN) SIR    │
│                                                  │
│  Variante:                                       │
│  ( ) Normal                                      │
│  ( ) Reverse Holo                                │
│  (•) Special Illustration                        │
│                                                  │
│  Quantidade: [ 1 ▼ ]                             │
│  Condição:   [ NM ▼ ]                            │
│                                                  │
│       [ Cancelar ]  [ Adicionar à coleção ]      │
└──────────────────────────────────────────────────┘
       │
       ▼
Toast "Adicionada! Total no set: 143/197" → grid atualiza
```

## Decisões de UX

- **Modal/sheet sobre a aba Coleção** (sem mudar rota) → mantém contexto
- **Nome + número** é o combo que cravar resultado pra cartas com nome muito comum
- **Aceita formatos flexíveis de número:**
  - `125` (só número da carta)
  - `125/197` (com total — útil em sets antigos)
  - `125/` ou `/197` (parcial)
  - `SVI 125` (set code + número — formato técnico)
- **Grid visual de candidatos** — usuário identifica em milissegundos
- **Ordenação dos candidatos:** idioma do user primeiro, depois set mais recente, depois raridade desc

## Implementação técnica

### Endpoint tRPC

```ts
card.searchByNameAndNumber({
  name: string;                  // fuzzy match cross-idioma
  number?: string;               // "125" | "125/197" | "/197" | "SVI 125"
  setCode?: string;
  preferredLanguage?: Language;  // ordena, não filtra
}): Promise<CardSearchResult[]>  // max 20, com image_small
```

### Parser do número (`packages/types/parseCardNumber.ts`)

| Input | Interpretação |
|---|---|
| `125` | `number ILIKE '125%' OR number ILIKE '125/%'` |
| `125/197` | `number = '125/197' OR number = '125'` |
| `/197` | `number ILIKE '%/197'` |
| `SVI 125` | extrai `setCode='svi'` + `number='125'` |

### Query

```sql
SELECT
  c.id, c.name, c.number, c.image_small, c.rarity, c.artist,
  s.code AS set_code, s.name AS set_name, s.language, s.release_date,
  array_agg(json_build_object('id', v.id, 'treatment', v.treatment)) AS variants
FROM card c
JOIN set s ON s.id = c.set_id
LEFT JOIN card_variant v ON v.card_id = c.id
WHERE
  c.name_normalized % $1
  AND ($2::text IS NULL OR <number predicate from parser>)
  AND ($3::text IS NULL OR s.code = $3)
GROUP BY c.id, s.id
ORDER BY
  similarity(c.name_normalized, $1) DESC,
  (s.language = $4)::int DESC,
  s.release_date DESC,
  c.rarity_order DESC
LIMIT 20;
```

### Cliente

- Sheet/modal renderizado sobre a aba Coleção (sem mudar rota → mantém contexto)
- Inputs com debounce 200ms; chamada `useQuery` reativa
- Grid responsivo: 2 colunas mobile, 4 desktop; imagem `image_small` lazy-loaded
- Tap no card → step de confirmação → `userCard.add` → invalida queries da coleção e do set

## Edge cases

- **0 resultados** → dicas ("tente sem o número" / "verifique acentos") + botão "Reportar carta faltante" (vira tíquete admin Fase 2)
- **>20 resultados** → "Mostrando os 20 mais prováveis. Refine o set." + dropdown de sets
- **Carta tem só 1 variante** → pula step de variante (vai direto pra quantidade/condição)
- **Usuário já tem essa cópia** → incrementa `quantity` em vez de criar nova linha

## Esforço

2 pts (parte da Fase 1)
