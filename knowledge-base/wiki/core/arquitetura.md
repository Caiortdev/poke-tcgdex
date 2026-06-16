---
title: Arquitetura
type: core
status: active
created: 2026-06-15
updated: 2026-06-15
tags: [arquitetura, deploy, infra, docker]
sources: [raw/sessao-planejamento-inicial.md]
related: [wiki/core/stack-tecnico.md, wiki/database/modelo-de-dados.md, wiki/decisions/006-deploy-docker-dokploy.md, wiki/decisions/007-bullmq-jobs.md]
---

# Arquitetura

## Visão geral

```
                      ┌──────────────────────┐
                      │  Cloudflare (DNS+CDN)│
                      └──────────┬───────────┘
                                 │
                                 ▼
┌─────────────────────── VPS (Dokploy) ─────────────────────────┐
│                                                               │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ Dokploy proxy (Traefik) — reverse proxy + SSL auto     │   │
│  └─┬───────────────────────────────────────────────┬──────┘   │
│    │ poketcg.com.br                  cdn.poketcg...│          │
│    ▼                                               ▼          │
│  ┌──────────────────────────┐                  ┌─────────┐    │
│  │  web (Next.js standalone)│                  │  minio  │    │
│  │  • App Router + RSC      │                  │         │    │
│  │  • tRPC server           │                  └─────────┘    │
│  │  • Auth.js v5            │                                 │
│  └──────────┬───────────────┘                                 │
│             │                                                 │
│             ├──────────┬──────────────┐                       │
│             ▼          ▼              ▼                       │
│       ┌──────────┐ ┌────────┐  ┌────────────┐                 │
│       │postgres  │ │ redis  │  │   worker   │                 │
│       │   16     │ │   7    │◄─┤  (BullMQ)  │                 │
│       └──────────┘ └────────┘  └────────────┘                 │
│                                                               │
│  Volumes: pg_data • redis_data • minio_data                   │
└───────────────────────────────────────────────────────────────┘
                                 │
                                 ▼ rclone semanal (cron)
                          ┌──────────────┐
                          │ Backblaze B2 │  (free 10 GB)
                          └──────────────┘

Externo (único): Resend (e-mail transacional)
```

## Serviços Docker Compose

| Serviço | Imagem | Função | Volume |
|---|---|---|---|
| `web` | build local (Next.js standalone) | App + tRPC + Auth | — |
| `worker` | build local (Node.js) | Consumer BullMQ | — |
| `postgres` | postgres:16-alpine | DB principal | `pg_data` |
| `redis` | redis:7-alpine | Cache + rate limit + BullMQ | `redis_data` |
| `minio` | minio/minio:latest | Storage S3-compat | `minio_data` |

Dokploy adiciona automaticamente: Traefik (reverse proxy), Let's Encrypt SSL, deploy a partir do GitHub, logs e métricas básicas.

## Estrutura do monorepo

```
poke-tcg/
├── apps/
│   ├── web/                    # Next.js (Dockerfile + standalone)
│   │   ├── app/                # App Router
│   │   ├── components/
│   │   ├── lib/
│   │   ├── server/
│   │   │   ├── api/            # tRPC routers
│   │   │   ├── auth.ts
│   │   │   ├── db.ts
│   │   │   └── queue.ts        # producers BullMQ
│   │   └── Dockerfile
│   └── worker/                 # BullMQ consumer (processo separado)
│       ├── src/
│       │   ├── index.ts
│       │   ├── jobs/
│       │   └── scheduler.ts
│       └── Dockerfile
├── packages/
│   ├── db/                     # Schema Prisma + migrations + seed
│   ├── types/                  # Zod schemas + DTOs
│   └── queue/                  # Tipagem de jobs (compartilhado web↔worker)
├── docker/
│   ├── docker-compose.yml      # Stack completa (importável no Dokploy)
│   └── docker-compose.dev.yml  # Variante dev local
├── knowledge-base/             # Esta wiki (raw + wiki + skills)
├── pnpm-workspace.yaml
└── package.json
```

**Por que `apps/worker` é separado:** BullMQ rodando dentro do processo Next.js mata a portabilidade serverless. Dokploy pode escalar `web` e `worker` independentemente. Compartilham apenas tipos via `packages/queue`.

## Sync do catálogo (TCGdex + pokemontcg.io híbrido)

Ver [ADR-012](../decisions/012-tcgdex-pokemontcg-hibrido.md). Dois jobs separados em `apps/worker`:

### `sync-catalog` (3am UTC) — TCGdex

Roda em paralelo por idioma (EN, PT, JA prioritários no MVP):

1. `GET https://api.tcgdex.net/v2/{lang}/sets` — lista sets do idioma
2. Pra cada set novo/atualizado: `GET .../v2/{lang}/sets/{setId}` — pega cards do set
3. Upsert `Set` (com `parentSetId` apontando pra versão EN quando aplicável)
4. Upsert `Card` + `CardVariant` (mapeando `variants` do TCGdex pros nossos enums)
5. Baixa imagens (`{cardImage}/low.webp` e `/high.webp`) → MinIO em `cards/{setCode}/{number}-{treatment}.webp`

### `sync-prices` (6am UTC) — pokemontcg.io

Só pra cartas EN (a única região com preço grátis via API):

1. `GET https://api.pokemontcg.io/v2/cards?q=tcgplayer.updatedAt:[<ontem> TO *]` (header `X-Api-Key`)
2. Matching: `Set.externalIds.pokemontcg_io == card.set.id` + `Card.number == card.number`
3. Upsert `PriceSnapshot` por `CardVariant` × fonte (`tcgplayer` USD, `cardmarket` EUR)

**Volume esperado:** ~200–500 chamadas/dia somando os dois. Dentro do rate free das duas APIs.

## Estratégia de imagens

**Mirror completo desde o dia 1** (~5GB inicial) no MinIO, com **Cloudflare gratuito como CDN/proxy** na frente.

- Storage: MinIO via Dokploy. Bucket `poke-tcg-cards` com policy `public-read` no objeto.
- Path: `cards/{set_code}/{card_number}-{treatment}.webp`
- CDN: Cloudflare aponta `cdn.poketcg.com.br` → MinIO. Cache HTTP via `Cache-Control: public, max-age=31536000, immutable`.
- Resize: 2 tamanhos pré-gerados no sync (small ~245px, large ~734px). Cloudflare Images on-the-fly se precisar mais.
- Código: `@aws-sdk/client-s3` apontando pro endpoint MinIO (`endpoint`, `forcePathStyle: true`).
- Backup: `mc mirror` semanal pra Backblaze B2 free (10GB).

## Busca cross-idioma

- Coluna `name_normalized` em `Card` (lowercased, accent-stripped via `unaccent`)
- Índice `gin` com `pg_trgm` em `name_normalized`
- Query: `name_normalized ILIKE %term%` + ordenação por `similarity(name_normalized, term)`
- Filtro padrão "idioma do usuário" via JOIN com `Set.language`
- Fase 2+: avaliar Meilisearch/Typesense se latência > 100ms ou volume > 50k cartas

Detalhes do fluxo de cadastro guiado em [features/adicionar-carta-avulsa.md](../features/adicionar-carta-avulsa.md).

## Auth flow

1. Usuário escolhe magic link OU Google
2. Magic link: Resend envia e-mail → callback `/api/auth/callback/...`
3. Google: OAuth2 padrão
4. Sessão server-side (JWT em cookie httpOnly) lida em RSC via `auth()`
5. tRPC procedures usam middleware `protectedProcedure` que checa `ctx.session`

## Variáveis de ambiente

Setadas via Dokploy UI e propagadas pros containers que precisam.

```bash
# Postgres
DATABASE_URL=                # postgresql://user:pass@postgres:5432/poketcg
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=                 # poketcg

# Redis (BullMQ + cache)
REDIS_URL=                   # redis://redis:6379

# Auth
NEXTAUTH_SECRET=             # openssl rand -base64 32
NEXTAUTH_URL=                # https://poketcg.com.br
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=

# MinIO
MINIO_ENDPOINT=              # http://minio:9000 (interno)
MINIO_PUBLIC_URL=            # https://cdn.poketcg.com.br
MINIO_ACCESS_KEY=
MINIO_SECRET_KEY=
MINIO_BUCKET=                # poke-tcg-cards
MINIO_REGION=                # qualquer

# Externos
POKEMONTCG_IO_API_KEY=       # opcional
```

**Hostnames internos** (`postgres`, `redis`, `minio`) vêm da rede Docker — Dokploy cria uma rede compartilhada na stack.

## Custo estimado

Tudo num único VPS gerenciado por Dokploy.

| Camada | Onde | MVP | 10k usuários ativos |
|---|---|---|---|
| VPS (app + worker + Postgres + Redis + MinIO) | À escolha | R$ 25–80/mês | R$ 80–250/mês |
| E-mail | Resend | $0 (Free 3k/mês) | $20/mês (50k) |
| Backup | Backblaze B2 | $0 (Free 10GB) | ~$1/mês |
| Domínio | Registro.br | R$ 40/ano | R$ 40/ano |
| CDN/DNS | Cloudflare Free | $0 | $0 |
| **Total** | | **R$ 0–80/mês** | **R$ 200–400/mês** |

**Quando partir o VPS:** quando uma das camadas (Postgres mais provável) virar gargalo. Migração natural: Postgres pra serviço managed (Neon/Supabase) sem mudar código (só `DATABASE_URL`).

## Pontos a revisitar

- **PgBouncer / connection pooling:** se Next.js Edge runtime entrar na jogada
- **Pricing model premium:** definir antes de Fase 2
- **Internacionalização da UI:** `next-intl` desde Fase 1
- **Telemetria:** PostHog vs Plausible vs Vercel Analytics antes de beta
- **Política de backup:** validar retenção; export mensal extra pro B2
- **DPA + LGPD:** documento formal antes de Fase 4
