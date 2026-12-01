# Ferramentas de captura e verificação (redesign)

Tudo aqui é independente do site. Só `axe-core` está instalado (`npm i` nesta pasta); o `playwright` vem do ambiente (global).

## Servidor local (obrigatório)
    cd /home/user/fichas-op && python3 -m http.server 8765 --bind 127.0.0.1 &
Ao terminar: `pkill -f "http.server 8765"`. Sem Worker: o botão Conta fica oculto e `/api/*` dá 404 (esperado).

## Fixtures
`docs/redesign/fixtures/ficha-{nova,combatente,especialista,ocultista}.json` (ids `fx-*`). Regerar (modelo mudou):
    node /home/user/fichas-op/docs/redesign/tools/gerar-fixtures.mjs
A semente do localStorage está em `capturar.mjs` (função `semente`, chaves `op_idx_v2`, `op_f_<id>`, `op_prefs`).

## Capturar
Conjunto essencial (360x740, 390x844, 768x1024, 1280x800, 1440x900), todas as telas, tema escuro:
    node /home/user/fichas-op/docs/redesign/tools/capturar.mjs --saida /home/user/fichas-op/docs/redesign/evidencias/<etapa>/<tentativa> --viewports essencial --telas todas
Matriz completa da Fase 0 (299 capturas, ~5 min):
    node .../capturar.mjs --preset fase0 --saida .../evidencias/<etapa>/<tentativa>
Opções: `--base URL` (padrão http://127.0.0.1:8765/), `--viewports essencial|completa|390x844,1440x900`,
`--telas todas|principais|modais|prefixo1,prefixo2` (ex.: `ficha-combatente,modal-vital`), `--temas escuro,claro,contraste`,
`--paralelo 4`, `--sem-axe`, `--sem-testes`, `--fixtures pasta`.

## Saídas (na pasta de --saida)
`<tela>__<viewport>__<tema>.png` (DPR 1, reducedMotion, relógio fixo 2026-11-30), `checks.json`, `relatorio.md` (<=60 linhas).
Telas principais saem em página inteira (a dock/barra fixa aparece no meio nas capturas altas do celular); modais, toasts e rolagem saem só na janela.
`checks.json` por captura: console, requisicoesFalhas, overflow, alvos (<44, <24), textosPequenos (<12px), axe.graves, foco (25 Tab), titulos, fixos (topoPct/rodapePct), lcpMs, cls, dialogoRect; e `testes` (OP.runTests, 1x por execução).
Campos novos (aditivos, só em capturas feitas depois da baseline regenerada): `camposPequenos` (input/select/textarea visíveis com font-size < 16 px: total, elementos, exemplos) e `secoes` (retângulos x, y, w, h de `.secao`, `.zona`, `.pagina-painel` visíveis e do diálogo aberto; chave = `#id` ou `.secao[Título]`; x/y em coordenadas do documento).

## Baseline regenerada (commit 0520742) e como comparar uma etapa
A baseline fica em `evidencias/baseline/` (checks.json, relatorio.md, literais.json/.txt, ida-e-volta.json, impressao.json, pdf/). Os números originais da Fase 0 ficam em `evidencias/fase0/`. Refazer a baseline: worktree do `0520742` fora do repositório, `python3 -m http.server 8766 --bind 127.0.0.1` nele, e os comandos abaixo com `--base http://127.0.0.1:8766/`; ao fim, matar o servidor e `git worktree remove --force`.

Comparar uma etapa (site em 8765; `E=/home/user/fichas-op/docs/redesign/evidencias`, `T=/home/user/fichas-op/docs/redesign/tools`):
1. Captura: `node $T/capturar.mjs --saida $E/<etapa>/<tentativa> --viewports essencial --telas todas`
2. Regressão: `node $T/comparar.mjs $E/baseline $E/<etapa>/<tentativa> --ignorar-ausentes` grava `relatorio-comparacao.md` (<= 60 linhas) e `comparacao.json` na pasta da etapa. Lista por tela/viewport/tema: overflow, alvos <44 e <24, textos <12, campos <16, axe, fixos, console, CLS (> 0,02), testes e seções que mudaram > 4 px de posição ou > 8 px de tamanho (`--tol-pos`, `--tol-tam`). O LCP vai pela mediana por viewport (> 25%, `--tol-lcp`): por captura ele oscila de -88% a +370% entre duas execuções iguais. Sem `--ignorar-ausentes`, captura que existe só de um lado conta como diferença. Saída 0 = sem diferenças.
3. Literais: `node $T/contar-literais.mjs <css/style.css> --json <saida>/literais.json --texto <saida>/literais.txt` (definições e exceções no cabeçalho do script). Baseline: `evidencias/baseline/literais.json` (campo `totais.<categoria>.fora`).
4. Dados: `node $T/ida-e-volta.mjs --base http://127.0.0.1:8765/ --saida <saida>/ida-e-volta.json --comparar $E/baseline/ida-e-volta.json` (hash dos JSON exportados das 4 fixtures e do op-backup, chaves de `op_prefs` e de `localStorage` depois do roteiro de Aparência; só `exportadoEm` é ignorado). Código 1 se algo difere.
5. Impressão: `node $T/impressao.mjs --base http://127.0.0.1:8765/ --saida <saida> --comparar $E/baseline` (ordem e visibilidade das seções da fixture combatente em `print`, títulos por página do PDF via `pdftotext`; PDF em `<saida>/pdf/`, fora do git se > 2 MB). Código 1 se algo difere.
Teste das próprias ferramentas: base contra base (captura parcial 390x844 e 1440x900 contra a baseline completa, ida-e-volta, impressão) dá 0 diferenças.

## Roteiro A.10 (toques até as 66 funções) e teclado
`node $T/roteiro-a10.mjs --saida $E/<etapa>/<tentativa> [--etapa 02] [--so jogo-9,rara-1] [--com-futuras]` grava `a10.json` e `a10.md` (<=60 linhas); `--teclado` grava `a10-teclado.json/.md` (Tab x40, Enter/Esc, 1-9, `[` `]`, `?`, `/`, Ctrl K). Com `--etapa NN` as funções da etapa vão contra a meta lida de `03-plano.md` §3; as outras contra "Hoje D/M". Código 1 se algo ficar fora da meta ou pior que hoje.
As rotas ficam em `rotas-a10.json` (passos `clicar`, `tecla`, `buscarIrPara`, `rolar`, `js`; `alvo`; `futura: true` = UI nova sem seletor ainda, o levantador completa no começo da verificação). Sem Worker, Conta (rara-18), Admin (19) e ficha compartilhada (20) ficam "não alcançada", e Escolher do livro e Efeitos automáticos (prep-8, 9) também. Baseline em `evidencias/baseline/a10.json` e `a10-teclado.json`.


## Checagens de desktop (etapa 03; campos aditivos no checks.json)
Corte `desktop` = largura >= 1024. `sobreposicao` (pares de elementos de texto visível que se cruzam > 2 px nos dois eixos; total + 10 exemplos; recorta por `overflow` e ignora texto fora do documento), `colunas` (zonas `.ficha-layout .zona` visíveis, x/w/faixa; `lado_a_lado`; `modo: pager` se não houver zona), `conteudoLivre` (C.4: altura visível menos a união vertical de fixos/sticky que cruzam a coluna, mais o que fica acima dela se a página não rola; ignora fundo decorativo e `pointer-events:none`; `livrePct` = coluna mais apertada) e `avisosDesktop` (dispara `OP.uiApp.aviso`; aceite (1) contido em `#faixa-avisos`/`.faixa-avisos`/`[data-faixa-avisos]` e (2) dy/dh da faixa sem e com aviso; "sem faixa" enquanto ela não existe).
Baseline de desktop da etapa 02 (c5f4e60): `evidencias/etapa-02/desktop-base/` (1024 a 2560, telas principais, escuro).
