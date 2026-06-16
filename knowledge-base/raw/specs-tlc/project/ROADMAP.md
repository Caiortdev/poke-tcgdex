# Roadmap

**Current Milestone:** Fase 0 — Fundação
**Status:** Planning

> **Unidade de esforço:** 1 ponto ≈ 1 dia focado (~3h) de 1 dev experiente. Tempo absoluto = pontos / ritmo do dev.

---

## Fase 0 — Fundação — PLANNED *(7 pts)*

**Goal:** esqueleto técnico rodando no VPS com Dokploy, sem feature de produto ainda.
**Critério de saída:** consigo acessar `https://poketcg.com.br`, logar, ver "Hello {user}", e o DB tem ≥5 sets do pokemontcg.io populados.

### Features

**Setup monorepo + scaffolding** — PLANNED *(1 pt)*

- Monorepo pnpm workspaces (`apps/web` + `apps/worker` + `packages/{db,types,queue}`)
- Next.js 15 (App Router) + React 19 + TypeScript estrito
- Tailwind 4 + shadcn/ui inicializado
- `apps/worker` com Node.js + BullMQ stub

**Docker Compose + Dokploy setup** — PLANNED *(1.5 pts)*

- Dockerfile multi-stage pros `apps/web` e `apps/worker` (Node 22 + pnpm + standalone)
- `docker/docker-compose.yml` com 5 serviços: web, worker, postgres, redis, minio
- `docker/docker-compose.dev.yml` pra dev local (sem build do web)
- Provisão do VPS + Dokploy instalado
- Deploy inicial via Dokploy a partir do repo GitHub
- DNS Cloudflare apontando `poketcg.com.br` + `cdn.poketcg.com.br` pro VPS
- SSL Let's Encrypt automático via Dokploy

**Postgres + Prisma + schema inicial** — PLANNED *(1 pt)*

- Container Postgres 16 com volume persistente
- Prisma schema com as 7 entidades (Set, Card, CardVariant, PriceSnapshot, User, UserCardCopy, WishlistItem)
- Migração inicial + Prisma Studio funcional via SSH tunnel pra dev

**Redis + BullMQ stub** — PLANNED *(0.5 pt)*

- Container Redis 7 com volume
- Pacote `packages/queue` com tipagem das filas
- 1 job de teste end-to-end (web enfileira → worker consome → log)

**MinIO inicial** — PLANNED *(0.5 pt)*

- Container MinIO com volume
- Bucket `poke-tcg-cards` criado via script de setup
- Policy public-read; access keys salvas no Dokploy

**Auth.js v5** — PLANNED *(1 pt)*

- Magic link (Resend free tier)
- Google OAuth
- Adapter Prisma + sessão server-side em RSC

**tRPC setup** — PLANNED *(0.5 pt)*

- Router base com `user.me` (procedure de exemplo)
- Cliente integrado com TanStack Query

**Sync inicial do catálogo** — PLANNED *(1 pt)*

- Job BullMQ one-off que popula 5 sets recentes do pokemontcg.io
- Imagens ainda vindo direto do CDN deles (mirror completo entra na Fase 1)

**Backup automático** — PLANNED *(0.5 pt)* — *gate Fase 0*

- Cron `pg_dump` diário → Backblaze B2 via rclone
- `mc mirror` semanal MinIO → B2 (snapshot)
- Documentado em `docs/runbooks/backup-restore.md`

---

## Fase 1 — MVP — PLANNED *(24 pts)*

**Goal:** colecionador brasileiro consegue cadastrar e gerir sua coleção end-to-end usando catálogo global do pokemontcg.io.
**Critério de saída:** em <1 minuto, cadastro todas as 11 cartas de um booster recém-aberto e vejo isso refletido no progresso do set.

### Features

**Onboarding (3 passos)** — PLANNED *(1 pt)*

- Idioma de coleção principal
- Quais sets trackear (últimos 3 ou todos)
- Skip de import (placeholder pra Fase 2+)

**Dashboard** — PLANNED *(1.5 pts)*

- Resumo: total de cartas, valor estimado, sets em progresso
- Atalhos: Modo Booster, Busca, Coleção

**Busca global cross-idioma** — PLANNED *(2 pts)*

- Autocomplete via tRPC + pg_trgm/tsvector
- Filtro padrão "meu idioma" ligado, opção de ver todos
- Match por nome, número e set code

**Detalhe da carta** — PLANNED *(2 pts)*

- Imagem grande, infos completas
- Preços por fonte (USD TCGplayer, EUR Cardmarket)
- Variantes (normal, reverse holo, etc.)
- Botões +Coleção e +Wishlist
- Indicador "Você tem: Nx normal NM"

**⭐ Modo Booster** — PLANNED *(4 pts)*

- Escolha de set (lista visual com símbolo)
- Escolha de idioma (default = preferência do user)
- Grid de cartas ordenado por raridade desc
- Tap simples = +1 normal; toque longo = menu (variante, condição, +5)
- Toggle "presumir reverse holo em 1 carta"
- Botão flutuante "Confirmar N cartas" com contagem
- Feedback haptic/sonoro
- Resumo final com valor estimado

**Minha Coleção — modo "Por Set"** — PLANNED *(3 pts)*

- Lista de sets com barra de progresso (X/Y cartas)
- Grid com cartas faltantes como placeholders cinza
- Filtros: meus sets, completos, em progresso, vazios

**Minha Coleção — modo "Lista" + filtros** — PLANNED *(1.5 pts)*

- Tabela com sort/filtro (nome, set, raridade, qty, condição, valor)
- Export CSV

**Adicionar carta avulsa (cadastro guiado)** — PLANNED *(2 pts)*

- Botão "+ Adicionar carta" no header de Minha Coleção (e FAB no mobile)
- Sheet/modal com inputs: nome (autocomplete), número (`125`, `125/197`, `/197`, `SVI 125`), idioma (default = preferência), set (opcional)
- Endpoint tRPC `card.searchByNameAndNumber` — match fuzzy cross-idioma, número parcial, ordenado por idioma preferido + recência + raridade
- Grid de candidatos **pré-renderizados** com imagem (essa é a inovação vs concorrentes — usuário identifica visualmente)
- Step de confirmação: variante (normal/reverse/holo), quantidade, condição
- Toast de sucesso com progresso atualizado do set
- "Não encontrou?" — refinar set ou reportar carta faltante (Fase 2 vira tíquete)

**Wishlist** — PLANNED *(2 pts)*

- Adicionar/remover via detalhe da carta
- Prioridade (alta/média/baixa) com filtro visual
- `max_price` em moeda configurável
- Flag `accepts_any_variant` no item

**Sync diário do catálogo (BullMQ repeat)** — PLANNED *(1 pt)*

- Repeat job 3am UTC: pega sets novos/atualizados, upsert Card/CardVariant
- Tratamento de rate limit
- Métricas básicas (Bull Board admin opcional)

**Sync diário de preços (BullMQ repeat)** — PLANNED *(1.5 pts)*

- Cards com `tcgplayer.updatedAt` recente → upsert PriceSnapshot
- TCGplayer + Cardmarket

**Mirror de imagens no R2** — PLANNED *(1.5 pts)*

- Backfill inicial (~5GB) de small + large
- Sync incremental no job de catálogo
- URLs servidas via Cloudflare com resize on-the-fly

**Settings** — PLANNED *(1 pt)*

- Idioma preferido (carta + UI)
- Moeda preferida
- Fonte de preço preferida
- Gerenciar conta (e-mail, OAuth conectados)

---

## Fase 2 — Diferencial BR — PLANNED *(14 pts)*

**Goal:** preço em real vindo de lojas brasileiras; produto "brasileiro de verdade".
**Critério de saída:** carta da minha coleção tem preço em R$ próximo ao real, atualizado nas últimas 24h, e um amigo consegue ver minha coleção via link público.

### Features

**Scraper Liga Pokémon** — PLANNED *(4 pts)*

- Playwright headless + contorno básico de Cloudflare
- Pipeline: lista cartas vendidas → casa com CardVariant → snapshot
- Monitoring: alerta se rendimento cair drasticamente

**Scraper Card Universe (fallback)** — PLANNED *(2 pts)*

- Mesma estrutura do anterior, como fallback de cobertura

**Pipeline de match variante** — PLANNED *(2.5 pts)*

- Heurística: número + set + treatment + idioma
- Fallback manual: admin tool pra revisar não-casados
- Logs estruturados pra auditoria

**Câmbio diário (Banco Central API)** — PLANNED *(0.5 pt)*

- Job pega USD/EUR/JPY → BRL e cacheia
- Permite mostrar preços convertidos quando não há fonte BR

**Histórico de preço** — PLANNED *(1.5 pts)*

- Gráfico simples (últimos 90 dias) no detalhe da carta
- Agregação por dia (low/mid/high)

**Página pública da coleção** — PLANNED *(1.5 pts)*

- `/u/{username}` opt-in
- OG image dinâmico com algumas cartas destacadas
- SEO básico (cartas individuais já são indexáveis via detalhe)

**Notificação "preço caiu"** — PLANNED *(0.5 pt)*

- Job diário compara wishlist × snapshot do dia
- E-mail via Resend se preço atual < `max_price`

**Detecção de match (admin)** — PLANNED *(1.5 pts)*

- Dashboard admin pra revisar matches pendentes
- Aprovar/rejeitar manualmente

---

## Fase 3 — Cadastro por foto / IA — PLANNED *(18 pts)*

**Goal:** "tira foto, carta cadastrada" — feature mágica que diferencia.
**Critério de saída:** cadastro 50 cartas em 5 minutos via câmera, 90%+ precisão; modo scan rápido funcional.

### Features

**Upload de foto (web/mobile)** — PLANNED *(1.5 pts)*
**Pipeline: detectar borda, cortar, normalizar** — PLANNED *(2 pts)*
**OCR de nome + número** — PLANNED *(3 pts)* — Tesseract on-device + opção cloud
**Matching com catálogo** — PLANNED *(2.5 pts)* — set + número → candidatos
**Detecção de variante (holo/reverse/foil)** — PLANNED *(4 pts)* — análise de pixel
**Tela de confirmação** — PLANNED *(1.5 pts)* — top-3 candidatos pra usuário escolher
**Modo "scan rápido"** — PLANNED *(2 pts)* — sequência sem confirmar cada
**Limites por plano** — PLANNED *(0.5 pt)* — free 10/dia, premium ilimitado
**Telemetria opt-in** — PLANNED *(1 pt)* — pra melhorar modelo

**Decisão técnica chave:** híbrido — on-device tenta primeiro; se confiança <70%, oferece "IA premium" (Claude Vision) como upsell. Mantém custo baixo no free tier.

---

## Fase 4 — Social + Trade matching — PLANNED *(25 pts)*

**Goal:** efeito de rede; usuários atraem usuários.
**Critério de saída:** consigo achar match de trade na minha cidade, propor troca e completar.

**⚠️ Gate de entrada:** **só lançar com >2k usuários ativos**. Trade sem volume morre. Pode ficar planejado por meses se a base não chegar lá.

### Features

**Perfil público completo + seguir** — PLANNED *(2 pts)*
**Feed de abertura de booster** — PLANNED *(2 pts)*
**Marcar UserCardCopy como `for_trade`** — PLANNED *(0.5 pt)*
**Trade matcher** — PLANNED *(4 pts)* — minha wishlist × `for_trade` de outros
**Filtro geográfico (CEP/cidade)** — PLANNED *(2 pts)* — diferencial BR
**Chat 1-1** — PLANNED *(4 pts)*
**Sistema de reputação** — PLANNED *(3 pts)* — estrelas pós-trade
**Proposta de trade estruturada** — PLANNED *(3 pts)*
**Moderação básica** — PLANNED *(2.5 pts)*
**Termos de uso + LGPD + privacidade** — PLANNED *(2 pts)*

---

## Fase 5 — Mobile nativo (opcional) — PLANNED *(20 pts)*

**Goal:** só se PWA não bastar (câmera limitada, push notifications iOS, performance).
**Gate:** decisão por métrica, não cronograma — disparada se ≥10k usuários ativos e relatórios consistentes de limitação do PWA.

### Features

- App Expo (React Native) reutilizando `packages/types`
- Câmera nativa pra Fase 3 melhorada
- Push notifications reais (iOS PWA é limitado)
- Publicação App Store / Play Store

---

## Future Considerations

- **Decklists + validador de formato** (Standard, Expanded) — depende de demanda
- **Sets de Japão / Coreia / China** com preços nativos
- **Produtos selados** (booster boxes, ETBs, blisters) com tracking de "abertos"
- **Marketplace** (compra/venda direta, não só trade) — risco regulatório alto
- **Integrações** (Discord bot, importação de outras pokédex, exportação pra TCGplayer)
- **Eventos / torneios** (ligas locais, registro de partidas)
- **Internacionalização da UI** além de PT-BR/EN (ES, JP)
