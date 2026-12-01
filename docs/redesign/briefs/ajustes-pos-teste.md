# Brief · Ajustes depois do teste no celular (PR novo, sobre o #29)

Pedido do usuário depois de testar num iPhone real (capturas: página Agente com os cartões Origem e Classe abertos; página Rituais com os cartões de ritual abertos).

**Implementador:** sonnet. **Branch:** `claude/cartoes-ordem-abas` (já criada a partir da `claude/admiring-dijkstra-8k41r1`). Commits pequenos por item; o final `ajustes pós-teste`. Sem push.

## 1. Cartões que abrem e fecham ("sem mudar muito")
- **Agente:** os cartões **Origem**, **Classe** e **Trilha** viram cartões recolhíveis, no mesmo padrão dos itens do inventário (`js/ui-itens.js`: cabeçalho que abre e fecha com a seta, `aria-expanded`, estado só da tela). Fechado: o rótulo (ORIGEM / CLASSE / TRILHA), o nome (ex.: "Operário", "Combatente") e uma linha curta de resumo que já existe no cartão (ex.: perícias da origem; NEX/progressão da classe). Aberto: o conteúdo de hoje, sem mudar. Os campos de escolha (selects como "Perícia: Luta ou Pontaria") ficam dentro do cartão aberto.
- **Rituais:** cada cartão de ritual vira recolhível. Fechado: nome, "Elemento · nº círculo", o custo e o **botão principal** que já existe no cartão (o teste de Ocultismo/conjurar), para conjurar continuar a 1 toque. Aberto: tudo o que existe hoje (execução, alcance, formas Discente/Verdadeiro com os botões de rolar dano/cura, Editar, Remover ritual).
- Estado aberto/fechado: só da tela (não vai para a ficha salva nem para `op_prefs`). Padrão: **fechados**; um ritual recém-adicionado e o cartão em edição abrem. No papel (impressão) os cartões saem abertos.
- Acessibilidade: o cabeçalho é um `button` com `aria-expanded` e `aria-controls`; Enter/Espaço alternam; foco visível; alvo ≥ 44 px no toque. Movimento reduzido: sem animação de altura (só aparece/some).
- Visual: o do Dossiê (mesmos tokens, bordas e filete); nada de cor nova.

## 2. Ordem das abas
Nova ordem das páginas da ficha: **Agente · Resumo · Perícias · Habilidades · Rituais · Inventário · Combate · Biografia** (Rolagens continua a 9ª, na navegação/gaveta). Vale para a faixa de abas do celular e do tablet, para as abas do desktop (nas larguras em que Resumo/Perícias são colunas, a ordem relativa das abas restantes segue a mesma lista), para o Ir para (grupo Páginas) e para os atalhos **1–9**, que passam a seguir a nova ordem (1 Agente, 2 Resumo, 3 Perícias, 4 Habilidades, 5 Rituais, 6 Inventário, 7 Combate, 8 Biografia, 9 Rolagens). Atualize o texto da Ajuda de teclado e o `DESIGN.md`. A **página que abre por padrão não muda** (Resumo no celular; Combate no desktop). Ajuste os testes que dependem da ordem (o total não cai).

## 3. PV e PD descentralizados
Quando a ficha tem só dois vitais (regra sem Sanidade: PV e PD, `body[data-sem-sanidade="sim"]`), as células de vitais no cabeçalho preso do celular ficam à esquerda com um vão à direita (captura). Elas devem ocupar a largura toda em duas colunas iguais (ou centralizadas), com os −/+ embaixo de cada uma, alinhados. Confira também o trilho do desktop e o tablet com 2 e com 3 vitais.

## Aceite
- `OP.runTests()` sem falhas em 390×844 e 1440×900 (total ≥ 654); `docs/redesign/tools/ida-e-volta.mjs` 0 diferenças; `contar-literais.mjs` 0; `impressao.mjs --comparar` sem diferença nova de ordem.
- Capturas suas em 390×844 e 1440×900 de: Agente (cartões fechados e um aberto), Rituais (fechados e um aberto), vitais com e sem Sanidade, faixa de abas na nova ordem. Salve em `docs/redesign/evidencias/ajustes-pos-teste/` com um `relatorio.md` curto.
- Nada some: todas as funções de Origem, Classe, Trilha e Rituais continuam alcançáveis (no máximo 1 toque a mais para o que não é de jogo; conjurar continua a 1 toque).

## Proibido
Mudar dados salvos, `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js`; cor nova; texto do livro de regras; dependência; push; deploy.
