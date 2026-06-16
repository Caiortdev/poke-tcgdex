# poke-tcg knowledge base

Knowledge base persistente do projeto **poke-tcg** (Pokédex TCG focada no colecionador brasileiro).

Padrão: raw → wiki compilada por LLM (estilo Andrej Karpathy), com skills do Claude Code pra procedimentos repetíveis.

## Quatro camadas

| Camada | Função | Quem escreve |
|---|---|---|
| `raw/` | Documentos-fonte imutáveis (transcrições, screenshots, notas, snippets) | Humano (curador) |
| `wiki/` | Knowledge base compilada — markdown consultável | LLM (mantenedor) |
| `.claude/skills/` | Procedimentos repetíveis carregados automaticamente | LLM (com aprovação humana) |
| `CLAUDE.md` | Schema + manual de operação | Humano (regra), LLM (segue) |

## Como usar

1. **Curar fontes:** jogue arquivos novos em `raw/` (notas, transcrições, artigos, screenshots).
2. **Pedir ingest:** "ingest X" → o LLM lê, discute pontos-chave, e atualiza a wiki.
3. **Consultar:** "o que sabemos sobre Y?" → o LLM busca na wiki e responde com referências.
4. **Pedir lint** periodicamente pra detectar contradições, páginas órfãs e oportunidades de skill.
5. **Criar skills** quando uma operação se repetir 2+ vezes do mesmo jeito.

## Convenções

- Tudo em **português**.
- Arquivos em **kebab-case**.
- Toda página tem **frontmatter YAML** (ver `CLAUDE.md`).
- Links **relativos** entre páginas da wiki.
- Datas em **ISO** (`YYYY-MM-DD`).

## Próximos passos

- Ler `CLAUDE.md` (manual de operação do LLM).
- Conferir `wiki/overview.md` (visão atual do projeto).
- Explorar `wiki/index.md` (catálogo de páginas).
