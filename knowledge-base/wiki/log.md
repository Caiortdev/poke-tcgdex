# Log

Append-only, cronológico. Cada entrada começa com `## [YYYY-MM-DD HH:MM] <op> | <resumo>` pra ser greppável. Operações: `ingest`, `query`, `lint`, `synthesize`, `skill`, `note`, `init`.

---

## [2026-06-15 00:00] init | knowledge base inicializada

- Estrutura de diretórios criada (`CLAUDE.md`, `README.md`, `raw/`, `wiki/`, `.claude/skills/`)
- `CLAUDE.md` configurado com contexto completo do projeto (já existia conhecimento prévio)
- Skills iniciais criadas: [criar-adr](../.claude/skills/criar-adr/SKILL.md), [documentar-bug](../.claude/skills/documentar-bug/SKILL.md)
- Templates criados: [decisions/000-template.md](./decisions/000-template.md), [clipping/000-template.md](./clipping/000-template.md)
- READMEs de seção criados (core, database, bugs, features, decisions, clipping, concepts)

## [2026-06-15 00:01] ingest | sessão de planejamento inicial — poke-tcg

**Fonte:** [raw/sessao-planejamento-inicial.md](../raw/sessao-planejamento-inicial.md) (transcrição/síntese da conversa de planejamento)

Páginas criadas/atualizadas (24):

**Overview e core (4):**
- [overview.md](./overview.md)
- [core/visao-e-diferencial.md](./core/visao-e-diferencial.md)
- [core/stack-tecnico.md](./core/stack-tecnico.md)
- [core/arquitetura.md](./core/arquitetura.md)

**Database (1):**
- [database/modelo-de-dados.md](./database/modelo-de-dados.md)

**Features (9):**
- [features/roadmap.md](./features/roadmap.md)
- [features/onboarding.md](./features/onboarding.md)
- [features/modo-booster.md](./features/modo-booster.md)
- [features/busca-global.md](./features/busca-global.md)
- [features/detalhe-carta.md](./features/detalhe-carta.md)
- [features/minha-colecao.md](./features/minha-colecao.md)
- [features/wishlist.md](./features/wishlist.md)
- [features/adicionar-carta-avulsa.md](./features/adicionar-carta-avulsa.md)
- [features/backlog-pos-mvp.md](./features/backlog-pos-mvp.md)

**Decisions — 10 ADRs:**
- [decisions/001-foco-saas-publico-br.md](./decisions/001-foco-saas-publico-br.md)
- [decisions/002-diferencial-ptbr-modo-booster.md](./decisions/002-diferencial-ptbr-modo-booster.md)
- [decisions/003-stack-nextjs-trpc-prisma.md](./decisions/003-stack-nextjs-trpc-prisma.md)
- [decisions/004-postgres-self-hosted.md](./decisions/004-postgres-self-hosted.md)
- [decisions/005-minio-storage.md](./decisions/005-minio-storage.md)
- [decisions/006-deploy-docker-dokploy.md](./decisions/006-deploy-docker-dokploy.md)
- [decisions/007-bullmq-jobs.md](./decisions/007-bullmq-jobs.md)
- [decisions/008-wishlist-por-variant.md](./decisions/008-wishlist-por-variant.md)
- [decisions/009-set-regional-separado.md](./decisions/009-set-regional-separado.md)
- [decisions/010-cardvariant-separado.md](./decisions/010-cardvariant-separado.md)

**Concepts (3):**
- [concepts/multi-regiao-e-idiomas.md](./concepts/multi-regiao-e-idiomas.md)
- [concepts/variantes-e-tratamentos.md](./concepts/variantes-e-tratamentos.md)
- [concepts/precos-multi-mercado.md](./concepts/precos-multi-mercado.md)

**Catálogo:** [index.md](./index.md) atualizado com todas as páginas.

**Contradições:** nenhuma — esta é a primeira ingest, não há conteúdo prévio pra contradizer.

**Observações:**
- O CLAUDE.md original instrui "NÃO criar páginas de conteúdo antes do primeiro ingest". Aqui o pedido foi explícito do usuário pra portar conteúdo já discutido em sessão de planejamento prévia, então tratamos a transcrição da sessão como o primeiro ingest.
- A wiki agora cobre vision, modelo de dados, stack, fluxos do MVP, roadmap em 6 fases, e 10 ADRs documentando todas as decisões importantes.
- Páginas paralelas em `.specs/project/` (PROJECT.md, ROADMAP.md, STATE.md, ARCHITECTURE.md) foram inicialmente mantidas e depois movidas pra `raw/specs-tlc/` (ver entrada de note abaixo).

## [2026-06-15 00:30] note | .specs/ movido pra raw/specs-tlc/

- A pasta `.specs/project/` (gerada pelo skill `tlc-spec-driven`) foi movida pra `knowledge-base/raw/specs-tlc/project/` como fonte imutável histórica
- Adicionado [raw/specs-tlc/README.md](../raw/specs-tlc/README.md) explicando o snapshot e mapeando cada arquivo pra equivalente curado na wiki
- Atualizada referência em [core/arquitetura.md](./core/arquitetura.md) (removida menção a `.specs/` na estrutura de pastas do monorepo)
- A wiki em `wiki/` continua sendo a **fonte de verdade**; o snapshot fica como registro histórico

## [2026-06-15 00:45] skill | criou ADR-011: Coleções (Sets do TCG) como navegação de primeira classe

- Usuário pediu "separação por coleções de cartas"; primeira interpretação foi "grupos custom do user" (errada). Após esclarecimento, ficou: **"coleção" = "set/expansão" no jargão BR de TCG**
- ADR criado e renomeado pra [decisions/011-colecoes-navegacao-de-primeira-classe.md](./decisions/011-colecoes-navegacao-de-primeira-classe.md)
- Nova feature [features/colecoes.md](./features/colecoes.md) — aba dedicada navegando todas as coleções oficiais
- Glossário "Set (modelo) = Coleção (UI)" adicionado em [database/modelo-de-dados.md](./database/modelo-de-dados.md)
- Terminologia atualizada em [features/minha-colecao.md](./features/minha-colecao.md): "Por Set" → "Por Coleção"
- Roadmap atualizado: Fase 1 vai de 24 → 26 pts (adicionado 2 pts pra feature Coleções)
- Index e READMEs atualizados

## [2026-06-15 01:00] skill | criou ADR-012: Catálogo via TCGdex; preços via pokemontcg.io (híbrido)

- Usuário perguntou se a API atual suporta cartas TCG e mencionou Scrydex como referência
- Web search confirmou: pokemontcg.io foi absorvido pelo Scrydex (comercial), continua free mas EN-centric
- TCGdex identificado como melhor alternativa: free, open source, **PT-BR + JP nativos** (perfeito pro diferencial)
- Decisão: estratégia híbrida — TCGdex pro catálogo multi-idioma; pokemontcg.io só pra preços USD/EUR; scraping BR (Fase 2) e JP (futura) sem mudança
- Atualizado: [decisions/012-tcgdex-pokemontcg-hibrido.md](./decisions/012-tcgdex-pokemontcg-hibrido.md), [concepts/precos-multi-mercado.md](./concepts/precos-multi-mercado.md), [concepts/multi-regiao-e-idiomas.md](./concepts/multi-regiao-e-idiomas.md), [core/arquitetura.md](./core/arquitetura.md), [database/modelo-de-dados.md](./database/modelo-de-dados.md), [features/roadmap.md](./features/roadmap.md), READMEs e index
- Scaffolding: `packages/queue` ajustado pra refletir os dois jobs separados (`sync-catalog` continua, semântica do `sync-prices` deixa explícito que vem de pokemontcg.io)
