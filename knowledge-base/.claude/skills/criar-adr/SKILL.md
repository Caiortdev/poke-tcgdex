---
name: criar-adr
description: Use esta skill quando o usuário pedir pra criar um novo ADR (Architecture Decision Record), registrar uma decisão de arquitetura, ou quando uma decisão importante precisar ser formalizada. Triggers comuns "cria um ADR", "documenta essa decisão", "registra que decidimos X", "formaliza essa escolha".
---

# Skill: Criar ADR

Procedimento pra criar um novo Architecture Decision Record (ADR) no padrão do projeto.

## Passos

1. **Identificar o próximo número:**
   - Liste os arquivos em `wiki/decisions/`
   - Pegue o maior número usado (ex: `003-*.md` → próximo é 004)
   - Pule o `000-template.md`

2. **Definir o título:**
   - Curto, em formato verbo-substantivo (ex: "Usar PostgreSQL como banco principal")
   - Sentence case
   - Sem ponto final

3. **Coletar o contexto:**
   - Pergunte ao usuário: qual era o problema? Que alternativas considerou? Por que essa decisão?
   - Se já está claro na conversa, confirme antes de escrever

4. **Criar o arquivo:**
   - Caminho: `wiki/decisions/NNN-titulo-em-kebab-case.md`
   - Use o template em `wiki/decisions/000-template.md`
   - Preencha TODOS os campos do frontmatter
   - Status inicial: `accepted` (a menos que ainda esteja em discussão, aí `proposed`)

5. **Atualizar referências:**
   - Adicione entrada em `wiki/index.md` na seção Decisions
   - Se a decisão afeta outras páginas (database, features, etc.), atualize-as com link pro novo ADR

6. **Logar a operação:**
   - Adicione entrada em `wiki/log.md`: `## [YYYY-MM-DD HH:MM] skill | criou ADR-NNN: <título>`

## Referências

- Template: `wiki/decisions/000-template.md`
- ADRs anteriores: `wiki/decisions/`
