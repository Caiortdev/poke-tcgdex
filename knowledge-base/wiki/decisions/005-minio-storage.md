---
title: ADR-005 — MinIO como storage de imagens
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-005: MinIO como storage de imagens

## Contexto

O catálogo do pokemontcg.io tem ~10k+ cartas com imagens em 2 tamanhos (~5GB total). Servir direto do CDN deles é frágil (rate-limit, latência variável, refém de mudanças deles). Mirror local é necessário.

Inicialmente considerado **Cloudflare R2** (egress grátis, pago por storage). Trocado por MinIO self-hosted por preferência do usuário (controle, autonomia, custo previsível).

## Decisão

**MinIO** (S3-compatible) rodando em container Docker no mesmo VPS, com volume persistente `minio_data`, atrás de **Cloudflare gratuito como CDN/proxy** (`cdn.poketcg.com.br`).

## Alternativas consideradas

- **Cloudflare R2:** egress grátis, pago por storage. ~$1/mês no MVP. **Trade-off:** dependência da Cloudflare; custos podem variar.
- **AWS S3:** padrão da indústria; egress caro (~$0.09/GB).
- **Backblaze B2 (read-only direto):** barato, mas latência maior; menos integrações.
- **Servir do pokemontcg.io direto:** frágil, sem controle.

## Consequências

- ✅ Total autonomia (você dono dos dados)
- ✅ Custo previsível (já incluído no VPS)
- ✅ API S3-compatible — código usa `@aws-sdk/client-s3` normalmente
- ✅ Cloudflare gratuito na frente resolve egress + DDoS + cache global
- ⚠️ Ops: backup do bucket (`mc mirror` semanal pra B2 free), monitoring
- ⚠️ Banda do VPS limitada — Cloudflare CDN é obrigatório, não opcional
- 🔗 Backup pra Backblaze B2 free (10GB) via cron

## Configuração

- Bucket: `poke-tcg-cards`
- Policy: `public-read` nos objetos (imagens públicas)
- Path padrão: `cards/{set_code}/{card_number}-{treatment}.webp`
- Tamanhos pré-gerados no sync: small (~245px) e large (~734px)
- Cache HTTP: `public, max-age=31536000, immutable` (cartas não mudam)

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção 9
- [wiki/core/arquitetura.md](../core/arquitetura.md) — Estratégia de imagens
