# Skills do projeto

Skills são procedimentos repetíveis que o Claude Code carrega automaticamente quando detecta que a tarefa em questão se encaixa na descrição da skill.

## Como funcionam

- Cada skill é uma pasta em `.claude/skills/<nome>/`
- Dentro tem um `SKILL.md` com frontmatter (`name` e `description`)
- A `description` é o que faz a skill ser carregada — precisa mencionar triggers
- O Claude Code descobre as skills automaticamente

## Skills disponíveis

- [criar-adr](./criar-adr/SKILL.md) — gera um novo ADR numerado no formato do projeto
- [documentar-bug](./documentar-bug/SKILL.md) — documenta um bug novo no formato padrão

## Quando criar uma skill nova

Quando uma operação se repete 2+ vezes do mesmo jeito, ela é candidata a skill. Peça pro Claude Code "cria uma skill pra X" ou deixe ele sugerir.
