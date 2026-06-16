---
title: Onboarding
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [feature, mvp, fase-1, ux]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/roadmap.md, wiki/features/modo-booster.md]
---

# Onboarding

Primeira sessão do usuário. **Curto (3 passos, ~30s)** — calibra preferências sem virar barreira de entrada.

## Fluxo

```
Sign in (magic link OU Google OAuth)
       │
       ▼
1. "Qual idioma de carta você coleciona principalmente?"
   ⬜ PT-BR     ⬜ EN     ⬜ JP     ⬜ Mix (vários)
       │
       ▼
2. "Quais sets você quer trackear?"
   ⬜ Últimos 3 lançamentos (recomendado)
   ⬜ Todos os sets
   ⬜ Vou escolher manualmente depois
       │
       ▼
3. "Quer importar coleção de outro app?"
   ⬜ Não, vou cadastrar do zero
   ⬜ Sim (Fase 2 — Collectr/TCG Collector CSV)
       │
       ▼
Dashboard vazio com CTA gigante:
   "Cadastrar primeira carta"
   [ 📦 Abri um booster ]   [ 🔍 Buscar carta ]
```

## Decisões de UX

- **Sem onboarding longo.** As 3 perguntas só calibram preferências — tudo pode ser mudado depois em Settings.
- **CTA final claro** com 2 caminhos: modo booster (recomendado pra cadastrar batch) ou busca avulsa.
- **Skip de import no MVP** — placeholder pra Fase 2.

## Pontos técnicos

- Setados em `User`:
  - `preferred_language` (default da preferência principal)
  - Lista de Sets "trackeados" — armazenado em `UserPreferences.tracked_sets[]` ou tag implícita
  - `is_public` = `false` por default (precisa opt-in pra perfil público)
- Sessão server-side via Auth.js v5

## Esforço

1 pt (parte da Fase 1 — [roadmap](./roadmap.md))
