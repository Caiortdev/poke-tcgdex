# specs-tlc — snapshot histórico

Snapshot dos arquivos gerados pelo skill `tlc-spec-driven` durante a sessão de planejamento inicial (2026-06-15), preservado como fonte imutável de `raw/`.

**Status:** congelado. Para mudanças, atualize as páginas correspondentes em `wiki/` em vez de editar estes arquivos.

## Conteúdo

- `project/PROJECT.md` — vision, stack, scope, constraints (gerado pelo skill)
- `project/ROADMAP.md` — 6 fases com features
- `project/STATE.md` — decisões travadas, riscos, próximos passos
- `project/ARCHITECTURE.md` — modelo de dados, arquitetura, env vars

## Mapeamento pra wiki curada

| Arquivo original | Equivalente curado na wiki |
|---|---|
| `project/PROJECT.md` | [wiki/overview.md](../../wiki/overview.md) + [wiki/core/visao-e-diferencial.md](../../wiki/core/visao-e-diferencial.md) + [wiki/core/stack-tecnico.md](../../wiki/core/stack-tecnico.md) |
| `project/ROADMAP.md` | [wiki/features/roadmap.md](../../wiki/features/roadmap.md) |
| `project/STATE.md` | [wiki/overview.md](../../wiki/overview.md) (perguntas em aberto) + ADRs |
| `project/ARCHITECTURE.md` | [wiki/core/arquitetura.md](../../wiki/core/arquitetura.md) + [wiki/database/modelo-de-dados.md](../../wiki/database/modelo-de-dados.md) + ADRs 003-010 |

## Por que está em `raw/` e não em `wiki/`

`raw/` é a fonte imutável; `wiki/` é a versão curada. Estes specs foram gerados num momento específico do planejamento e podem divergir do estado atual da wiki — quando isso acontecer, a wiki é a verdade. Estes ficam como **registro histórico** do planejamento original.
