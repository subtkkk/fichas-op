# Brief · Etapa 03 · Layout desktop

**Implementador:** sonnet, esforço do frontmatter (médio). **Tentativa:** única (`DECISOES.md`, 2026-11-30).
**Branch:** `claude/admiring-dijkstra-8k41r1`. Commit ao final: `etapa 03`. Sem push e sem deploy.

## OBJETIVO
Implementar o desktop de `docs/redesign/02-arquitetura.md` C.2 e C.6.6 (≥1024): multi-painel por faixa de largura, faixa do agente, colunas que rolam por dentro, Central e Arquivo, e a **casca da faixa de avisos do desktop** (B.9.11: lugar, altura, status de salvamento em repouso). O celular e o tablet (≤1023) **não mudam** nesta etapa.

## ENTRADAS
- Spec: `02-arquitetura.md` A.2 (árvore do desktop), A.5 (faixas de estado abaixo da barra; Aparência/Sobre como botões fantasma; Verificações e Ações da ficha na faixa do agente), A.10 (linha 03 da meta), B.8 (cortes: desktop 1024, desktop-largo 1280, amplo 1600, toque, hover), B.9.6 (barra superior e abas), B.9.10 (status de salvamento sempre com texto), B.9.11 (faixa de avisos: no desktop 36 px no pé da janela, 44 com `pointer: coarse`; a ficha ocupa `100dvh` menos a barra e a faixa), B.9.14 (dicas no hover e no foco), C.2, C.4 (regra 3: desktop medido pelo método único na coluna mais apertada, conteúdo livre ≥ 55%), C.6.1, C.6.2, C.6.6, C.6.8 (Ir para e janela do vital no desktop).
- Plano: `03-plano.md` §1, tabela de metas (linha 03) e linha 03 da tabela das etapas. `DIVIDAS.md`: itens do cartão do Arquivo (etapa 01) e da chave de `@media` sem fechamento (etapa 02).
- Ferramentas: `docs/redesign/tools/LEIA-ME.md`.

## ESCOPO (decisões tomadas)
1. **`LARGURA_COMPUTADOR` 1280 → 1024** em `js/ui-paginas.js`, por `matchMedia('(min-width: 1024px)')`, numa constante só; o `js/ui-seletor.js` não muda nesta etapa.
2. **Grades por faixa** exatamente como C.2: 1024–1279 duas colunas (A = Resumo; B = Último resultado + abas Perícias · Combate · Habilidades · Rituais · Inventário · Biografia · Agente · Rolagens); 1280–1599 três (A Resumo, B Perícias, C Último resultado + abas); ≥ 1600 quatro (D = Rolagens). A página da ficha não rola; cada coluna rola por dentro com `--sombra-continua` (P-32). Página padrão continua Combate.
3. **Faixa do agente** (C.2): quebra em duas linhas antes de cortar texto (sem reticência em origem, classe, trilha, P-14); Jogador com rótulo visível; NEX com −/+ de 32 px; à direita Regras opcionais, Verificações e **Ações da ficha** (o botão sai da zona de identificação, onde a 02 o pôs, e vem para cá no desktop).
4. **Coluna A:** vitais no trilho com −/+ de 32 px; "PE no turno 0/8" com **Novo turno ao lado** sem desalinhar o cartão PE (P-15); derivados como botões-leitura; ficha sem classe com a chamada "Escolha a classe para calcular os vitais" no lugar dos vitais (P-29). Estado Morrendo no PV do trilho (A.10 Jogo 12).
5. **Coluna B (Perícias):** busca, filtros e Editar presos no topo da zona (`--z-preso-local`); linhas de 36 px; total e botão de rolar sem sobrepor a fórmula (P-14).
6. **Faixa de avisos do desktop** (B.9.11): 36 px no pé da janela (44 com `pointer: coarse`), status de salvamento em texto em repouso ("Salvo às 12:00"), avisos dentro dela, nenhum aviso sobre o conteúdo; no Arquivo, o status fica à esquerda durante o aviso (DIVIDAS.md, G1A t2). Faixas de estado (falha ao salvar, outra aba, ficha compartilhada) abaixo da barra, no fluxo. O celular e o tablet mantêm os avisos atuais (a 04b faz a faixa deles).
7. **Central e Arquivo** (C.2, C.6.1, C.6.2): herói em duas colunas, "Situação do arquivo" como rodapé de uma linha com Backup de todas e Fontes, aviso legal depois; Arquivo com barra, busca, filtros e ordenar numa linha e cartões em 3 colunas (≥ 1280) ou 2 (1024–1279) com ações **sempre visíveis e rotuladas**. **Dívida da etapa 01:** o rodapé do cartão e o rótulo "ORIGEM · TRILHA" voltam a caber numa linha a 1440 (coluna do `dt` ≥ 120 px e revisão da largura do cartão ou dos botões).
8. **Largura máxima:** Central e Arquivo 1440 (`--largura-app`); ficha 1760 centralizada.
9. **Hover e densidade** (C.2): controles de 32–36 px com mouse e 44 com `pointer: coarse`; nada novo só por hover; dicas de ícone no hover e no foco (B.9.14).
10. **Dívida da etapa 02:** a chave de `@media (max-width: 719px)` de `.livro-abas` (`css/style.css:16195`) nunca fecha, e as regras que vêm depois (limite de PE por turno, `.secao__cabecalho--testes`, `.testes__desloc`) ficam presas ao celular. Feche a chave no lugar certo e ajuste essas regras para valerem onde a spec manda (C.2 para o desktop; o celular continua como está até a 04a).

## ARQUIVOS PERMITIDOS
`css/style.css`, `index.html` (classes e a faixa de avisos; mover o botão Ações da ficha para a faixa do agente), `js/ui-paginas.js` (`LARGURA_COMPUTADOR`), `js/ui-app.js` (só o lugar dos avisos no desktop e o status em repouso), `js/ui-dossie.js` (posição do botão Ações da ficha, Novo turno no trilho e o Tab do menu), `css/print.css` (esconder a faixa de avisos no papel), `DESIGN.md` (seção de layout do desktop). `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` sem diff.

## CRITÉRIOS DE ACEITE
Os do plano §1 e a linha 03:
- (a) 1024, 1280, 1440, 1600, 1920 e 2560 sem overflow e com 0 sobreposição de texto;
- (b) 2 colunas em 1024–1279, 3 em 1280–1599, 4 em ≥ 1600;
- (c) conteúdo livre ≥ 55% na coluna mais apertada (método de C.4) em 1024×768 com e sem `pointer: coarse`, 1280×800 e 1440×900; faixa de avisos com 36 px (44 com toque); B.9.11 aceite (1) e (2) em 1024×768 e 1440×900;
- (d) largura máxima respeitada em 2560;
- (e) nada depende de hover;
- (f) Arquivo com o status à esquerda durante o aviso; rodapé e rótulo do cartão numa linha a 1440;
- (g) dívidas da etapa 02 que caem aqui: Tab no menu Ações da ficha devolve o foco ao botão e segue dali (`fecharMenu(true)` sem `preventDefault`); a faixa do agente volta à altura da etapa 01 (≈ y 205 a 1440); a Ajuda de teclado diz, em 1–9, que a tecla leva o foco à coluna quando a página é coluna;
- roteiro A.10 (`roteiro-a10.mjs --etapa 03`): funções da linha 03 dentro da meta no desktop; o resto sem piora contra a etapa 02 (`docs/redesign/evidencias/etapa-02/t1/a10.json`);
- celular e tablet (360×740, 390×844, 768×1024): sem mudança contra a etapa 02, salvo o efeito previsto do item 10, listado.

## ANTES DE ENTREGAR
`OP.runTests()` (1280×800, 1024×768 e 390×844), `roteiro-a10.mjs --etapa 03`, `ida-e-volta.mjs`, `impressao.mjs --comparar`, `contar-literais.mjs` (0), `capturar.mjs` em 1024x768,1280x800,1440x900,1600x900,1920x1080,2560x1440 e no conjunto essencial, com `comparar.mjs` contra `docs/redesign/evidencias/etapa-02/t1`. Saída em `docs/redesign/evidencias/etapa-03/t1-implementador/`; lista do que mudou em `docs/redesign/evidencias/etapa-03/t1/mudancas.md`.

## PROIBIDO
Mudar o celular ou o tablet (≤1023) além do item 10; tirar pager ou dock (são da 04a); função ou handler novo; dados salvos, `op_prefs`, `.json`; cor nova; texto do livro; dependência; push; deploy. Faltou decisão de design? A opção mais conservadora, uma linha em `DECISOES.md`, e siga.

## RETORNO
≤200 palavras: arquivos, colunas por faixa, conteúdo livre medido, A.10, testes, pendências.
