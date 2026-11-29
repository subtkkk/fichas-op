# Etapa 01 · tentativa 2 · verificação
Commit verificado: a546fd0 (ce553ae → a546fd0; base 0f6e901). Site em 127.0.0.1:8765 (não respondia; subido por esta execução). Fatos apenas.

## Captura (369 capturas, checks.json)
- 213 essencial+todas escuro · 90 em 320x568 e 430x932 escuro · 66 principais claro e contraste em 390x844 e 1440x900. Unidas em 3 execuções (capturar.mjs sobrescreve checks.json).
- Testes OP.runTests: 652/652, 0 falhas (t1 652/0; baseline 652/0).
- Comuns com baseline 233 · só baseline 66 · só etapa 136.
- Overflow horizontal: 0 estouros em 369 (t1 0). Baseline 2: 320x568 ficha-ocultista-resumo e -rituais, +6 px.
- Textos <12 px: 0 elementos (t1 0). Baseline 3424 em 299 capturas.
- Campos <16 px: 0 elementos (t1 0). Baseline 432 em 299 capturas.

## Alvos de toque
- <44 px, 369 capturas: t2 7525 · t1 7531 (-6) · baseline 8165 (viewports diferentes).
- <24 px: t2 1383 · t1 1383.
- ficha-combatente-agente@1280x800 escuro: 121 (t1 124; baseline 121). ficha-nova-agente@1280x800 escuro: 123 (t1 126; baseline 123).

## Axe (serious/critical; moderate/minor = 0)
- t2 195 violações / 2491 nós = t1 (195 / 2491). Baseline 218 / 2839.
- Única regra: label-content-name-mismatch (serious).
- color-contrast: 0 violações nas 369 capturas (inclui 66 claro e contraste). Limite: captura grava só violações.

## Console e requisições
- 369/369 capturas: 1 erro de console e 1 requisição falha, ambos /api/eu 404 (esperado sem Worker).

## Regressão (comparacao.json)
- Contra t1 (relatorio-comparacao-t1.md): 9 diferenças. alvos <44 em agente@1280x800 (2 telas); fixos.topoPct em modal-regras-opcionais @320 (20,1→0), @390 (13,4→0), @430 (0→12,1); #dialogo-regras y 110→24 @320 e @390, 24→110 @430; LCP mediana @430 440→824 ms (oscilação, LEIA-ME).
- Contra baseline (relatorio-comparacao.md, --ignorar-ausentes): 631 diferenças. secao posição >4 px 214 (82 telas); secao tamanho >8 px 145 (73 telas); textosPequenos 197 e camposPequenos 55 (baseline >0 → etapa 0); cls 7; fixos.rodapePct 5; fixos.topoPct 3; lcp 3; overflow 2.
- CLS >0,02 em 4 capturas @768x1024: central-fichas 0,039; modal-fontes 0,039; arquivo 0,024; modal-confirmar 0,024.

## Literais (css/style.css; fora dos tokens t2 / baseline)
- espaco 0/984 · fonte 0/393 · raio 0/65 · sombra 0/71 · camada 0/30 · duracao 0/48 · cor 0/2.
- Exceções: raio "organica" 1; sombra "fio" 10 (t1 14). Dentro de tokens: fonte 4, cor 265 (igual à t1).

## Ida e volta e impressão
- Ida e volta: 0 diferenças contra baseline (nova, combatente, especialista, ocultista, op-backup idênticos; chaves de op_prefs e localStorage iguais).
- Impressão: 0 diferenças contra baseline. 22 seções (12 visíveis), 3 páginas no PDF, 219 KB.

## Foco (foco.json; foco-medicao.mjs; modal-regras-opcionais aberto por Enter no #botao-regras-opcionais; Tab 1–5)
- Ordem igual em 390x844 e 1440x900, 3 temas: 0 regra-sem-sanidade · 1 regra-nex-nivel · 2 summary · 3 button Pronto · 4 body (foco sai do diálogo) · 5 dialogo-regras.
- :focus-visible: sim nos passos 0–3 e 5 (todos os casos); t1 registrou "não em 1440" no passo 0.
- Outline computado: escuro 3px solid rgb(227,197,138) offset 2px; claro 3px solid rgb(122,90,20) offset 2px; contraste 4px solid rgb(255,216,77) offset 2px.
- Contraste: t1 registrou offset 3px; t2 registra 2px.

## Diff
- `git diff --stat ce553ae a546fd0`: 31 arquivos, 113090 inserções, 56390 remoções (inclui docs/redesign).
- `git diff --name-only 0f6e901 a546fd0 -- . ':!docs/redesign'`: 4 arquivos: css/style.css, .impeccable/design.json, DESIGN.md, js/ui-aparencia.js (2107 inserções, 1735 remoções).
- Pendência de escrita: captura-escuro.log estava versionado (384434b, 1 linha); foi sobrescrito por esta execução.
