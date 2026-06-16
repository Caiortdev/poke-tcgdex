---
title: ADR-006 — Deploy via Docker Compose + Dokploy
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-006: Deploy via Docker Compose + Dokploy

## Contexto

Stack inicialmente planejada usava serviços managed (Vercel, Neon, Upstash, Inngest, Cloudflare R2). Usuário decidiu sair desse modelo e ir all-in em self-hosted num único VPS, via Docker Compose.

Pra simplificar reverse proxy, SSL e deploy automático, foi escolhido o **Dokploy** — PaaS open-source que orquestra containers em cima do Docker + Traefik.

## Decisão

**Docker Compose** definindo 5 serviços (`web`, `worker`, `postgres`, `redis`, `minio`), gerenciado por **Dokploy** instalado no VPS. Deploy contínuo a partir do repositório GitHub.

## Alternativas consideradas

- **Vercel + serviços managed:** velocidade e zero ops, mas fragmenta o stack em N vendors e quebra o modelo "tudo num lugar só".
- **Docker Compose puro + Caddy/Nginx manual:** controle total, mas trabalhoso (configurar SSL, deploy via SSH, rotação de logs etc.).
- **Coolify:** alternativa direta ao Dokploy; ambos rodam Traefik por baixo. Escolha por preferência do usuário.
- **Kubernetes:** overkill pro MVP solo.
- **PM2 + reverse proxy manual:** sem containers, perde portabilidade.

## Consequências

- ✅ Custo previsível (1 VPS, R$ 25–80/mês)
- ✅ Controle total — fim do vendor lock-in
- ✅ Dokploy automatiza Traefik + Let's Encrypt + deploy do Git
- ✅ Stack inteira documentada em `docker/docker-compose.yml` (importável)
- ⚠️ Ops: monitoring, backups, upgrades de imagens, segurança do VPS
- ⚠️ Sem edge network (latência maior fora da região do VPS)
- ⚠️ Sem branching automático de DB por PR (compensa com staging)
- 🔗 Backup automatizado obrigatório ([ADR-004](./004-postgres-self-hosted.md))

## Estrutura no repo

```
docker/
├── docker-compose.yml      # Stack completa (importável no Dokploy)
└── docker-compose.dev.yml  # Variante dev local
```

Variáveis de ambiente são setadas via Dokploy UI e propagadas pros containers. Hostnames internos (`postgres`, `redis`, `minio`) resolvem via rede Docker.

## Referências

- [raw/sessao-planejamento-inicial.md](../../raw/sessao-planejamento-inicial.md) — seção 9
- [wiki/core/arquitetura.md](../core/arquitetura.md)
- [Dokploy docs](https://dokploy.com/)
