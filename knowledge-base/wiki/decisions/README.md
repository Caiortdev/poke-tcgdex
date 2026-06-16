# Decisions (ADRs)

Architecture Decision Records numerados (`NNN-titulo-em-kebab-case.md`). Cada ADR registra uma decisão importante de arquitetura, suas alternativas consideradas e consequências.

## ADRs

- [001 — Foco em SaaS público brasileiro](./001-foco-saas-publico-br.md)
- [002 — Diferencial PT-BR + modo booster + multi-região](./002-diferencial-ptbr-modo-booster.md)
- [003 — Stack Next.js + tRPC + Prisma](./003-stack-nextjs-trpc-prisma.md)
- [004 — Postgres self-hosted em container](./004-postgres-self-hosted.md)
- [005 — MinIO como storage de imagens](./005-minio-storage.md)
- [006 — Deploy via Docker Compose + Dokploy](./006-deploy-docker-dokploy.md)
- [007 — BullMQ + Redis pra background jobs](./007-bullmq-jobs.md)
- [008 — Wishlist por CardVariant com flag accepts_any_variant](./008-wishlist-por-variant.md)
- [009 — Cada set regional é entidade separada](./009-set-regional-separado.md)
- [010 — CardVariant separado de Card](./010-cardvariant-separado.md)
- [011 — Coleções (Sets do TCG) como navegação de primeira classe](./011-colecoes-navegacao-de-primeira-classe.md)
- [012 — Catálogo via TCGdex; preços via pokemontcg.io (híbrido)](./012-tcgdex-pokemontcg-hibrido.md)

## Como criar um ADR novo

Use a skill [criar-adr](../../.claude/skills/criar-adr/SKILL.md).

Template: [000-template.md](./000-template.md)
