# Brief · Etapa 05 · Acabamento essencial (plano encurtado)

**Implementador:** sonnet, esforço do frontmatter. **Tentativa:** única; você se testa; depois um revisor único (`DECISOES.md`, 2026-12-01).
**Branch:** `claude/admiring-dijkstra-8k41r1`. Commits intermediários "etapa 05 (parcial N)" a cada item concluído e o final `etapa 05`. Sem push.

## OBJETIVO
Só o essencial das antigas etapas 05 (componentes), 06 (movimento) e 07 (acessibilidade), sem reorganizar layout.

## ESCOPO
1. **axe sério/crítico = 0** em todas as telas do conjunto (360×740, 390×844, 768×1024, 1280×800, 1440×900): hoje sobra `label-content-name-mismatch` (o nome acessível precisa **começar pelo texto visível**, regra de A.7 / P-12; ex.: "Defesa, ver o cálculo" → texto visível "Defesa 11" deve estar no início do nome). Corrija na origem (atributo ou texto), sem esconder texto do leitor de tela.
2. **Dica de botão de ícone** (B.9.14, WCAG 1.4.13): dispensável por Esc sem mover o foco, persistente enquanto o ponteiro estiver sobre ela, e sem cobrir conteúdo essencial (dívida da 03). Um só mecanismo de dica.
3. **Movimento reduzido** (B.7): com `prefers-reduced-motion: reduce` ou `data-movimento="nao"`, nada se desloca; troca de aba, gaveta, aviso e resultado de rolagem fazem só fade de `--dur-1`; atmosfera parada; `view-transition` desligada. Transições novas só em `transform`/`opacity`, 120–280 ms.
4. **Alvos ≥ 24 px** (WCAG 2.5.8) em todos os controles visíveis (checkboxes de 17 px viram alvos de 24 com o rótulo; os botões-leitura `.derivado__abrir` já cobrem a célula pelo `::after`: confira e, se o medidor contar errado, documente); ≥ 44 px no toque onde a spec pede.
5. **Nomes que faltam** (A.7): "Recolher" em `js/ui-itens.js` vira "Concluir"; textos de Ajuda de teclado completos (A.8: Esc esconde a dica; 9 abre a gaveta Rolagens no celular).
6. **Títulos** (B.2 regra 2, P-11): um único H1 por tela (Central, Arquivo, nome do agente) e níveis sem pular (`OP.ui.auditarTitulos()` vazio).
7. **Dívidas da etapa 04** (`revisoes/etapa-04.md`): (1, maior) a fila de Desfazer: cada Desfazer reverte a sua própria remoção até o fim do prazo (hoje `js/ui.js:1369` só aceita `ultimaRemocao`); (2) Descansar e Regras fecham com toque no fundo, pelo helper único de `abrirDialogo`; (4) status de salvamento em 1 linha quando couber (`css/style.css:17885`); (5) Fechar das gavetas Ações e Rolagens alinhado ao padding do corpo. `js/ui-condicoes.js` fica permitido só para o item (2).
8. **Fora do escopo** (vira dívida): unificar todas as duplicatas de B.10, página de amostra de componentes, INP.

## ARQUIVOS PERMITIDOS
`index.html`, `css/style.css`, `js/ui.js`, `js/ui-itens.js`, `js/ui-defesa.js`, `js/ui-dossie.js`, `js/ui-paginas.js`, `js/ui-app.js`, `js/ui-aparencia.js`, `js/ui-fichas.js` (só rótulos e nomes acessíveis), `js/rolagens.js` (só classes de estado), `js/tests-etapa10.js` (só testes novos ou ajuste de expectativa de nome; total não cai), `DESIGN.md`. `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` sem diff.

## CRITÉRIOS DE ACEITE
- axe sério/crítico = 0 nas telas do conjunto (capturar.mjs);
- `OP.ui.auditarTitulos()` vazio e um H1 por tela;
- dica: Esc a esconde sem mover o foco; não cobre o selo dos atributos;
- movimento reduzido: nenhuma `transform`/animação de deslocamento ativa com reduce (meça com `getAnimations()` e transições computadas);
- alvos < 24 px = 0 nas telas do conjunto (ou falsos positivos documentados);
- `OP.runTests()` sem falhas (total não cai); `ida-e-volta.mjs` 0; `impressao.mjs` só com as diferenças aceitas; `contar-literais.mjs` 0; `roteiro-a10.mjs` sem piora contra a etapa 04;
- dois itens removidos em seguida: cada Desfazer restaura o seu item (teste novo em `js/tests-etapa10.js`);
- layout sem mudança visível além do foco, das dicas, do movimento e das dívidas da 04.
Medições em `docs/redesign/evidencias/etapa-05/` (relatorio.md ≤ 40 linhas, mudancas.md).

## PROIBIDO
Mudar layout ou navegação; função ou handler novo para ação existente; dados salvos; cor nova; texto do livro; dependência; push; deploy. Decisão faltando: a mais conservadora, uma linha em `DECISOES.md`.
