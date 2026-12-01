# Brief · Etapa 01 · Sistema de design global

**Implementador:** sonnet, esforço do frontmatter (médio). **Tentativa:** 1 de 3.
**Branch:** `claude/admiring-dijkstra-8k41r1` (decisão do gate em `DECISOES.md`; vale no lugar de `redesign/ui-ux`). Commit ao final: `etapa 01 tentativa 1`. Sem push e sem deploy: quem envia é o orquestrador.

## OBJETIVO
Transformar o CSS da tela num sistema de tokens explícito (B.1 a B.8 de `docs/redesign/02-arquitetura.md`) e documentá-lo (B.11), **sem mudar o layout**.

## ENTRADAS
- Spec: `docs/redesign/02-arquitetura.md` B.1 (cor por papel), B.2 (tipografia: só os tamanhos e os pisos; a semântica dos títulos é da etapa 07), B.3 (espaçamento e papéis), B.4 (raio), B.5 (sombras e foco por `outline`), B.6 (z-index), B.7 (movimento), B.8 (cortes: só documentar; as consultas de mídia não mudam nesta etapa), B.11 (o que DESIGN.md e design.json recebem).
- Plano: `docs/redesign/03-plano.md` §1 (regras de todas as etapas), §3 linha **01** e §3.1 (greps).
- Ferramentas: `docs/redesign/tools/LEIA-ME.md` (`contar-literais.mjs`, `capturar.mjs` com `camposPequenos` e `secoes`, comparação com a baseline, `ida-e-volta.mjs`, `impressao.mjs`). Baseline em `docs/redesign/evidencias/baseline/`.
- Sistema atual: `DESIGN.md` (ler por partes), `.impeccable/design.json`, `css/style.css:100-560` (tokens atuais).

## ESCOPO
1. **Tokens novos e alterados no topo de `css/style.css`** (blocos de tokens existentes), nos três temas quando houver valor por tema: aliases e derivados de B.1 (`--superficie-elevada`, `--estado-*`, `--opacidade-desabilitado`, `--cor-foco` novo nos temas claro e contraste, `--cor-sombra-suave` nos três, `--cor-aco` no lugar do literal de `:5681`; o fallback `#e5476f` de `:14091` sai); escala tipográfica de B.2 com `max(12px, …)` nos textos e `max(16px, 1rem)` em `--t-campo`; meios passos e papéis de B.3; `--raio-circulo`; tokens de sombra de B.5 e `--foco-largura`; z-index de B.6; `--dur-3` 280 ms, `--dur-saida`, `--curva-recolher`, `--dur-atmosfera` de B.7.
2. **Migração dos literais** fora dos blocos de tokens para os tokens, até `contar-literais.mjs` dar **0** em cada categoria do aceite (b) do plano (espaçamento, tamanho de fonte inclusive dentro de `font:`, raio, sombra, z-index, duração, cor hex), respeitando a lista fechada de exceções. Arredondar para o token mais próximo (empate vai para o menor), como B.3 manda. Use um script de migração (pode ficar em `docs/redesign/tools/migrar-tokens.mjs`) e revise o resultado por blocos; não troque à mão 1 400 linhas.
3. **Foco:** de `box-shadow` para `outline: var(--foco-largura) solid var(--cor-foco); outline-offset: 2px` (B.5).
4. **Rede de segurança de P-01:** grupos de botões em linha com `flex-wrap` (B.9.1). O caso da página Agente já foi corrigido (commit `0520742`); confira os outros grupos de botões em linha.
7. **Overflow residual da baseline:** a ficha ocultista estoura +6 px em 320×568 (`evidencias/baseline/checks.json`, `overflow.culpados`). Ache o elemento e corrija com o mínimo (quebra de linha ou `min-width: 0`), sem mudar o layout nas outras larguras.
5. **`theme-color`** acompanha o tema (B.1, `index.html:7`), com o mínimo de JS em `js/ui-aparencia.js` (só a meta; nenhuma chave nova em `op_prefs`).
6. **`DESIGN.md` e `.impeccable/design.json`:** só o que B.11 lista para a etapa 01 (piso 12 px, tracking máx. 0,12em, escala B.2, espaçamento B.3, raio B.4, sombras e foco B.5, z-index B.6, movimento B.7, cortes B.8). As seções de navegação, layout por faixa, diálogos e avisos são das etapas 02 a 05: não reescreva agora.

## ARQUIVOS PERMITIDOS
`css/style.css`, `DESIGN.md`, `.impeccable/design.json`, `index.html` (só a meta `theme-color`), `js/ui-aparencia.js` (só a atualização da meta `theme-color`), `docs/redesign/tools/migrar-tokens.mjs` (novo). Nada mais. A forma orgânica decorativa fica em `css/style.css:8903` (as linhas do plano estão 2 abaixo por causa do commit `0520742`). `css/print.css` e `css/print-base.css` não mudam (o papel tem cores e tamanhos próprios).

## CRITÉRIOS DE ACEITE (o revisor confere todos)
Os do plano, §1 (testes 652/652 sem queda; dados intactos com `ida-e-volta.mjs` igual à baseline; chaves de `op_prefs` iguais; overflow 0; console só com o 404 de `/api/eu`; impressão igual à baseline com `impressao.mjs --comparar`) e §3 linha 01:
- (a) 0 texto visível < 12 px e 0 campo < 16 px nas telas do conjunto essencial e em 320×568 e 430×932;
- (b) `contar-literais.mjs css/style.css` = 0 em todas as categorias;
- (c) contraste AA de todo par texto/fundo nos 3 temas (`OP.ui.auditarContraste`) e 0 violação axe de contraste;
- (d) overflow da página Agente continua 0 de 320 a 430;
- (e) diff visual: seções com posição dentro de 4 px e tamanho dentro de 8 px da baseline, salvo os efeitos previstos de (a) e do arredondamento, listados por você em `docs/redesign/evidencias/etapa-01/t1/efeitos-previstos.md` (o que mudou de tamanho e por quê).

Nota de medida: o LCP oscila muito entre execuções; `comparar.mjs` usa a mediana por viewport com tolerância de 25% (`tools/LEIA-ME.md`).

## ANTES DE ENTREGAR
Rode `contar-literais.mjs`, `OP.runTests()` (1280×800 e 390×844), `ida-e-volta.mjs` e uma captura rápida do conjunto essencial contra a baseline (comandos no LEIA-ME). Corrija o que falhar antes do commit.

## PROIBIDO
Mudar layout, ordem, navegação, componentes ou textos da interface (etapas 02–05); mudar `@media` ou `LARGURA_COMPUTADOR`; cor nova fora da paleta de B.1; dependência nova; mexer em `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js`; texto do livro de regras; push; deploy. Faltou decisão de design? Pare e devolva a pergunta em uma frase.

## RETORNO
≤200 palavras: arquivos alterados, contagens antes/depois do `contar-literais.mjs`, resultado de `OP.runTests()`, pendências. Sem se declarar aprovado.
