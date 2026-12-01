# Brief · Etapa 02 · Navegação, ordem e nomes

**Implementador:** sonnet, esforço do frontmatter (médio; o PROMPT pedia alto, decisão do gate em `DECISOES.md`: o brief compensa com detalhe). **Tentativa:** única (decisão de 2026-11-30 em `DECISOES.md`).
**Branch:** `claude/admiring-dijkstra-8k41r1`. Commit ao final: `etapa 02 tentativa 1`. Sem push e sem deploy.

## OBJETIVO
Criar os destinos novos da navegação (Ações da ficha, Ir para com busca, barra Cena, Regras opcionais e Verificações rotulados), aplicar a ordem e os nomes da Parte A de `docs/redesign/02-arquitetura.md`, **sem mudar o layout das faixas** (desktop multi-coluna é a 03; casca do celular é a 04a; gavetas são a 04b). O pager e o dock **ficam** nesta etapa (`DECISOES.md`).

## ENTRADAS
- Spec: `02-arquitetura.md` A.1 (o que não muda), A.5 (decisões pontuais), A.6 (Ir para), A.7 (nomenclatura), A.8 (atalhos), A.9 (rotas e foco), A.10 (matriz; a meta desta etapa está no plano), B.9.1 (botão), B.9.6 (navegação: menu do Ações da ficha no desktop), B.9.7 (diálogos), B.9.12 (lista do Ir para), `referencias-ui.md` (padrões APG: Combobox com listbox, Menu Button, Dialog).
- Plano: `03-plano.md` §1, tabela "Meta da matriz A.10 por etapa" (linha 02) e linha 02 da tabela das etapas.
- Ferramentas: `docs/redesign/tools/LEIA-ME.md` (`roteiro-a10.mjs --etapa 02`, `roteiro-a10.mjs --teclado`, `capturar.mjs`, `comparar.mjs`, `ida-e-volta.mjs`, `impressao.mjs`, `contar-literais.mjs`).

## ESCOPO (decisões já tomadas; não reabrir)
1. **Ações da ficha** (A.5, B.9.6). Um botão "Ações da ficha" que abre a lista: Regras opcionais, Tema da ficha, Fontes, Termos da ficha, Verificações, Compartilhar ficha, Exportar ficha (.json), Baixar .md, Imprimir / PDF, Duplicar ficha, Excluir ficha. Cada item chama o **handler que já existe** (nenhum handler novo; Excluir com a confirmação atual e o Desfazer; na ficha compartilhada, Salvar uma cópia e Sair no lugar de Duplicar/Excluir). **Lugar nesta etapa:** ao lado de `#botao-regras-opcionais` na zona de identificação (`index.html:326-330`), em todas as larguras; a 03 leva o botão para a faixa do agente e a 04a para a linha de identidade. **Apresentação nesta etapa:** desktop (≥1024) menu sob o botão (APG Menu Button: `aria-haspopup="menu"`, `aria-expanded`, setas, Esc devolve o foco); abaixo de 1024, a mesma lista num `<dialog>` com o estilo de diálogo atual (a 04b transforma em gaveta). A fileira `.dossie__ferramentas`/`.dossie__acoes` da página Agente sai (os botões passam para o menu); o indicador de tema `#dossie-tema` fica como está e também vira item do menu.
2. **Regras opcionais rotulado** (A.5, P-07): `#botao-regras-opcionais` vira botão no padrão B.9.1 (texto "Regras opcionais" e, quando houver, "· n ligada(s)" em acento), sem opacidade em texto; mesmo id e mesmo handler.
3. **Verificações com contagem** (A.10 Preparação 20): botão "Verificações (n)" visível na zona de identificação, ao lado de Regras opcionais e Ações da ficha; abre o painel de verificações que já existe em Agente.
4. **Ir para** (A.6) sobre `#dialogo-paginas` (`index.html:1649`) e o preenchimento atual (`js/ui-paginas.js`): campo de busca (`type="search"`, APG Combobox com listbox), grupos do estado vazio exatamente como a tabela A.6 (Páginas, Seções, Perícias, Ações da ficha, Dados, Dossiê), busca sem acento e sem caixa com os **sinônimos fixos de A.6** (incluindo "modo livre, livre" e "admin, administração"), conteúdo digitado pelo jogador fora do índice, cada entrada com a tecla de atalho à direita no desktop. Ao escolher: página → troca de página; seção → página + rolagem + foco no título (`tabindex="-1"`) e realce de 600 ms (sem realce em movimento reduzido); perícia → Perícias e foco no botão de rolar, sem rolar o dado; ação → handler existente. Fora da ficha, os grupos da ficha não aparecem. O botão do dock (`#dock-indice`) passa a se chamar "Ir para" e abre o Ir para; o pager continua.
5. **Atalhos** (A.8): `Ctrl K`/`⌘ K` abre Ir para (inclusive em campos); `/` foca a busca no Arquivo e abre Ir para na ficha; `?` abre a Ajuda de teclado; `[`/`]` aba anterior/próxima; 1–9 e setas como hoje. O texto da Ajuda (`index.html:2058`) passa a ser a tabela A.8. Cada aba recebe `aria-keyshortcuts` e a dica com o número.
6. **Barra Cena** no topo da página Combate (A.5): Descansar, Passar rodada, Fim da cena e Novo turno. Os botões de Descansar, Passar rodada e Fim da cena **sobem no DOM** do cabeçalho de `#secao-condicoes` (`index.html:626-635`) para a Cena; Morrendo fica em Condições e estados (DECISOES.md). Ordem de Combate: Cena → Ataques → Condições e estados → Cálculo da defesa (recolhido). **Impressão:** a Cena não vai ao papel; Ataques, Condições e Cálculo da defesa mantêm a ordem no papel (`impressao.mjs --comparar` = 0).
7. **Novo turno acompanha "PE no turno"** (A.5): além da Cena, o botão de Rituais (`index.html:971`) vai do fim para o cabeçalho de Rituais; confira se a gaveta do PE (`index.html:1597-1632`) já tem e, se não tiver, acrescente com o mesmo `data-acao="novo-turno"`. O trilho do desktop é da 03.
8. **Ordem de Agente** (A.5): Capa → [Regras opcionais] → Verificações → Origem, classe e trilha (+ Progressão) → Alterações de NEX → Recursos → Termos da ficha.
9. **Nomes** (A.7) em toda a interface: Nova ficha, Backup de todas, Importar .json, Exportar ficha (.json), Arquivo/"Arquivo de agentes", Cálculo da defesa, Ir para, Ações da ficha, Cena, Concluir, Excluir/Remover, Aparência, Tema da ficha, Ajuda de teclado, Regras opcionais, Jogador. "Abrir arquivo" sai do herói da Central (A.5). Nome acessível começa pelo texto visível (regra de A.7) em todo controle que você criar ou renomear (o resto do P-12 é da 07).
10. **Backup de todas e Importar .json** nos lugares de A.5 que já existem nas telas atuais (Arquivo, rodapé da Central, Sobre, faixa de falha, Ir para).
11. **Teste E11** (`js/tests-etapa10.js:879-883`): reescreva para o Ir para (rótulo e abertura pelo dock e por Ctrl K), no mesmo commit; o total de testes não cai.
12. **DESIGN.md:** atualize só a seção de navegação com Ir para, Ações da ficha, Cena e os atalhos de A.8 (o layout por faixa é da 03/04).

## ARQUIVOS PERMITIDOS
`index.html`, `css/style.css`, `css/print.css` (só para esconder Cena, menu e Ir para no papel), `js/ui-paginas.js`, `js/ui-app.js`, `js/ui-aparencia.js` (Ajuda e atalhos), `js/ui-dossie.js`, `js/ui.js` (só ligação de botões movidos e do menu), `js/ui-fichas.js` (só rótulos e o item Duplicar/Excluir chamando os handlers atuais), `js/ui-condicoes.js` (só se a Cena precisar do gatilho do Descansar), `js/tests-etapa10.js` (só o E11), `DESIGN.md` (seção de navegação). Nada mais. `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` sem diff.

## CRITÉRIOS DE ACEITE
Os do plano §1 (testes sem queda; ida e volta e `op_prefs` iguais à baseline; overflow 0; console só com o 404; impressão = baseline; `contar-literais.mjs` continua 0) e a linha 02:
- (a) `roteiro-a10.mjs --etapa 02`: funções da linha 02 da tabela de metas dentro da meta (Jogo 9 e 10 só em 1440×900; Jogo 11, Preparação 20 e Raras 1–21 em 1440×900 e 390×844); todas as outras sem piora contra `docs/redesign/evidencias/baseline/a10.json`;
- (b) as 21 raras achadas no Ir para pelo nome e por um sinônimo de A.6;
- (c) `roteiro-a10.mjs --teclado`: Tab com foco visível em cada passo; Enter/Esc abrem e fecham com o foco de volta ao gatilho; Ctrl K, `/`, `?`, `[`/`]`, 1–9 com o efeito da A.8;
- (d) rotas `#/central`, `#/arquivo`, `#/ficha/<id>`, `#/compartilhada/<token>` e o deep link de página inalterados;
- (e) texto da Ajuda = A.8;
- (f) pager e dock funcionando.
As rotas novas do `roteiro-a10.mjs` (`tools/rotas-a10.json`, marcadas `"futura": true`) só existem depois da sua implementação: atualize os seletores das rotas que você criou (Ações da ficha, Ir para, Cena) no `rotas-a10.json`, sem tocar nas rotas antigas.

## ANTES DE ENTREGAR
`OP.runTests()` (1280×800 e 390×844), `roteiro-a10.mjs --etapa 02` e `--teclado`, `ida-e-volta.mjs`, `impressao.mjs --comparar`, `contar-literais.mjs`, e uma captura do conjunto essencial com `comparar.mjs` contra a baseline (saída em `docs/redesign/evidencias/etapa-02/t1-implementador/`). Liste em `docs/redesign/evidencias/etapa-02/t1/mudancas.md` o que mudou de lugar e de nome (antes → depois).

## PROIBIDO
Mudar o layout das faixas (colunas, cabeçalho preso, navegação inferior, gavetas); tirar o pager ou o dock; função nova ou handler novo para ação que já existe; mudar dados salvos, chaves de `op_prefs` ou o formato do `.json`; texto do livro de regras; cor nova; dependência; push; deploy. Faltou decisão de design? Pare e devolva a pergunta em uma frase.

## RETORNO
≤200 palavras: arquivos alterados, resultado do roteiro A.10 (quantas da meta da etapa batem), teclado, testes, pendências.
