# poke-tcg

**Vision:** Pokédex de cartas Pokémon TCG focada no colecionador brasileiro, com suporte global multi-região e o cadastro mais rápido do mercado.
**For:** Colecionadores brasileiros de TCG Pokémon (casuais a entusiastas), com abertura pra qualquer colecionador global de língua portuguesa.
**Solves:** As pokédex existentes (Collectr, TCG Collector, Dragon Shield) são em inglês, com UX gringa, preços em USD/EUR, e cadastro tedioso. Falta uma alternativa nativa em PT-BR, com preço em BRL e fluxo de cadastro otimizado pra abertura de booster.

## Pitch de diferencial

> "Pokédex TCG global com foco no colecionador brasileiro: cadastra qualquer carta de qualquer região, com preço no mercado correto, e o cadastro mais rápido do mercado (modo booster)."

**Três pilares:**

- **A — PT-BR nativo:** UI, conteúdo, suporte e preços pensados pro Brasil
- **B — Modo booster:** UX que cadastra 11 cartas de um booster em <60 segundos (vs. 5-10 min em concorrentes)
- **Multi-região:** uma carta EN, JP, PT, ES etc. cada uma com preço no mercado de origem

## Goals

- **Lançamento beta (Fase 1):** primeiro usuário consegue cadastrar 11 cartas de um booster recém-aberto em **menos de 1 minuto**, com preço estimado visível em USD/BRL convertido
- **Lançamento oficial (Fase 2):** preço em R$ vindo de loja brasileira (Liga Pokémon) atualizado diariamente; >50 usuários beta ativos satisfeitos
- **Diferencial mágico (Fase 3):** cadastrar 50 cartas em 5 minutos via câmera, com 90%+ precisão de detecção
- **Sustentabilidade (Fase 4+):** efeito de rede via trade matching local; modelo premium pagando custos fixos

## Tech Stack

**Core:**

- Framework: Next.js 15 (App Router) + React 19 (build standalone)
- Language: TypeScript 5.x
- Database: PostgreSQL 16 self-hosted em container
- Deploy: Docker Compose em VPS, gerenciado via **Dokploy** (PaaS self-hosted que cuida de reverse proxy, SSL Let's Encrypt e deploy a partir do Git)

**Key dependencies:**

- **tRPC** — API type-safe end-to-end (cliente↔servidor sem cerimônia)
- **Prisma** — ORM com schema declarativo + Studio GUI
- **Auth.js v5 (NextAuth)** — magic link + Google OAuth, self-hosted
- **Tailwind CSS 4 + shadcn/ui** — UI primitives mobile-first
- **BullMQ + Redis** — background jobs (sync catálogo, preços, scraping)
- **MinIO** (S3-compatible) — mirror de imagens, atrás de Cloudflare CDN grátis
- **Redis 7** — cache de busca, rate limit e backend BullMQ
- **Resend** — e-mail transacional (magic link, notificações) — único serviço externo mantido (SMTP self-host quebra deliverability)

**Estrutura:** monorepo pnpm workspaces — `apps/web` + `apps/worker` + `packages/{db,types,jobs}`

**PWA via next-pwa** desde o MVP; mobile nativo (Expo/RN) só se PWA não bastar (Fase 5 opcional).

## Scope

**v1 (Fase 0 + Fase 1) inclui:**

- Auth (magic link + Google), onboarding em 3 passos
- Catálogo de cartas via pokemontcg.io (EN + EU)
- Modo Booster: grid por raridade desc, tap = +1, cadastro em <1 min
- Busca global cross-idioma (autocomplete)
- Detalhe da carta com variantes, preços (USD/EUR), +Coleção / +Wishlist
- Minha Coleção em 3 modos (Por Set default, Por Tipo, Lista) com progresso de set
- Wishlist priorizada com `max_price` e flag `accepts_any_variant`
- Dashboard com totais (cartas, valor estimado, sets em progresso)
- Settings (idioma, moeda, fonte de preço)
- Sync diário do catálogo + preços via Inngest; mirror de imagens no R2
- PWA instalável + mobile-first

**Explicitamente fora do v1:**

- Preço em BRL via scraping (vai pra Fase 2)
- Cadastro por foto / IA (vai pra Fase 3)
- Trade matching + chat + perfis sociais (vai pra Fase 4)
- Decklists e validação de decks
- Produtos selados (booster boxes, ETBs)
- Cadastro manual de cartas customizadas (não-catalogadas)
- Mobile app nativo (PWA cobre v1)
- Cartas/preços de Japão, Coreia, China

## Constraints

- **Timeline (sugerida):** Fase 0+1 em ~6 semanas solo (~3h/dia focado); Fase 0+1+2 em ~10 semanas pra lançamento oficial
- **Orçamento (infra MVP):** custo de **1 VPS** (à escolha do usuário, via Dokploy) que hospeda app, Postgres, Redis, MinIO e workers — tipicamente R$ 25–80/mês. Único custo externo: Resend (free até 3k e-mails/mês). Cloudflare gratuito como CDN/DNS.
- **Técnica:** dependência de pokemontcg.io (rate limit 20k/dia free, suficiente); scraping em Fase 2 é juridicamente cinza e frágil — exige monitoring
- **Recursos:** 1 dev solo (assumido); single-region inicialmente; idioma único PT-BR no lançamento, EN logo em seguida
- **Sustentabilidade:** Fase 4 (trade) só faz sentido com >2k usuários ativos — gatilho por número, não por cronograma

## Documentação relacionada

- [ROADMAP.md](./ROADMAP.md) — fases, features, critérios de saída
- [ARCHITECTURE.md](./ARCHITECTURE.md) — modelo de dados, decisões técnicas
- [STATE.md](./STATE.md) — decisões travadas, contexto atual, preferências
