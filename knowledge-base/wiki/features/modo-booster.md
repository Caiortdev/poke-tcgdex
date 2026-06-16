---
title: Modo Booster ⭐
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, diferencial, ux-killer, mobile-first]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/decisions/002-diferencial-ptbr-modo-booster.md, wiki/features/roadmap.md, wiki/concepts/variantes-e-tratamentos.md]
---

# Modo Booster ⭐

**A feature-bandeira do MVP.** Cadastrar 11 cartas de um booster recém-aberto em **<60 segundos**. Esta é a feature que justifica o produto.

## Fluxo

```
[+] Abri um booster
    │
    ▼
1. Escolhe o set (lista visual com símbolo, pré-filtrada pelos "meus sets")
    │
    ▼
2. Escolhe o idioma do booster (default = preferência do usuário)
    │
    ▼
3. Tela GRID: todas as cartas do set como cards visuais
   ┌────────────────────────────────────────────┐
   │  [filtro: tipo▼] [rarity▼] [🔍 buscar]    │
   │  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐      │
   │  │  │ │  │ │  │ │  │ │  │ │  │ │  │ ...  │  ← rares maiores no topo
   │  └──┘ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘      │     (ordem reversa de raridade)
   │  ...                                       │
   └────────────────────────────────────────────┘

   • Tap simples na carta → +1 normal (badge "x1")
   • Toque longo → menu (variante, condição, +5)
   • Tap na variante → alterna normal/reverse holo
    │
    ▼
4. Botão flutuante "Confirmar 11 cartas" com contagem
    │
    ▼
5. Resumo: "Você adicionou 11 cartas (valor estimado: R$ 47,30)"
   → Volta pro dashboard, mostra novo progresso do set
```

## Decisões críticas

### Ordenação por raridade DESCENDENTE
Raras chamam atenção e são as primeiras coisas a procurar quando o booster sai. Modelo "ordem numérica" perde tempo procurando as raras.

### Tap simples = +1 normal
O caminho mais comum (~9 das 11 cartas são commons/uncommons normais). Custo cognitivo zero.

### Toggle "presumir reverse holo em 1 carta"
Todo booster moderno tem 1 reverse holo. Toggle no início do flow oferece "primeira common/uncommon que você tocar vira reverse" — opcional.

### Sem condição na entrada
Booster recém-aberto = NM por default. Condição é editável depois (em detalhe da carta ou no modo Lista).

### Feedback mobile-first
- Haptic vibration leve em cada tap
- Som curto opcional (toggle em Settings)
- Animação rápida do contador subir
- Mobile é onde booster abre (loja, casa de amigo, evento)

## Implementação técnica

- **Rota:** `/(app)/colecao/booster/<set-id>?lang=PT`
- **Estado client (Zustand):** `pulls: Map<CardVariantId, { qty, condition }>`
- **Otimistic UI:** taps registram instantaneamente; sync em batch quando confirmar
- **tRPC procedure:** `userCard.bulkAdd({ entries: { cardVariantId, qty, condition }[] })`
- **Performance:** virtualizar grid se set > 200 cartas (lista de Pokémon de set antigo)

## Edge cases

- **Set sem imagens carregadas:** placeholder cinza + nome
- **Reverse holo não existe pra carta** (full art, holo rare etc.): toggle some pra essa carta
- **Usuário fecha sem confirmar:** rascunho salvo no local storage; recupera ao voltar ("Você tem 8 cartas não confirmadas em Obsidian Flames — continuar?")
- **Set offline (sem rede):** modo booster funciona offline; sync quando voltar

## Métricas a acompanhar (pós-lançamento)

- Tempo médio do flow (objetivo: <60s)
- % de boosters abandonados (sem confirmar)
- Variantes mais tocadas (calibra heurística do reverse)
- Sets mais usados no modo booster

## Esforço

**4 pts** (parte da Fase 1 — feature mais cara do MVP, justificada pelo diferencial)
