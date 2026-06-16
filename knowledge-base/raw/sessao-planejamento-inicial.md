# Sessão de planejamento inicial — poke-tcg

**Data:** 2026-06-15
**Tipo:** transcrição/síntese de conversa de planejamento entre o usuário (caioagregar@gmail.com) e Claude (Opus 4.7) via Claude Code.
**Status:** imutável (raw).

> Este documento é a **fonte única** de todo o conteúdo inicial da wiki. Foi consolidado a partir de uma conversa de planejamento que cobriu vision, diferencial, modelo de dados, stack técnica e roadmap. A wiki em `wiki/` é a versão compilada e curada deste raw.

---

## 1. Pedido inicial

> "Me ajude a planejar um sistema que será feito em TypeScript, Node e React. Esse sistema será uma pokedex de cartinha de pokemon onde um usuário poderá cadastrar todas suas cartinhas pokemon que ele tem, ele pode gerir a sua lista de desejos e etc. Me ajude a planejar e evoluir essa ideia."

## 2. Decisões iniciais do produto

Após Q&A guiado:

- **Público:** SaaS público brasileiro (free tier robusto + premium futuro).
- **Fonte de dados:** [pokemontcg.io](https://pokemontcg.io) (EN + EU grátis). Lojas BR via scraping em Fase 2. JP em fase futura.
- **Nível de planejamento desejado:** brainstorm e escopo primeiro, depois técnico.

## 3. Análise competitiva

Concorrentes existentes: **Collectr**, **Dragon Shield Card Manager**, **TCG Collector**, **Pokellector**, **TCGplayer Collection Tracker**. Todos em inglês, com UX gringa, preços em USD/EUR. Pontos onde dá pra vencer:

- **PT-BR de verdade** (mercado mal servido)
- **Cadastro por foto** (Collectr cobra)
- **Trade local BR** (sem dor de câmbio/frete)
- **Foco em colecionador casual** (concorrentes são pesados)

## 4. MVP definido

**Inclui:**

- Auth (e-mail magic link + Google OAuth)
- Browse catálogo (lista + filtros: set, raridade, tipo, nome)
- Detalhe da carta (imagem, infos, preço atual)
- Coleção: +1/-1, variantes (normal/holo/reverse/foil), condição, idioma
- Wishlist com prioridade
- Dashboard com progresso por set, valor estimado, contagem
- Página pública opcional (`/u/{username}`)

**Fora do MVP:**

- Decklists e validação
- Trade matching
- OCR/visão pra cadastro por foto
- Histórico de preço
- App nativo

## 5. Diferencial escolhido

**"Pokédex TCG global com foco no colecionador brasileiro: cadastra qualquer carta de qualquer região, com preço no mercado correto, e o cadastro mais rápido do mercado."**

Três pilares:
- **A — PT-BR nativo**
- **B — Modo booster** (cadastrar 11 cartas em <60s — UX-killer)
- **Multi-região** (cartas EN/JP/PT/ES com preço no mercado de origem)
- **C — Foto/IA** reservada pra Fase 3

> Trade-off aceito: abre mão de tentar ser plataforma global desde o dia 1; abre mão de marketplace/IA como diferencial inicial. Em troca, MVP defensável e enxuto.

## 6. Implicações de "multi-região"

A mesma carta existe em várias impressões, em vários idiomas, com preços em vários mercados. Exemplo:

> Charizard ex (Obsidian Flames #125)
> - Impressão EN → preço TCGplayer em USD
> - Impressão JP (set 黒炎の支配者) → preço em JPY (Cardrush/Yuyutei)
> - Impressão PT (Chamas Obsidiana #125) → preço em BRL (Liga Pokémon)
> - Variantes de cada uma: normal, reverse holo, full art, special illustration

Fontes de preço por região:

| Região | Fonte | API? | Custo |
|---|---|---|---|
| US/Global EN | TCGplayer (via pokemontcg.io) | Sim | Grátis |
| Europa | Cardmarket (via pokemontcg.io) | Sim | Grátis |
| Japão | Cardrush, Yuyutei | Sem API | Scraping |
| Brasil | Liga Pokémon, Card Universe | Sem API | Scraping |
| Coreia/China | Sem fonte confiável | — | Difícil |

Plano realista: pokemontcg.io no MVP (EN+EU), scraping BR em Fase 2, JP em Fase 3+.

**Decisão sobre idiomas:** carta em japonês é "outra carta" porque vive em outro Set; ligo via `parent_set_id` (set PT aponta pro pai EN).

## 7. Modelo de dados — 7 entidades

### Set
- id, code ("obf"), name, language (EN/PT/JA/...), region, release_date, total_cards, symbol_url, logo_url, external_ids (JSON), parent_set_id (self-ref pra ligar set PT ao pai EN)

### Card
- id, set_id, number ("125/197"), name, supertype (Pokémon/Trainer/Energy), subtypes[], types[], hp, rarity, artist, flavor_text, image_small, image_large, pokedex_number

### CardVariant ⚠️
- id, card_id, treatment (normal/reverse_holo/holo/full_art/alt_art/special_illustration/gold/jumbo/stamped), is_first_edition, finish (matte/glossy/textured), image_url_override

### PriceSnapshot (append-only)
- id, card_variant_id, source (tcgplayer/cardmarket/liga_pokemon/card_universe/cardrush/yuyutei), currency, market, low, mid, high, captured_at, raw_payload

### User
- id, email, name, username, avatar_url, preferred_language (default pt-BR), preferred_currency (BRL), preferred_price_source (liga_pokemon default), plan_tier (free/premium), is_public, created_at

### UserCardCopy
- id, user_id, card_variant_id, quantity, condition (NM/LP/MP/HP/DMG), language_override, is_graded, grade_company (PSA/CGC/BGS), grade_score, acquired_at, acquired_price, acquired_currency, for_trade, notes, created_at

### WishlistItem
- id, user_id, card_variant_id, priority (low/med/high), accepts_any_variant (bool), max_price, max_price_currency, notes, created_at

## 8. Decisões abertas resolvidas

1. **Wishlist:** por `CardVariant` + flag `accepts_any_variant` (cobre os dois casos)
2. **Produtos selados:** fora do MVP
3. **Cartas customizadas/manuais:** fora do MVP
4. **Decks:** fora do MVP (adiciono via migration depois)
5. **Busca cross-idioma:** ligada por padrão, com filtro "meu idioma" como toggle

## 9. Stack técnica

Discussão de Vercel vs auto-hosted, Prisma vs Drizzle, Auth.js vs Clerk, monorepo etc.

**Stack final escolhida:**

- **Frontend:** Next.js 15 (App Router) + React 19 + TypeScript estrito + Tailwind 4 + shadcn/ui + Zustand + TanStack Query
- **API:** tRPC (type-safe end-to-end)
- **Banco:** Postgres 16 self-hosted em container
- **ORM:** Prisma
- **Auth:** Auth.js v5 (NextAuth) — magic link (Resend) + Google OAuth
- **Storage:** MinIO self-hosted atrás de Cloudflare CDN
- **Jobs:** BullMQ + Redis (worker em processo separado `apps/worker`)
- **Cache:** Redis 7
- **Deploy:** Docker Compose num VPS gerenciado por **Dokploy** (PaaS self-hosted, cuida de Traefik + SSL Let's Encrypt + deploy do GitHub)
- **E-mail:** Resend (único serviço externo)
- **Backup:** pg_dump + mc mirror semanal pra Backblaze B2 (free 10GB)
- **Estrutura:** monorepo pnpm — `apps/web` + `apps/worker` + `packages/{db,types,queue}` + `docker/`
- **PWA via next-pwa** desde o MVP; mobile nativo opcional (Fase 5)

**Rejeitados:**
- Vercel — substituído por Docker Compose (preferência por self-hosted)
- Neon Postgres — substituído por Postgres em container
- Upstash Redis — substituído por Redis em container
- Inngest — substituído por BullMQ
- Cloudflare R2 — substituído por MinIO
- Clerk — pago acima de 10k MAU
- MongoDB — relações ricas exigem JOINs
- Drizzle — Prisma acelera mais o MVP
- Vite + Express separados — perde SEO

## 10. Custo estimado

Tudo num único VPS:

| Camada | Onde | MVP | 10k usuários ativos |
|---|---|---|---|
| VPS (app + worker + Postgres + Redis + MinIO) | À escolha do usuário | R$ 25–80/mês | R$ 80–250/mês |
| E-mail | Resend | $0 (Free 3k/mês) | $20/mês (50k) |
| Backup | Backblaze B2 | $0 (Free 10GB) | ~$1/mês |
| Domínio | Registro.br | R$ 40/ano | R$ 40/ano |
| CDN/DNS | Cloudflare Free | $0 | $0 |
| **Total** | | **R$ 0–80/mês** | **R$ 200–400/mês** |

## 11. Fluxos do MVP (5 críticos)

### Fluxo 1 — Onboarding
3 passos: idioma principal, sets a trackear, skip de import. Dashboard vazio com CTA "Cadastrar primeira carta".

### Fluxo 2 — Modo Booster ⭐
1. Escolhe set (lista visual com símbolo)
2. Escolhe idioma (default = preferência)
3. Grid de cartas ordenado por **raridade descendente** (raras primeiro pra reconhecer o pull)
4. Tap simples = +1 normal; toque longo = menu (variante, condição, +5)
5. Toggle "presumir reverse holo em 1 carta"
6. Botão flutuante "Confirmar N cartas"
7. Resumo com valor estimado

Mobile-first; haptic + som curto a cada tap. Sem condição na entrada (booster recém-aberto = NM).

### Fluxo 3 — Busca + cadastro avulso
- Barra de busca global no header
- Autocomplete cross-idioma (lista candidatos com set + idioma)
- Clica → detalhe da carta com imagem grande, preços, variantes, +Coleção/+Wishlist

### Fluxo 4 — Minha Coleção (3 modos)
- **Por Set** (default — gamifica o "completar set"): lista de sets com barra de progresso, grid com cartas faltantes como placeholders cinza
- **Por Tipo**
- **Lista** (pra power users, com sort/filter/export CSV)

### Fluxo 5 — Wishlist
- Lista priorizada
- Filtros: prioridade, set
- Adicionar à wishlist é 1 clique no detalhe da carta
- Editar prioridade/max_price inline na lista

## 12. Feature adicional — Adicionar carta avulsa

Adicionado depois da discussão inicial de fluxos. **Botão "+ Adicionar carta" em Minha Coleção** abre um modal/sheet com:

- Nome da carta (autocomplete cross-idioma, debounce 200ms)
- Número (formatos aceitos: `125`, `125/197`, `/197`, `SVI 125`)
- Idioma (default = preferência do user)
- Set (opcional — refina)
- Botão "Buscar candidatos"

Retorna grid de candidatos **pré-renderizados com imagem** (até 20). Usuário escolhe visualmente → step de confirmação (variante / quantidade / condição) → adiciona à coleção.

**Inovação vs concorrentes:** grid visual de candidatos elimina ambiguidade em cartas com nome comum (Pikachu, Charizard).

Procedure tRPC:
```ts
card.searchByNameAndNumber({
  name: string;
  number?: string;
  setCode?: string;
  preferredLanguage?: Language;
}): Promise<CardSearchResult[]>
```

Parser de número: aceita `125`, `125/197`, `/197`, `SVI 125`. Query usa `pg_trgm` no nome normalizado + filtro de número + ordenação por idioma preferido + recência + raridade.

Edge cases:
- 0 resultados → dicas + botão "Reportar carta faltante" (vira tíquete admin Fase 2)
- >20 resultados → "Mostrando os 20 mais prováveis. Refine o set."
- Carta tem só 1 variante → pula step de variante
- Usuário já tem essa cópia → incrementa `quantity`

## 13. Roadmap em fases

Unidade: 1 ponto ≈ 1 dia focado (~3h) de 1 dev experiente.

### Fase 0 — Fundação (~7 pts)
Esqueleto técnico rodando no VPS via Dokploy. Sem feature de produto ainda.

- Monorepo pnpm + Next.js + Tailwind + shadcn/ui
- Docker Compose + Dokploy setup (5 serviços: web, worker, postgres, redis, minio)
- Postgres + Prisma + schema das 7 entidades
- Redis + BullMQ stub
- MinIO inicial
- Auth.js v5
- tRPC setup
- Sync inicial do catálogo (5 sets)
- Backup automático (pg_dump + mc mirror → B2)

**Critério de saída:** `https://poketcg.com.br` acessível, login funciona, "Hello {user}" visível, DB com ≥5 sets.

### Fase 1 — MVP (~24 pts)
**Critério de saída:** cadastro de 11 cartas de booster em <1 min.

Features: onboarding, dashboard, busca cross-idioma, detalhe da carta, **Modo Booster ⭐**, Minha Coleção (Por Set + Lista), wishlist, sync diário catálogo/preços, mirror imagens R2 → MinIO, settings, **Adicionar carta avulsa**.

### Fase 2 — Diferencial BR (~14 pts)
**Critério de saída:** preço em R$ visível e atualizado por scraping.

Scraper Liga Pokémon, Card Universe (fallback), pipeline de match variante, câmbio BCB, histórico de preço (gráfico 90d), página pública `/u/{username}`, notificação de wishlist.

### Fase 3 — Cadastro por foto/IA (~18 pts)
**Critério de saída:** 50 cartas em 5 min via câmera, 90%+ precisão.

Upload foto, pipeline detect/crop/normalize, OCR híbrido (Tesseract on-device + Claude Vision premium), matching, detecção de variante, scan rápido, limite por plano.

### Fase 4 — Social/Trade matching (~25 pts)
**⚠️ Gate de entrada: >2k usuários ativos.**

Perfil público completo, feed de booster, marcar `for_trade`, trade matcher, filtro geográfico BR, chat 1-1, reputação, moderação, LGPD.

### Fase 5 — Mobile nativo opcional (~20 pts)
Só se PWA não bastar. Gate: ≥10k usuários ativos + relatórios consistentes de limitação.

## 14. Pontos críticos identificados

- Fase 1 já é **lançável** (beta fechado 20–50 colecionadores)
- Fase 2 é o que **justifica o app** (preço BR = diferencial real)
- Fase 4 tem **risco existencial** — só lança com massa crítica
- Monetização futura: premium com scan IA, histórico longo, mais wishlist slots; free tier sempre robusto

## 15. Ideias adiadas

- Modo "abri ETB" (cadastrar 8 boosters de uma vez)
- Comparador de coleções entre amigos
- Notificação push de carta nova (set anunciado)
- "Esperando lançamento" em wishlist
- Importação de outras pokédex (Collectr CSV, TCG Collector CSV)
- Bot Discord
- Tracking de pull rates (conteúdo viral)

## 16. Riscos identificados

| Risco | Fase | Mitigação |
|---|---|---|
| Scraping Liga Pokémon quebrar | 2 | Monitoring + alerta + fallback Card Universe + admin tool de match manual |
| pokemontcg.io rate-limit (20k/dia free) | 1 | Sync diferencial + mirror local |
| Concorrentes em PT-BR | qualquer | Velocidade de cadastro + preço BR + comunidade local |
| Trade matching morrer sem massa | 4 | Gate de >2k usuários |
| Custo de IA explodir | 3 | Híbrido: on-device + premium upsell |
| LGPD em features sociais | 4 | DPA + política antes de qualquer feature pública |

## 17. Próximos passos sugeridos

1. Provisionar contas externas (Cloudflare, Resend, B2, Google OAuth, domínio, VPS+Dokploy)
2. Iniciar Fase 0 — Fundação (~7 pts)
3. OU: Specar formalmente o Modo Booster como primeira feature Large via `tlc-spec-driven`
