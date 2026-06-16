---
title: ADR-011 — Coleções (Sets do TCG) como navegação de primeira classe
type: decision
status: accepted
created: 2026-06-15
updated: 2026-06-15
deciders: [caioagregar]
---

# ADR-011: Coleções (Sets do TCG) como navegação de primeira classe

## Contexto

No jargão de Pokémon TCG em português, **"coleção" = "set/expansão"**. Cada carta vem de uma coleção (ex: Charizard ex #125 vem da coleção "Obsidian Flames"). O usuário pediu uma "separação por coleções" — ou seja, navegação por set como elemento de primeira classe na UI.

A entidade `Set` já existe no modelo. Falta uma área dedicada pra **navegar todas as coleções oficiais** (não só as que o user possui), pra discoverability, planejamento de compras, e ações rápidas (adicionar à wishlist, ver progresso).

## Decisão

1. **Aba/seção "Coleções" de primeira classe** na navegação principal, ao lado de "Minha Coleção", "Wishlist", "Buscar".
2. Lista todas as coleções (Sets) oficiais com filtros (idioma, região, ano de lançamento).
3. Cada coleção tem **página própria** mostrando: infos do set, grid de TODAS as cartas (owned/missing visual), progresso (X/Y owned), valor estimado, atalhos pra modo booster.
4. **Terminologia PT-BR:** usar "Coleção" na UI em vez de "Set" sempre que voltado pro usuário. Internamente o modelo continua sendo `Set` (evita conflito semântico com `Set` JS e mantém consistência com pokemontcg.io).

## Alternativas consideradas

- **Sem aba dedicada — só "Por Coleção" dentro de Minha Coleção:** o que já estava planejado. Mas mostra só sets onde o user já tem cartas. Perde a discoverability de "olha, saiu coleção nova".
- **Renomear no banco `Set` → `Collection`:** conflita com `Set` JS, com `tcgplayer.set`, e com `Collection` futura como agrupamento custom do user. Rejeitado.
- **Adiar pra Fase 2:** o user pediu agora; é uma feature de descoberta que ajuda virar comunidade.

## Consequências

- ✅ Discoverability — usuário descobre coleções novas e existentes
- ✅ Terminologia alinhada com como brasileiros falam de TCG
- ✅ Cada coleção vira página indexável (SEO orgânico tipo "Coleção Surging Sparks completa")
- ✅ Atalhos contextuais (entrar em Modo Booster direto da página da coleção)
- ⚠️ Mais uma aba na navegação — precisa decidir hierarquia (provavelmente top-level abaixo de "Minha Coleção")
- ⚠️ Página da coleção carrega potencialmente 200+ imagens — virtualização obrigatória
- 🔗 Glossário precisa registrar a equivalência "Coleção (UI) = Set (modelo)"

## Diferença entre "Coleções" (esta feature) e "Minha Coleção"

| Feature | O que mostra | Quando uso |
|---|---|---|
| **Coleções** (nova) | Todas as coleções oficiais do TCG, owned ou não | Descobrir, navegar catálogo, planejar compras |
| **Minha Coleção** | Cartas que eu possuo (com modo "Por Coleção" como default) | Gerir o que eu tenho |

## Implementação no MVP (Fase 1)

Escopo (~2 pts):
- Aba "Coleções" na nav principal
- Grid de coleções com filtros (idioma, região, ano, "minhas em progresso")
- Página da coleção: header (info do set) + grid das cartas com indicador owned/missing
- Progresso (X/Y), valor estimado total, atalho "Cadastrar booster desta coleção"
- Já indexável (rota pública `/(public)/colecoes/[setCode]`)

Fica pra Fase 2:
- Filtros avançados (raridade, tipo dentro da coleção)
- Lojas que vendem (links de afiliado)
- Stats agregadas ("coleção mais cara", "mais completa entre usuários")

## Referências

- [wiki/features/colecoes.md](../features/colecoes.md) (nova)
- [wiki/features/minha-colecao.md](../features/minha-colecao.md)
- [wiki/database/modelo-de-dados.md — Set](../database/modelo-de-dados.md#1-set--coleção-lançada-numa-regiãoidioma)
