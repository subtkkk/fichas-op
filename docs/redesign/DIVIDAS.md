# Dívidas do redesign

| Origem | Defeito | Severidade | Onde | Sugestão / etapa |
|---|---|---|---|---|
| G1A t2, menor 2 | Faixa de avisos do celular não fecha em 320 px com selo, total, Histórico e status | menor | 02-arquitetura.md B.9.11, C.6.3, C.6.5 | Faixa numa linha só; em 320 o nome do teste corta primeiro, depois o selo abrevia; medir em 320×568. Brief da 04b. |
| G1A t2, menor 3 | Wireframe do Arquivo no desktop mostra status ao lado do aviso; a regra diz que o aviso ocupa a faixa inteira | menor | 02-arquitetura.md:573, :798 | No desktop o status fica à esquerda durante o aviso (regra prevalece sobre o desenho só se o status não couber). Brief da 03. |
| Ambiente | Só Chromium; Firefox e WebKit indisponíveis nesta sessão | menor | etapa 08 | Rodar a matriz em Firefox/WebKit numa máquina com os navegadores. |
| Ambiente | Conta, Compartilhar e conteúdo do livro sem Worker local | menor | todas | Conferir em tela com o Worker (`wrangler dev`) antes do deploy. |
| P-30 | Mostrador do pentagrama só em telas altas | menor | 02-arquitetura.md §4 | Dívida aceita pelo diretor e pelo revisor do G1A. |
| Etapa 01 t3 | Cartão do Arquivo: o rodapé quebra em 2 linhas a partir de 1352 px (botões abaixo da data) e o rótulo "ORIGEM · TRILHA" quebra em toda largura (coluna do `dt` fixa em 112 px; texto a 12 px mede 118,8 px) | menor | `css/style.css:3577`, `:3597-3606` | Etapa 03 (redesenha os cartões, C.2/C.6.2): rodapé e rótulo voltam a caber numa linha; ex.: `dt` ≥ 120 px e rever a largura do cartão ou dos botões. |
| Etapa 02 | `@media (max-width: 719px)` de `.livro-abas` (perto de `.livro-acao`, `css/style.css`) está sem a chave de fechamento: tudo que vem depois (limite de PE por turno, `.secao__cabecalho--testes`, `.testes__desloc`) fica aninhado no media e o arquivo termina com uma chave aberta (já no 0520742) | menor | `css/style.css`, fim do arquivo | Fechar a chave e conferir o desktop (as regras de `.vital__turno` passariam a valer em todas as larguras). Etapa 03 (mexe nos vitais). O bloco novo da 02 foi posto antes dele. |
| Etapa 02 (2) | Tab dentro do menu Ações da ficha leva o foco ao topo ("Ir para o conteúdo") | maior | `js/ui-dossie.js` `aoTeclarMenu` | Etapa 03: no Tab, `fecharMenu(true)` sem `preventDefault`. |
| Etapa 02 (5) | Faixa do agente no desktop ~42 px mais alta (padding e Jogador visível) | menor | `css/style.css` `.ficha-layout .zona--info .secao--dossie.secao` | Etapa 03 devolve a altura ao levar o grupo para a faixa do agente. |
| Etapa 02 (3) | `#botao-acoes-ficha` com `aria-haspopup="menu"` abaixo de 1024 (abre diálogo) | menor | `index.html`, `js/ui-dossie.js` | Etapa 04b (vira gaveta). |
| Etapa 02 (4) | Folhas do Ir para e de Ações desalinhadas no celular (~24 px vazios à direita) | menor | `css/style.css` seção 30 | Etapa 04b. |
| Etapa 02 (6) | Ajuda de teclado sem "leva o foco à coluna" (1–9) e sem o Esc da dica | menor | `index.html:2149-2156` | 1–9 na 03; o resto na 04b e na 05. |
| Etapa 02 (7) | "Recolher" em `js/ui-itens.js:212` (A.7 pede "Concluir") | menor | `js/ui-itens.js` | Etapa 05 ou 07. |
| Etapa 02 (8) | Busca do Ir para casa no meio da palavra ("vida" → Furtividade) | menor | `js/ui-paginas.js` `pontuar` | Etapa 08. |
| Etapa 02 (9) | Alvos < 44 px +2/+3 em 30 telas do desktop; itens do menu com 36 px | menor | menu Ações, desktop | Etapas 05 e 07. |
| Etapa 02 (10) | Raras 18–20 (Conta, Admin, Salvar uma cópia) não verificáveis sem Worker | menor | ambiente | Etapa 08 (dívida de ambiente). |
| Etapa 03 (2) | Faixa do agente corta origem/trilha com reticências a 1440 | maior | `css/style.css` faixa do agente | Etapa 08. |
| Etapa 03 (5) | Nomes dos testes com reticências na coluna A (1024, 1280, 1600) | maior | `css/style.css:16581`, `:16873` | Etapa 08: cartões de teste em uma coluna quando a coluna A < 360 px ou nome quebrando. |
| Etapa 03 (3) | Conteúdo livre com toque a 1024×768 = 54,9% (< 55%) | maior | faixa do agente com toque | Etapa 08. |
| Etapa 03 (4) | Dica de botão de ícone sem Esc e cobrindo conteúdo (WCAG 1.4.13) | maior | `css/style.css:17152` | Etapa 05 (acabamento). |
| Etapa 03 (6, 7, 9, 10, 11) | Arquivo a 1024 em 2 linhas; "Abrir" do cartão como `::before`; Último resultado com reticências na coluna D; status longe da ficha a 2560; NEX −/+ só com a regra NEX e Experiência | menor | vários | Etapa 08. |
| Etapa 03 (8) | Ação do aviso com 36 px no toque | menor | `css/style.css:16457` | Etapa 04 (celular). |
| Etapa 04 (1) | Faixas persistentes do celular (falha ao salvar, outra aba) continuam no topo da página, no fluxo, e não dentro da faixa de avisos com `role="alert"` e [Backup de todas] / [Recarregar] (B.9.11, A.5) | maior | `index.html` `#faixa-falha-salvamento`, `#faixa-outra-aba`; `js/ui-fichas.js` | Etapa 08: mostrar o título e a ação na faixa e manter o texto completo no topo. |
| Etapa 04 (2) | Busca e agrupamento novos em listas longas (Perícias, Escolher, Histórico), Perícias "Por atributo", contagem de resultados | menor | B.9.12 | Fora do escopo da 04 (brief); etapa 08 ou depois. |
| Etapa 04 (3) | Tablet 768–1023: conteúdo em duas colunas (Resumo, Perícias, Inventário, Habilidades) e paisagem além da casca (herói da Central de uma linha) | menor | C.5 | Fora do escopo da 04; etapa 08 ou depois. |
| Etapa 04 (4) | Editores (atributos, perícias) sem rodapé preso com Concluir (o Fechar no topo é a confirmação); painel `OP.uiSeletor` é gaveta e não tela cheia; arrastar a gaveta para baixo não existe (o Fechar existe) | menor | B.9.7 | Etapa 08. |
| Etapa 04 (5) | Aviso com toque dentro da faixa não pausa o prazo (só foco e mouse); a gaveta do vital não leva "PE no turno" nem Novo turno como no desenho | menor | `js/ui-app.js`, B.9.11, C.6.4 | Etapa 08. |
| Etapa 04 (6) | Teclado virtual só testado simulando `visualViewport` (mock), não num aparelho; "uma mão" (controles na metade de baixo) não medido; teclado real fica para a pausa do G1A/08 | menor | C.3 | Etapa 08 / dívida de ambiente. |
| Etapa 04 (7) | Itens da navegação inferior com 54 px de largura em 320 px (desenho: 64 px); rara-13 e rara-14 (Aparência, Sobre) a 2 toques no celular, "pior que hoje" 1 | menor | B.9.6, A.10 | Decisão da spec (A.5); revisar se o revisor pedir 1 toque. |
| Etapa 04 (1) | Fila de Desfazer: o segundo Desfazer não faz nada (`js/ui.js:1369`, só `ultimaRemocao`) | maior | `js/ui.js`, `js/ui-app.js` | Etapa 05. |
| Etapa 04 (2, 4, 5) | Descansar/Regras sem fechar pelo fundo; status sempre em 2 linhas; Fechar das gavetas Ações e Rolagens desalinhado | menor | `js/ui-condicoes.js:719`, `css/style.css:17885`, gavetas | Etapa 05. |
| Etapa 04 (3) | Linha de identidade em 320 px corta nome e classe | menor | linha de identidade | Etapa 08. |
| Etapa 04 (6) | Nome de item quebrando no meio da palavra em 320 px ("medici/na") | menor | inventário | Etapa 08. |
| Etapa 05 (1) | Dica do lápis de Perícias cobre 10 px do selo COND. em 1280 (dispensável por Esc) | menor | `css/style.css` `[data-dica]::after`, `.selo-cond` | Etapa 08: afastar o selo ou encurtar a dica. |
| Etapa 05 (2) | Alvos < 44 px no computador (117 por tela em 1280/1440) ficam como estão; a meta da etapa era 24 | menor | vários | Etapa 08 (A.4: 44 só no toque). |
| Etapa 05 (3) | Fora do escopo: unificar todas as duplicatas de B.10, página de amostra de componentes, INP | menor | B.10 | Etapa 08 ou depois. |
| Etapa 05 (4) | `web-design-guidelines` não está disponível neste ambiente; a conferência foi feita com axe, `auditarTitulos` e as medições | menor | ambiente | Revisor ou etapa 08. |
| Etapa 05 (5) | 15 capturas do conjunto não abrem (Sobre, Aparência, Conta no celular: o gatilho só existe no Ir para) | menor | `capturar.mjs` | Já era assim na 04; a etapa 08 troca o gatilho por Ir para. |
| Etapa 05 rev. (2) | Fila de Desfazer guarda a marca e o item removido na memória depois que o aviso expira | menor | `js/ui.js` `remocoesDesfaziveis` | Etapa 08: apagar a marca no fim do prazo. |
| Etapa 05 rev. (3) | Nome acessível dos vitais "PV 31 /72" com espaço antes da barra | menor | `js/ui-dossie.js` `rotulo` | Etapa 08. |

## Estado final (etapa 08)

**Corrigidas na 08:** Etapa 03 (2) faixa do agente sem reticências até 1440; 03 (5) nomes dos testes inteiros na coluna A; 03 (3) conteúdo livre com toque a 1024 (61,3%); Etapa 04 (1) faixas persistentes na faixa de avisos; Etapa 05 rev. (2) marca do Desfazer apagada no fim do aviso; 05 rev. (3) nome dos vitais "PV 31/72"; 05 (1) dica de Perícias fora do selo COND.; Etapa 02 (8) busca do Ir para. **Já resolvidas antes:** Etapa 02 (2) Tab no menu; 03 (4) Esc da dica; 04 (1) fila de Desfazer; 04 (2, 4, 5) fundo e status.

**Abertas (todas menores, nenhuma maior):** G1A t2 (2, 3); P-30; Etapa 01 t3 (rodapé do cartão do Arquivo); Etapa 02 (5, 6, 7, 9); Etapa 03 (6, 7, 8, 9, 10, 11: Arquivo a 1024 em 2 linhas, "Abrir" do cartão como `::before`, ação do aviso a 36 px com toque, Último resultado na coluna D, status longe da ficha a 2560, NEX −/+); Etapa 04 (2, 3, 4, 5, 6, 7 do celular: busca nas listas, tablet em duas colunas, editores sem rodapé preso, toque que não pausa o aviso, teclado virtual real, nav de 54 px, linha de identidade a 320, quebra no meio da palavra); Etapa 05 (2, 3, 5: alvos < 44 no computador, duplicatas de B.10 e página de amostra, 15 capturas de modal sem gatilho). **Ambiente:** só Chromium; sem Worker (Conta, Compartilhar, conteúdo do livro; rara-18 a 20, prep-8 e 9); `web-design-guidelines` indisponível; teclado virtual só simulado. Lighthouse rodou (ver relatório final).
