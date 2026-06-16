---
title: Backlog pós-MVP
type: feature
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [backlog, fase-2, fase-3, fase-4, fase-5, ideias]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/features/roadmap.md]
---

# Backlog pós-MVP

Resumo do que vem depois da Fase 1, agrupado por fase. Detalhes de cada fase no [roadmap](./roadmap.md).

## Fase 2 — Diferencial BR (~14 pts)

**Goal:** preço em real vindo de lojas brasileiras.

- **Scraper Liga Pokémon** — Playwright + contorno básico de Cloudflare + matching de variante
- **Scraper Card Universe** — fallback de cobertura
- **Pipeline match variante** — heurística (número + set + treatment + idioma) + admin tool pra revisão manual
- **Câmbio diário** — Banco Central API, conversão USD/EUR/JPY → BRL
- **Histórico de preço** — gráfico simples (últimos 90 dias) no detalhe da carta
- **Página pública da coleção** — `/u/{username}` com OG image dinâmico, opt-in
- **Notificação "preço caiu"** — job diário compara wishlist × snapshot, e-mail via Resend

Detalhes em [precos-multi-mercado.md](../concepts/precos-multi-mercado.md).

## Fase 3 — Cadastro por foto / IA (~18 pts)

**Goal:** "tira foto, carta cadastrada".

- Upload de foto (web/mobile camera)
- Pipeline detect borda → cortar → normalizar
- **OCR híbrido:** Tesseract on-device tenta primeiro; se confiança <70%, oferece "IA premium" (Claude Vision) como upsell
- Matching com catálogo (set + número → candidatos)
- Detecção de variante (análise de pixel: holo? reverse? foil?)
- Tela de confirmação top-3 candidatos
- Modo "scan rápido" (sequência sem confirmar cada)
- Limite por plano (free: 10/dia; premium: ilimitado)
- Telemetria opt-in pra melhorar modelo

**Decisão técnica chave:** híbrido on-device + cloud — mantém custo baixo no free tier; premium paga IA cloud.

## Fase 4 — Social + Trade matching (~25 pts)

**⚠️ Gate de entrada: >2k usuários ativos.**

- Perfil público + seguir outros usuários
- Feed de "abertura de booster" (compartilhar pulls em 1 clique)
- Marcar `UserCardCopy` como `for_trade`
- **Trade matcher** — algoritmo que cruza minha wishlist × cartas `for_trade` de outros
- Filtro geográfico (CEP/cidade) — diferencial BR
- Chat 1-1 (sem mensagens em massa)
- Sistema de reputação (estrelas pós-trade, reportar)
- Proposta de trade estruturada (eu dou X, você dá Y)
- Moderação básica (denúncias, ban, shadowban)
- Termos de uso + LGPD + privacidade

**Risco:** só vale se Fases 1-2 trouxerem massa crítica. Lançar trade com 200 users morre.

## Fase 5 — Mobile nativo (opcional) (~20 pts)

**Goal:** se PWA não bastar (câmera limitada, push iOS, performance).

- React Native via Expo reaproveitando `packages/types`
- Câmera nativa pra Fase 3 melhor
- Push real (iOS PWA é limitado)
- App Store / Play Store

**Quando faz sentido:** depois de ter 10k+ usuários e métrica clara de que PWA está limitando.

---

## Ideias adiadas (não esquecer)

- **Modo "abri ETB"** — cadastrar 8 boosters de uma vez (extensão do Modo Booster)
- **Comparador de coleções** — "minha vs do meu amigo, o que falta pra cada um"
- **Notificação push de carta nova** (set anunciado) — depende de Fase 5 ou web push
- **"Esperando lançamento"** em wishlist — cartas anunciadas mas não lançadas
- **Importação de coleção de outros apps** (Collectr CSV, TCG Collector CSV) — atrair usuários migrando
- **Bot Discord** — consulta tua coleção no servidor
- **Tracking de pull rates** em boosters abertos (estatística agregada → conteúdo viral)
- **Decklists + validador de formato** (Standard, Expanded)
- **Produtos selados** (booster boxes, ETBs, blisters) — modelo `SealedProduct`
- **Cartas customizadas/proxies** — só pra premium, cadastro manual
- **Marketplace** (compra/venda direta) — risco regulatório alto
- **Eventos / torneios** (ligas locais, registro de partidas)
- **i18n da UI** (PT-BR padrão + EN, depois ES/JP)
