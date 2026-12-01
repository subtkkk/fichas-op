# Verificação · Etapa 03 · t1 (levantador)
Commit 59b8782 (base bb07c07). Chromium 158, Playwright 1.63. Relógio fixo, reducedMotion, DPR 1. Servidor 8765 encerrado ao fim; base 02 (bb07c07, git archive) em 8766.

## Testes e captura
- OP.runTests 1280x800, 1024x768 e 390x844: 653/653 em cada (`verif-testes.json`). Base 02: 653/0.
- Desktop escuro (raiz t1/): 258 capturas, 6 larguras. 7 sem abrir: modal-conta x6 (sem Worker) e modal-editar-pericias@1024 (gatilho na aba Perícias; o roteiro usa combate).

## Colunas (ficha, escuro)
- 1024: 2 (343 e 609 px). 1280: 3 (332/369/498). 1440: 3 (377/418/565). 1600: 4 (325/361/834/324). 1920: 4. 2560: 4 (367/408/905/330), `.ficha-layout` x400 w1760.
- 1600 e 1920: a caixa de `zona--pag` contém a de `pagina-rolagens` (1600: 324x706; 1920: 330x886). Sem texto sobreposto; conferido em `ficha-combatente-combate__1600x900__escuro.png`.

## Conteúdo livre (C.4, mouse e toque)
- Mouse: 1024 61,3% | 1280 56,5% | 1440 65,3% | 1600 61,3% | 1920 67,8% | 2560 75,8%.
- Toque 1024 (coarse confirmado, faixa 44 px): mínimo 54,9% em inventário e especialista-inventário (`zona--pag`, 346 px presos): falha por 0,1 pt.

## Overflow, sobreposição, avisos
- Overflow horizontal: 0 (todas as larguras, escuro; claro e contraste 1440 também). Sobreposição de texto: 0 em 1024–2560.
- Faixa de avisos: 36 px com mouse, 44 px com toque (1024). Aceite (1) contido: sim (1024 e 1440). Aceite (2) dy 0 e dh 0 (1024 e 1440).
- Arquivo 1440 com aviso: status "Salvo às 12:00" em x32 (w119); aviso em x167 (w1241). Status à esquerda: sim (`verif-aviso-arquivo.json`).

## Faixa do agente (1440)
- `#secao-identificacao` y65–198 (h133); coluna A em y206. Base 02: y75–248, y262. Regras, Verificações e Ações empilhados em x685, y77/115/153.

## Teclado e menu Ações (1440)
- Tab x40: foco visível 40/40, 5 fora da tela. Diálogo Sobre (Enter, Esc, retorno do foco) ok.
- Teclas 1–9: 1 e 2 movem o foco para a coluna; Ajuda cita a coluna (`index.html:2165`).
- Menu Ações: abrir põe o foco no 1º item. Tab uma vez leva o foco a `#campo-nome` (próximo controle depois do botão); menu fechado, aria-expanded=false.

## Arquivo 1440 (cartão)
- Rodapé em 2 linhas: carimbo y632 (h16), ações y664 (h45); rodapé 632–709 = 77 px. Falha do aceite (f).
- `dt` "Origem · trilha" (uppercase): 1 linha, 16 px, coluna 128 px. Atende.

## A.10 (`roteiro-a10 --etapa 03`)
- D 121/132 alcançadas; fora da meta 0; não alcançadas 11 (mesmo conjunto da 02). Toques D e M iguais à 02 em todas as funções.
- "Pior que hoje": 6 (rara-6/7/8, D e M, 2 toques). Valor igual ao da 02; a referência mudou de meta (3) para Hoje (1). Exit 1.
- Pendente: 20 rotas `futura` não completadas (Ir para nas funções 5, 27, 28, 39; faixa de abas do celular, 04a).

## Celular e tablet (360, 390, 768; principais; 57 capturas)
- Contra a 02 (mesmo código): overflow, alvos, axe, console, sobreposição (53 nas duas), campos e testes iguais.
- Só mudança de chave de seção: `.zona[Perícias]` virou `#pagina-pericias` (role e aria-label novos); painel `#pagina-rolagens` (data-oculta) entra no DOM. Posição e tamanho dentro da tolerância. Ou seja, sem mudança visual medida, mas o DOM mudou.

## Alvos
- Mouse, <44: máx 62 (1024), 123 (1440), 137 (1600+). <24: 10 em `ficha-combatente-combate` a 1440 (`button.derivado__abrir` 7–22 x 12 px; inputs 17x17). Falha pela regra de 24 px.
- Toque 1024: <44 máx 16; <24 máx 14 (inclui `select` com largura 1 px; a conferir).

## Texto, campos, axe, console
- Texto <12 px: 0. Campos <16 px: 57 (1024) a 115 (1600+).
- Axe: `label-content-name-mismatch` (serious) em todas as telas. Combate 1440: 18 nós (02: 32); 1024: 4 (02: 6). Sem outra regra grave.
- Console: 1 erro por captura (404 /api/eu, sem Worker; igual à 02). CLS máx 0,018. Um h1 por captura.

## Literais, ida e volta, impressão
- `contar-literais` exit 0 (fora 0). `ida-e-volta` idêntico. Impressão: 0 dif. contra a 02; contra a baseline, 3 já presentes na 02.
- Comparações: `relatorio-comparacao-desktop-base.md` (932 dif., esperado); `relatorio-comparacao-etapa02.md`.

## Diff stat (bb07c07..59b8782, sem docs)
8 arquivos, +1219 / -142: css/style.css 1147, js/ui-paginas.js 88, js/ui-app.js 67, index.html 26, js/ui-dossie.js 12, js/tests-etapa10.js 10 (fora da lista permitida), DESIGN.md 10, css/print.css 1.

## Lacunas
- Toque em 1024: `capturar.mjs` não tem opção; usei `capturar-toque.mjs` (cópia, hasTouch em 1024; 14 principais). Não medido: hover; `modal-editar-pericias` a 1024.
- Scripts ad hoc: `verif-*.mjs`, `resumo-desktop.py`; `node_modules` é link para `tools/`.
