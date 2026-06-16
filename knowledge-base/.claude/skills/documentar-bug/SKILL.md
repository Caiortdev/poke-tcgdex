---
name: documentar-bug
description: Use esta skill quando o usuário relatar um bug, pedir pra documentar um problema, ou quando aparecer um erro/comportamento inesperado que precise ser registrado. Triggers comuns "tem um bug em X", "documenta esse erro", "registra esse problema", "vi um comportamento estranho".
---

# Skill: Documentar bug

Procedimento pra registrar um bug novo no padrão do projeto.

## Passos

1. **Coletar informações essenciais:**
   - Componente/área afetada
   - Comportamento esperado vs. observado
   - Passos pra reproduzir
   - Severidade (crítico / alto / médio / baixo)
   - Versão/ambiente onde ocorre
   - Se houver, stack trace ou screenshots (peça pra colocar em `raw/bugs/`)

2. **Decidir onde arquivar:**
   - Bug isolado: criar página própria em `wiki/bugs/<nome-descritivo>.md`
   - Bug relacionado a algo já documentado: atualizar a página existente
   - Na dúvida, criar página própria

3. **Definir o nome do arquivo:**
   - Formato: `wiki/bugs/<componente>-<descricao-curta>.md`
   - Exemplo: `wiki/bugs/auth-token-nao-renova.md`

4. **Preencher a página:**

   ```yaml
   ---
   title: <Descrição curta do bug>
   type: bug
   status: active
   severity: critical | high | medium | low
   created: YYYY-MM-DD
   updated: YYYY-MM-DD
   tags: [componente, tipo]
   sources: []
   related: []
   ---
   ```

   Seções:
   - **Descrição:** o que acontece
   - **Comportamento esperado:** o que deveria acontecer
   - **Como reproduzir:** passos numerados
   - **Ambiente:** versão, OS, etc.
   - **Causa raiz:** preencher quando descoberta (deixar "A investigar" se ainda não souber)
   - **Solução:** preencher quando resolvido (deixar vazio inicialmente)
   - **Notas:** discussões, hipóteses, tentativas

5. **Atualizar referências:**
   - Adicionar entrada em `wiki/index.md` na seção Bugs
   - Se afeta uma feature ou componente do core, adicionar link cruzado

6. **Logar a operação:**
   - Adicione entrada em `wiki/log.md`: `## [YYYY-MM-DD HH:MM] skill | documentou bug: <título>`

## Quando o bug for resolvido

Atualize a página:
- Mude `status: active` → `status: resolved`
- Preencha "Causa raiz" e "Solução"
- Atualize `updated` no frontmatter
- Adicione entrada em `wiki/log.md`: `## [YYYY-MM-DD HH:MM] note | bug resolvido: <título>`

## Referências

- Outros bugs: `wiki/bugs/`
- README de bugs: `wiki/bugs/README.md`
