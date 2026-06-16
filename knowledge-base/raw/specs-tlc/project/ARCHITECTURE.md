# Architecture

Arquitetura técnica do poke-tcg. Atualizar quando decisões estruturais mudarem.

---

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

### Serviços Docker Compose

| Serviço | Imagem | Função | Volume |
|---|---|---|---|
| `web` | build local (Next.js standalone) | App + tRPC + Auth | — |
| `worker` | build local (Node.js) | Consumer BullMQ (jobs) | — |
| `postgres` | postgres:16-alpine | DB principal | `pg_data` |
| `redis` | redis:7-alpine | Cache + rate limit + BullMQ backend | `redis_data` |
| `minio` | minio/minio:latest | Storage S3-compat | `minio_data` |

Dokploy adiciona automaticamente: Traefik (reverse proxy), Let's Encrypt SSL, deploy a partir do GitHub, logs e métricas básicas.

---

## Estrutura de pastas (monorepo pnpm)

```
poke-tcg/
├── apps/
│   ├── web/                    # Next.js app (Dockerfile + standalone build)
│   │   ├── app/                # App Router (pages, layouts, RSC)
│   │   │   ├── (auth)/         # Sign-in, magic link callback
│   │   │   ├── (app)/          # Área autenticada (dashboard, coleção, etc.)
│   │   │   ├── (public)/       # Detalhe de carta, perfil público
│   │   │   └── api/
│   │   │       └── trpc/[trpc] # tRPC handler
│   │   ├── components/         # UI components (shadcn-derived)
│   │   ├── lib/                # Utils, hooks, stores Zustand
│   │   ├── server/
│   │   │   ├── api/            # tRPC routers (collection, wishlist, search, ...)
│   │   │   ├── auth.ts         # Auth.js config
│   │   │   ├── db.ts           # Prisma client (singleton)
│   │   │   └── queue.ts        # BullMQ producers (enqueue jobs)
│   │   └── Dockerfile
│   └── worker/                 # BullMQ consumer (processo separado)
│       ├── src/
│       │   ├── index.ts        # Worker bootstrap (conecta Redis)
│       │   ├── jobs/
│       │   │   ├── sync-catalog.ts
│       │   │   ├── sync-prices.ts
│       │   │   └── scrape-liga.ts   # Fase 2
│       │   └── scheduler.ts    # Repeat jobs (cron-like via BullMQ)
│       └── Dockerfile
├── packages/
│   ├── db/                     # Schema Prisma + migrations + seed
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── src/index.ts        # Re-export PrismaClient + types
│   ├── types/                  # Tipos compartilhados (Zod schemas, DTOs)
│   └── queue/                  # Definição das queues + tipagem de jobs (compartilhado web ↔ worker)
├── docker/                     # Configurações de container
│   ├── docker-compose.yml      # Stack completa (importável no Dokploy)
│   └── docker-compose.dev.yml  # Variante pra dev local (sem build do web)
├── .specs/                     # tlc-spec-driven docs
├── docs/                       # Docs gerais (README, runbooks)
├── pnpm-workspace.yaml
├── package.json
└── tsconfig.base.json
```

**Por que `apps/worker` é separado:** BullMQ rodando dentro do processo Next.js mata a portabilidade serverless (e Dokploy ainda pode escalar `web` independentemente do `worker`). Compartilham apenas tipos via `packages/queue`.

---

## Modelo de dados — 7 entidades centrais

### Diagrama

```
┌─────────┐ 1─*  ┌─────────┐ 1─*  ┌──────────────┐ 1─*  ┌──────────────┐
│   Set   ├──────►  Card   ├──────► CardVariant  ├──────► UserCardCopy │
└─────────┘      └─────────┘      └──────┬───────┘      └──────┬───────┘
   │ parent                              │ 1─*                  │ *
   └─self-ref                            ▼                      │
                                ┌─────────────────┐             ▼
                                │ PriceSnapshot   │       ┌─────────┐
                                └─────────────────┘       │  User   │
                                                          └────┬────┘
                                                               │ 1─*
                                                               ▼
                                                     ┌──────────────────┐
                                                     │   WishlistItem   │
                                                     └──────────────────┘
```

### 1. `Set`

Coleção lançada numa região/idioma.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `code` | string | "obf", "sv3", "ces" |
| `name` | string | "Obsidian Flames" |
| `language` | enum | EN, PT, JA, ES, FR, DE, IT, KO, ZH |
| `region` | enum | US, EU, JP, BR, KR, CN, INTL |
| `release_date` | date | |
| `total_cards` | int | |
| `symbol_url` | string | |
| `logo_url` | string | |
| `external_ids` | json | `{ pokemontcg_io, tcgdex, ... }` |
| `parent_set_id` | cuid? | self-ref pra ligar set regional ao pai EN |

**Decisão:** cada lançamento regional é um Set separado. Charizard EN e Charizard JP vivem em Sets diferentes; `parent_set_id` permite "essa carta em todos os idiomas".

### 2. `Card`

Uma carta dentro de um Set.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `set_id` | cuid | FK → Set |
| `number` | string | "125/197" |
| `name` | string | no idioma do Set |
| `supertype` | enum | Pokémon, Trainer, Energy |
| `subtypes` | string[] | "Stage 2", "EX", "ex", "VMAX"... |
| `types` | string[] | "Fire", "Dragon"... |
| `hp` | int? | |
| `rarity` | enum | Common, Uncommon, Rare, Holo Rare, Double Rare, Ultra Rare, Illustration Rare, Special Illustration Rare, Hyper Rare... |
| `artist` | string? | |
| `flavor_text` | text? | |
| `image_small` | string | URL R2 |
| `image_large` | string | URL R2 |
| `pokedex_number` | int? | pra cross-linking entre idiomas |

**Índices necessários:** `(set_id, number)` único; `(name) trigram` pra busca; `pokedex_number` pra cross-idioma.

### 3. `CardVariant` ⚠️ chave do modelo

Tratamento físico específico de uma `Card`.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `card_id` | cuid | FK → Card |
| `treatment` | enum | normal, reverse_holo, holo, full_art, alt_art, special_illustration, gold, jumbo, stamped |
| `is_first_edition` | bool | só relevante em sets antigos |
| `finish` | enum? | matte, glossy, textured |
| `image_url_override` | string? | quando o tratamento muda a arte |

**Por quê separar de Card:** colecionador pode ter Charizard #125 normal **E** reverse holo — duas entradas distintas. Wishlist pode pedir só a variante "special illustration".

**Constraint:** `(card_id, treatment, is_first_edition)` único.

### 4. `PriceSnapshot` (append-only)

Histórico de preço por variante por fonte.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `card_variant_id` | cuid | FK → CardVariant |
| `source` | enum | tcgplayer, cardmarket, liga_pokemon, card_universe, cardrush, yuyutei |
| `currency` | enum | USD, EUR, BRL, JPY |
| `market` | numeric? | preço de mercado (TCGplayer) |
| `low` | numeric? | |
| `mid` | numeric? | |
| `high` | numeric? | |
| `captured_at` | timestamptz | |
| `raw_payload` | json | auditoria |

**Preço "atual"** = `MAX(captured_at)` por `(card_variant_id, source)`. View materializada `current_prices` é candidata se a busca ficar pesada.

**Índices:** `(card_variant_id, source, captured_at DESC)`.

### 5. `User`

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `email` | string | único |
| `name` | string? | |
| `username` | string? | único, pra `/u/{username}` |
| `avatar_url` | string? | |
| `preferred_language` | enum | default `pt-BR` |
| `preferred_currency` | enum | default `BRL` |
| `preferred_price_source` | enum | default `liga_pokemon` (com fallback TCGplayer) |
| `plan_tier` | enum | free, premium |
| `is_public` | bool | controla `/u/{username}` |
| `created_at` | timestamptz | |

**Tabelas auxiliares Auth.js:** `Account`, `Session`, `VerificationToken` (geradas pelo adapter Prisma).

### 6. `UserCardCopy`

Uma cópia que o usuário possui.

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `user_id` | cuid | FK → User |
| `card_variant_id` | cuid | FK → CardVariant |
| `quantity` | int | default 1 |
| `condition` | enum | NM, LP, MP, HP, DMG |
| `language_override` | enum? | quando difere da variante padrão (raro) |
| `is_graded` | bool | |
| `grade_company` | enum? | PSA, CGC, BGS |
| `grade_score` | numeric? | 1-10 |
| `acquired_at` | date? | |
| `acquired_price` | numeric? | |
| `acquired_currency` | enum? | |
| `for_trade` | bool | default false (Fase 4) |
| `notes` | text? | |
| `created_at` | timestamptz | |

**Granularidade:** uma cópia por linha quando condições/grades diferem; senão, `quantity` agrega. Decisão pragmática — quem quer rastrear cada cópia individual marca como graded.

### 7. `WishlistItem`

| Campo | Tipo | Nota |
|---|---|---|
| `id` | cuid | PK |
| `user_id` | cuid | FK → User |
| `card_variant_id` | cuid | FK → CardVariant |
| `priority` | enum | low, med, high |
| `accepts_any_variant` | bool | se true, match com qualquer CardVariant da mesma Card |
| `max_price` | numeric? | |
| `max_price_currency` | enum? | |
| `notes` | text? | |
| `created_at` | timestamptz | |

---

## Decisões técnicas-chave

### Sync do catálogo (pokemontcg.io)

Job diário BullMQ (repeat job) às 3am UTC, processado por `apps/worker`:

1. `GET /v2/sets?orderBy=-releaseDate` — pega sets novos/atualizados
2. Para cada set: `GET /v2/cards?q=set.id:<id>` — upsert Cards + CardVariants
3. Baixa imagens (small + large) → R2 com path `cards/{set_code}/{number}-{treatment}.{ext}`
4. `GET /v2/cards?q=tcgplayer.updatedAt:[<ontem> TO *]` — atualiza PriceSnapshots

**Volume esperado:** ~50–200 chamadas/dia. Bem dentro do rate free (20k/dia).

### Estratégia de imagens

**Mirror completo desde o dia 1.** ~5GB inicial no MinIO self-hosted, com **Cloudflare gratuito como CDN/proxy** na frente pra cache global e egress grátis.

- **Storage:** MinIO em VPS (Oracle Always Free recomendado: 4 ARM cores + 200GB grátis; ou Hetzner CX22 €4/mês como alternativa paga). Bucket `poke-tcg-cards` com policy `public-read` no objeto, acesso write via access keys.
- **Path:** `cards/{set_code}/{card_number}-{treatment}.webp` (mesmo path padrão S3-compatível)
- **CDN:** Cloudflare aponta `cdn.poketcg.com.br` → MinIO. Cache HTTP via `Cache-Control: public, max-age=31536000, immutable` (cartas não mudam de arte; se acontecer, rotaciono o path/hash).
- **Resize on-the-fly:** Cloudflare Images (free tier limitado) OU Bunny CDN Optimizer ($9.50/mês unlimited) — só liga quando precisar; antes disso geramos 2 tamanhos no upload (small ~245px, large ~734px) já no formato do pokemontcg.io.
- **Código:** SDK `@aws-sdk/client-s3` apontando pro endpoint MinIO (`endpoint`, `forcePathStyle: true`, `region: "us-east-1"` qualquer).
- **Backup:** rclone/mc agendado no VPS empurra snapshot semanal pro Backblaze B2 (free 10GB) ou para outro provedor — disaster recovery sem aumentar custo da rota quente.

### Busca cross-idioma

- Coluna `name_normalized` em `Card` (lowercased, accent-stripped via `unaccent`)
- Índice `gin` com `pg_trgm` em `name_normalized`
- Query: `name_normalized ILIKE %term%` + ordenação por `similarity(name_normalized, term)`
- Filtro padrão "idioma do usuário" via JOIN com `Set.language`
- Fase 2+: avaliar Meilisearch/Typesense se latência > 100ms ou volume > 50k cartas

### Cadastro guiado de carta avulsa (search-by-name-and-number)

Fluxo da feature "Adicionar carta" em Minha Coleção. Procedure tRPC dedicada que combina busca fuzzy de nome com filtro de número parcial, retornando candidatos com imagem pra escolha visual.

**Procedure:**

```ts
card.searchByNameAndNumber({
  name: string;                  // fuzzy match cross-idioma
  number?: string;               // "125" | "125/197" | "/197" | "SVI 125"
  setCode?: string;              // refina por set específico
  preferredLanguage?: Language;  // ordena, não filtra
}): Promise<CardSearchResult[]>  // max 20, com imagem_small
```

**Parser do número** (`packages/types/parseCardNumber.ts`):

| Input | Interpretação |
|---|---|
| `125` | `number ILIKE '125%' OR number ILIKE '125/%'` |
| `125/197` | `number = '125/197' OR number = '125'` (sets antigos vs novos) |
| `/197` | `number ILIKE '%/197'` (set com 197 cartas) |
| `SVI 125` | extrai `setCode='svi'` + `number='125'` |

**Query principal:**

```sql
SELECT
  c.id, c.name, c.number, c.image_small, c.rarity, c.artist,
  s.code AS set_code, s.name AS set_name, s.language, s.release_date,
  array_agg(json_build_object('id', v.id, 'treatment', v.treatment)) AS variants
FROM card c
JOIN set s ON s.id = c.set_id
LEFT JOIN card_variant v ON v.card_id = c.id
WHERE
  c.name_normalized % $1                                   -- pg_trgm match
  AND ($2::text IS NULL OR <number predicate from parser>)
  AND ($3::text IS NULL OR s.code = $3)
GROUP BY c.id, s.id
ORDER BY
  similarity(c.name_normalized, $1) DESC,
  (s.language = $4)::int DESC,        -- preferência primeiro
  s.release_date DESC,
  c.rarity_order DESC
LIMIT 20;
```

**Cliente:**

- Sheet/modal renderizado sobre a aba Coleção (sem mudar rota → mantém contexto)
- Inputs com debounce 200ms; chamada `useQuery` reativa
- Grid responsivo: 2 colunas mobile, 4 desktop; imagem `image_small` lazy-loaded
- Tap no card → step de confirmação (variante / quantidade / condição) → `userCard.add` → invalida queries da coleção e do set

**Edge cases:**

- 0 resultados → mostra dicas ("tente sem o número" / "verifique acentos") + botão "Reportar carta faltante" (vira tíquete no admin Fase 2)
- >20 resultados → "Mostrando os 20 mais prováveis. Refine o set." + dropdown de sets
- Carta tem só 1 variante → pula step de variante (vai direto pra quantidade/condição)
- Usuário já tem essa cópia → incrementa `quantity` em vez de criar nova linha

### Auth flow

1. Usuário escolhe magic link OU Google
2. Magic link: Resend envia e-mail → callback `/api/auth/callback/...`
3. Google: OAuth2 padrão
4. Sessão server-side (JWT em cookie httpOnly) lida em RSC via `auth()`
5. tRPC procedures usam middleware `protectedProcedure` que checa `ctx.session`

### Variáveis de ambiente (Fase 0)

Setadas via Dokploy UI (e propagadas pros containers que precisam).

```
# Postgres
DATABASE_URL=                # postgresql://user:pass@postgres:5432/poketcg
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=                 # poketcg

# Redis (BullMQ + cache)
REDIS_URL=                   # redis://redis:6379

# Auth
NEXTAUTH_SECRET=             # gerado (openssl rand -base64 32)
NEXTAUTH_URL=                # https://poketcg.com.br
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=              # magic link + notificações

# MinIO
MINIO_ENDPOINT=              # http://minio:9000 (acesso interno)
MINIO_PUBLIC_URL=            # https://cdn.poketcg.com.br (acesso público)
MINIO_ACCESS_KEY=
MINIO_SECRET_KEY=
MINIO_BUCKET=                # poke-tcg-cards
MINIO_REGION=                # qualquer, ex: us-east-1

# Externos
POKEMONTCG_IO_API_KEY=       # opcional, rate maior
```

**Hostnames internos (`postgres`, `redis`, `minio`)** vêm da rede Docker — Dokploy cria uma rede compartilhada na stack.

---

## Custo estimado

Tudo num único VPS gerenciado por Dokploy.

| Camada | Onde | MVP | 10k usuários ativos |
|---|---|---|---|
| VPS (app + worker + Postgres + Redis + MinIO) | À escolha (Hetzner CAX21, Oracle Free, etc.) | R$ 25–80/mês ou $0 (Oracle Free) | R$ 80–250/mês (VPS maior) |
| E-mail | Resend | $0 (Free 3k/mês) | $20/mês (50k) |
| Backup | Backblaze B2 | $0 (Free 10GB) | ~$1/mês |
| Domínio | Registro.br | R$ 40/ano | R$ 40/ano |
| CDN/DNS | Cloudflare Free | $0 | $0 |
| **Total** | | **R$ 0–80/mês** | **R$ 200–400/mês** |

**Quando partir o VPS:** quando uma das camadas (Postgres mais provável) virar gargalo. Migração natural: Postgres pra serviço managed (Neon/Supabase) sem mudar código (só `DATABASE_URL`).

---

## Pontos a revisitar

- **PgBouncer / connection pooling:** Neon serverless lida bem, mas se Next.js Edge runtime entrar na jogada, revisitar
- **Pricing model do premium:** definir antes de Fase 2 (limites de wishlist, scan IA, histórico longo, sem ads)
- **Internacionalização da UI:** PT-BR sempre + EN no roadmap; `next-intl` desde Fase 1 facilita
- **Telemetria:** decidir PostHog vs Plausible vs Vercel Analytics — antes de lançar beta
- **Backup do DB:** Neon faz snapshots, mas validar política de retenção; export mensal pro R2 se quiser segurança extra
- **DPA + LGPD:** documento formal antes de qualquer feature social (Fase 4)
