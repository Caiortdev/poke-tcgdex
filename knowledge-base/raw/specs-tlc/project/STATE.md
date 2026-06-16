# STATE

Memória persistente do projeto. Atualizar quando algo muda.

**Última atualização:** 2026-06-15
**Foco atual:** Planejamento concluído — pronto pra Fase 0 (Fundação) ou pra detalhar Feature Spec do Modo Booster.

---

## Decisões travadas

### Produto

- **Diferencial confirmado:** PT-BR + Modo booster + multi-região, com foto/IA reservada pra Fase 3
- **Público:** SaaS público brasileiro (free tier robusto + premium futuro)
- **Fonte de dados Fase 1:** pokemontcg.io (EN + EU grátis); BR via scraping na Fase 2; JP em fase futura

### Produto — fluxos

- **Cadastro guiado de carta avulsa em Minha Coleção:** botão "+ Adicionar carta" → sheet/modal com nome + número (formatos flexíveis: `125`, `125/197`, `/197`, `SVI 125`) → endpoint tRPC `card.searchByNameAndNumber` que retorna até 20 candidatos com imagem pré-renderizada → usuário escolhe visualmente → step de variante/quantidade/condição → adiciona à coleção. Detalhado em ARCHITECTURE.md ("Cadastro guiado de carta avulsa").
  - **Por que importa:** grid visual de candidatos é o diferencial vs cadastro tradicional (lista de texto). Reduz ambiguidade em cartas com nome comum tipo "Pikachu".

### Modelo de dados

- **Wishlist por `CardVariant`** com flag `accepts_any_variant` para casos amplos
- **Cada lançamento regional é um Set separado**, ligado via `parent_set_id` (set PT aponta pro pai EN). Charizard EN e Charizard JP são Cards diferentes em Sets diferentes.
- **`CardVariant` separado de `Card`** pra tratar treatments (normal / reverse holo / etc.) — mesma carta com tratamentos diferentes vira entradas distintas na coleção do usuário
- **`PriceSnapshot` é append-only** — pega `MAX(captured_at)` por (variant, source) pra preço atual; gráfico de histórico vem de graça
- **Busca cross-idioma** ligada por padrão, com filtro "meu idioma" como toggle visível

### Fora do MVP (Fase 1)

- Produtos selados (booster boxes, ETBs)
- Cartas customizadas/manuais (não-catalogadas)
- Entidades de Deck no schema
- Coleções nomeadas (ex: "meus charizards") — fácil adicionar depois via tabela `Collection`
- Mobile nativo
- Preços em BRL via scraping (Fase 2)

### Stack

- **Frontend:** Next.js 15 App Router + React 19 + TypeScript estrito (build standalone)
- **API:** tRPC (sem REST por enquanto; quando precisar, adiciono `trpc-openapi` ou Hono ao lado)
- **Banco:** Postgres 16 self-hosted em container Docker
- **ORM:** Prisma (escolhido pela DX/Studio sobre Drizzle)
- **Auth:** Auth.js v5 (NextAuth) com magic link + Google
- **Storage de imagens:** MinIO self-hosted (S3-compatível) atrás de Cloudflare CDN gratuito. Mirror completo desde o dia 1 (~5GB). Backup semanal pra Backblaze B2 free.
- **Jobs:** **BullMQ + Redis**, com worker rodando como processo separado (`apps/worker`). Repeat jobs do BullMQ substituem cron/Inngest.
- **Cache:** Redis 7 (mesmo do BullMQ, com namespaces separados)
- **Deploy:** Docker Compose em **VPS gerenciado por Dokploy** (PaaS self-hosted — cuida de Traefik reverse proxy, SSL Let's Encrypt, deploy a partir do GitHub). VPS específico fica a critério do usuário.
- **E-mail:** Resend (único serviço externo mantido — SMTP self-host quebra deliverability)
- **Estrutura:** monorepo pnpm (`apps/web` + `apps/worker` + `packages/{db,types,queue}` + `docker/`)
- **PWA via next-pwa**; mobile nativo só se PWA não bastar (Fase 5 opcional)

### Não escolhidos (e por quê)

- ~~Clerk~~ — pago acima de 10k MAU, mata margem
- ~~Supabase Auth~~ — só se for all-in em Supabase; preferi Neon + Auth.js separados
- ~~MongoDB~~ — relações ricas, ruim sem JOINs
- ~~Vite + Express separados~~ — perde SEO; SEO de detalhe da carta importa
- ~~REST puro~~ — sem clients externos hoje, tRPC ganha em velocidade
- ~~Drizzle~~ — válido, mas Prisma acelera mais o MVP
- ~~Cloudflare R2~~ — substituído por MinIO self-hosted por preferência do usuário; ganha controle/autonomia, custa ops mínimo
- ~~Vercel + Neon + Upstash + Inngest (todos managed)~~ — substituídos por **Docker Compose num único VPS via Dokploy** por preferência do usuário; custo previsível, controle total, aprende-se ops
- ~~Inngest~~ — substituído por **BullMQ + Redis** (Redis já está rodando; sem container/serviço extra)
- ~~Caddy manual~~ — Dokploy já vem com Traefik + Let's Encrypt automáticos

---

## Riscos conhecidos

| Risco | Fase | Mitigação |
|---|---|---|
| Scraping Liga Pokémon quebrar (HTML muda) | 2 | Monitoring com alerta; fallback Card Universe; admin tool de matching manual |
| pokemontcg.io rate-limit (20k/dia free) | 1 | Sync diferencial, cache local agressivo; mirror local serve queries |
| Concorrentes (Collectr, TCG Collector) entrarem em PT-BR | qualquer | Defender via velocidade de cadastro + preço BR real; comunidade local |
| Trade matching morrer sem massa | 4 | Gate de >2k usuários ativos antes de lançar |
| Custo de IA (Claude Vision) explodir no free tier | 3 | Tier híbrido: on-device primeiro, IA premium como upsell |
| LGPD em features sociais | 4 | Preparar política e DPA antes de qualquer feature pública social |

---

## Preferências do usuário

- **Idioma de trabalho:** pt-BR
- **Estilo de planejamento:** iterativo com decisões abertas explícitas; user prefere decidir as grandes (diferencial, stack) e aceitar recomendação nas pequenas
- **Ambição:** SaaS público de verdade, não hobby; preocupação genuína com diferenciação vs Collectr/TCG Collector
- **Modelo:** sem confirmar agora; usar Opus 4.7 (atual) pra planejamento e arquitetura; tarefas leves (status, validação) ficam melhor em Sonnet/Haiku quando começarmos execução

---

## Blockers

Nenhum no momento. Próximas dependências externas (não-blockers, mas precisam ser providenciadas antes de Fase 0):

- [ ] **VPS** (escolha do usuário) com Dokploy instalado
- [ ] Conta Cloudflare (DNS + CDN free)
- [ ] Backblaze B2 (free 10GB, pra backup pg_dump + MinIO)
- [ ] Conta Resend (e-mail transacional)
- [ ] App Google OAuth (Console Cloud)
- [ ] API key pokemontcg.io (free, opcional pra rate maior)
- [ ] Domínio (registro.br ou similar) + DNS apontado pro VPS via Cloudflare
- [ ] GitHub repo conectado ao Dokploy pra deploy contínuo

---

## Lições aprendidas

(Vazio — vai sendo preenchido durante execução.)

---

## Ideias adiadas (não esquecer)

- **Modo "abri ETB"**: extensão do Modo Booster pra cadastrar 8 boosters de uma vez
- **Comparador de coleções**: "minha vs do meu amigo, o que falta pra cada um"
- **Notificação push de carta nova** (set anunciado) — depende de Fase 5 ou web push
- **Sistema de "esperando lançamento"** em wishlist pra cartas anunciadas mas não lançadas
- **Importação de coleção de outros apps** (Collectr CSV, TCG Collector CSV) — atrair usuários migrando
- **Bot Discord** que consulta sua coleção no servidor
- **Tracking de pull rates** em boosters abertos (estatística agregada → conteúdo viral)

---

## Próximos passos sugeridos

1. **Provisionar contas externas** (Vercel, Neon, Cloudflare, Inngest, Resend) — checklist em Blockers
2. **Iniciar Fase 0 — Fundação** (~5 pts). Usar o skill `tlc-spec-driven` em modo "Specify" pra detalhar primeira feature (sugestão: começar pelo scaffolding e schema, depois ir pro Modo Booster como primeira feature Large)
3. **Modo Booster como primeira feature 'specada' formalmente** — é a feature-bandeira, merece spec + design + tasks completos antes de codar
