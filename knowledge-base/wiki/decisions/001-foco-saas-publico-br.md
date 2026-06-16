---
title: ADR-001 — Foco em SaaS público brasileiro
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-001: Foco em SaaS público brasileiro

## Contexto

Ao planejar uma pokédex de cartas Pokémon TCG, há um espectro de público possível: uso pessoal, pequeno grupo (clube/amigos), ou SaaS público. Cada um implica decisões muito diferentes de arquitetura, custo, auth, escala, moderação e modelo de negócio.

## Decisão

**SaaS público brasileiro**, com free tier robusto e premium futuro pra sustentabilidade.

## Alternativas consideradas

- **Uso pessoal / família:** sem login multi-usuário, podia rodar local ou self-hosted simples. Custo zero. Mas perde o efeito de rede e a oportunidade de produto real.
- **Pequeno grupo (clube/amigos):** auth simples, deploy modesto. Boa pra validar UX rápido, mas teto de escala baixo.
- **SaaS público:** auth robusta, escala, moderação, monetização futura. Decisão grande, mais trabalho, mais oportunidade.

## Consequências

- ✅ Oportunidade real de produto com posicionamento BR ([ADR-002](./002-diferencial-ptbr-modo-booster.md))
- ✅ Justifica investimento em UX, marca, comunidade
- ✅ Possibilidade de monetização premium
- ⚠️ Custo de infra (~R$ 25–80/mês MVP, sobe com usuários)
- ⚠️ Responsabilidade de moderação, LGPD, ToS — especialmente na Fase 4 (social/trade)
- 🔗 Influencia toda a stack ([ADR-003](./003-stack-nextjs-trpc-prisma.md)) e roadmap

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção "Decisões iniciais do produto"
- [wiki/core/visao-e-diferencial.md](../core/visao-e-diferencial.md)
