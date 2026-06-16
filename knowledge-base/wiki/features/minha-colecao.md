---
title: Minha Coleção
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, colecao, gamificacao]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/modo-booster.md, wiki/features/adicionar-carta-avulsa.md, wiki/features/roadmap.md]
---

# Minha Coleção

Visualização principal da coleção do usuário. **3 modos**, alternáveis. Modo "Por Coleção" é o default porque é o que **gamifica** (completar set é viciante).

## Modos de visualização

### Por Coleção (default) — gamifica completar set

```
3 modos: [Por Coleção] [Por Tipo] [Lista]

┌─────────────────────────────────────────────┐
│ Obsidian Flames (EN)        ▓▓▓▓░ 142/197   │
│ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐         │
│ │✓ │ │✓ │ │  │ │✓ │ │  │ │✓ │ │✓ │ ...     │
│ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘         │
│ Cartas que falta: 55 • Valor: R$ 234        │
├─────────────────────────────────────────────┤
│ Chamas Obsidiana (PT)       ▓▓░░░ 38/197    │
│ ...                                          │
└─────────────────────────────────────────────┘
```

- Cartas faltantes aparecem como **placeholder cinza + "?"**
- Cartas que o user tem mostram a imagem real
- Barra de progresso clara
- Filtros: meus sets, completos, em progresso, vazios

### Por Tipo
Agrupa por `Card.types` (Fire, Dragon, Trainer, Energy...). Útil pra players de competitivo.

### Lista (power users)
Tabela com sort/filter avançado:
- Nome, Set, Raridade, Variante, Idioma, Qty, Condição, Valor estimado, Data de aquisição
- Export CSV
- Filtros combinados

## Header da aba

Sempre presente: dois botões grandes pra ações principais:

- **📦 Modo Booster** — atalho pra cadastrar batch
- **+ Adicionar carta** — abre cadastro guiado (ver [adicionar-carta-avulsa.md](./adicionar-carta-avulsa.md))

## Implementação técnica

- **Rotas:** `(app)/colecao` (default), `(app)/colecao?modo=tipo`, `(app)/colecao?modo=lista`
- **Estado URL:** modo persistido em query string + localStorage como preferência
- **tRPC procedures:**
  - `userCard.bySet({ setId })` → progresso + cartas no set
  - `userCard.byType({ typeFilter? })` → agrupado por tipo
  - `userCard.list({ page, sort, filters })` → modo lista
- **Performance:** virtualização (TanStack Virtual) no modo Lista quando >500 itens

## Detalhe de uma carta na coleção

Clique numa carta → abre painel/sheet com:
- Variantes que tem (qty por variante)
- Condição (editável inline)
- Idioma (se difere do default da variante)
- Adquirida em / preço de aquisição
- Para troca (toggle — Fase 4)
- Notas
- Botão "Ver carta" (vai pro detalhe público)

## Edge cases

- **Set sem nenhuma carta cadastrada:** ainda aparece em "Por Coleção" se está nos "meus sets trackeados", com 0/N
- **Carta cadastrada em set não-trackeado:** seção "Avulsas" no fim da lista
- **Cartas faltantes em set parcialmente cadastrado:** clique no placeholder → cadastro guiado pré-preenchido

## Esforço

- Por Coleção: 3 pts
- Lista + filtros: 1.5 pts
- Total: **4.5 pts** (parte da Fase 1)
