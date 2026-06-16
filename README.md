# poke-tcg

Pokédex de cartas Pokémon TCG focada no colecionador brasileiro. Cadastra qualquer carta de qualquer região, com preço no mercado correto, e tem o cadastro mais rápido do mercado (modo booster).

## Estrutura

```
poke-tcg/
├── apps/
│   ├── web/                # Next.js 15 (App Router + RSC + tRPC)
│   └── worker/             # BullMQ consumer (jobs em processo separado)
├── packages/
│   ├── db/                 # Prisma schema + client + migrations
│   ├── types/              # Zod schemas + DTOs compartilhados
│   └── queue/              # Tipagem das filas BullMQ (web ↔ worker)
├── docker/
│   ├── docker-compose.yml      # Stack completa (importável no Dokploy)
│   └── docker-compose.dev.yml  # Postgres + Redis + MinIO pra dev local
└── knowledge-base/         # Wiki + ADRs + skills (Karpathy-style)
```

## Setup local

**Pré-requisitos:** Node ≥ 22, pnpm ≥ 9, Docker.

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar env
cp .env.example .env
# (edite .env — pelo menos NEXTAUTH_SECRET via `openssl rand -base64 32`)

# 3. Subir serviços de infra (Postgres + Redis + MinIO)
pnpm docker:up

# 4. Migrar DB + aplicar índices pg_trgm
pnpm db:setup
# (alias de: pnpm db:migrate && pnpm db:trgm)

# 5. (opcional) abrir Prisma Studio
pnpm db:studio

# 6. Rodar web + worker em paralelo
pnpm dev

# 7. Disparar sync inicial do catálogo (TCGdex → DB + MinIO)
# Em outro terminal, enquanto worker está rodando:
curl -X POST http://localhost:3000/api/dev/trigger-sync
# (só funciona em NODE_ENV=development; produção retorna 404)

# Opcional — sincronizar set específico:
# curl -X POST http://localhost:3000/api/dev/trigger-sync \
#   -H "content-type: application/json" \
#   -d '{"languages":["en","pt-br"],"setCodes":["sv3pt5"]}'
```

App roda em `http://localhost:3000`, MinIO console em `http://localhost:9001`.

## Documentação

Tudo o que importa (vision, modelo de dados, decisões, fluxos) está em
[`knowledge-base/wiki/`](./knowledge-base/wiki/). Comece por
[`overview.md`](./knowledge-base/wiki/overview.md) e [`index.md`](./knowledge-base/wiki/index.md).

ADRs (decisões arquiteturais) em [`knowledge-base/wiki/decisions/`](./knowledge-base/wiki/decisions/).

## Stack

Next.js 15 + tRPC + Prisma + Postgres 16 + Redis 7 + MinIO + BullMQ + Auth.js v5,
deploy em Docker Compose via Dokploy. Detalhes em
[`stack-tecnico.md`](./knowledge-base/wiki/core/stack-tecnico.md).
