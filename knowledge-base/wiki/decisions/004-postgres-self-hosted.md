---
title: ADR-004 — Postgres self-hosted em container
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-004: Postgres self-hosted em container

## Contexto

O projeto precisa de DB relacional (relações ricas entre Set/Card/Variant/User/Copy/Wishlist), full-text cross-idioma via `pg_trgm` + `unaccent`, e JSON pra payloads de auditoria. Inicialmente considerado **Neon Postgres** (serverless, branching por PR). Posteriormente decidido sair do modelo serverless e ir all-in em Docker Compose self-hosted.

## Decisão

**Postgres 16 (alpine) num container Docker**, gerenciado pelo Dokploy, com volume persistente `pg_data`.

## Alternativas consideradas

- **Neon (managed):** free tier generoso, branching automático, backup gratuito. **Trade-off:** dependência externa, latência (Neon US/EU), e fica fora do modelo "tudo no VPS".
- **Supabase:** DB + auth + storage juntos. **Trade-off:** acoplamento total à Supabase; só vale se for usar tudo.
- **MySQL/MariaDB:** menos features (sem `pg_trgm` nativo). Não-escolhido.
- **MongoDB:** relações ricas exigem JOINs reais. Não-escolhido.
- **SQLite/Turso:** ótimo pra começar; full-text multi-idioma é mais limitado. Não-escolhido pra produção SaaS.

## Consequências

- ✅ Custo zero adicional (já tem VPS)
- ✅ Controle total — `pg_trgm`, `unaccent`, extensões customizadas
- ✅ Backup via `pg_dump` cron pro Backblaze B2 (free 10GB)
- ✅ Migração futura pra managed (Neon/Supabase) é trivial: só mudar `DATABASE_URL`
- ⚠️ Responsabilidade de ops: tuning, backup, monitoring, upgrades
- ⚠️ Sem branching automático por PR (compensa com migrations bem feitas + db de staging)
- 🔗 Backup + restore documentado em `docs/runbooks/backup-restore.md` (a criar na Fase 0)

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção 9
- [wiki/core/arquitetura.md](../core/arquitetura.md)
- [ADR-006 — Deploy via Docker Compose + Dokploy](./006-deploy-docker-dokploy.md)
