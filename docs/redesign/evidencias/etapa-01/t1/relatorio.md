# Etapa 01 · tentativa 1 · verificação
Commit verificado: ce553ae (base 0f6e901). Site em 127.0.0.1:8765. Site sem diferença entre ce553ae e HEAD (e4ad32c). Fatos apenas; números medidos.
## Captura (369 capturas, checks.json)
- 213 essencial+todas, escuro · 90 em 320x568 e 430x932, escuro · 66 principais claro e contraste em 390x844 e 1440x900.
- Testes OP.runTests: 652/652, 0 falhas (etapa e baseline).
- Comuns com a baseline: 233 · só na baseline: 66 · só na etapa: 136.
- Overflow horizontal: etapa 0 estouros em 369 capturas. Baseline 2 (320x568: ficha-ocultista-resumo e -rituais, 6 px cada).
## Texto e campos (369 capturas etapa; 233 comuns na baseline)
- Textos <12 px: etapa 0 elementos. Baseline 2384.
- Campos <16 px: etapa 0 elementos. Baseline 281.
## Alvos de toque (233 comuns, etapa / baseline)
- <44 px: 5096 / 5090 (+6: ficha-combatente-agente@1280x800 121→124; ficha-nova-agente@1280x800 123→126).
- <24 px: 864 / 864.
## Axe (serious/critical; moderate/minor = 0 em ambas)
- Única regra: label-content-name-mismatch, 1881 nós / 1881 nós nas 233 comuns. Total etapa (369 caps): 2491 nós; baseline (299 caps): 2839.
- color-contrast: 0 violações nas 369 capturas (66 claro/contraste). Limite: capturar grava só violações, não "incomplete".
## Console e requisições
- 369/369 capturas: 1 erro de console e 1 requisição falha, ambos `/api/eu` 404 (esperado sem Worker, LEIA-ME). Nada além disso.
## Literais (css/style.css, 16061 linhas; fora dos tokens: etapa / baseline)
- espaco 0 / 984 · fonte 0 / 393 · raio 0 / 65 · sombra 0 / 71 · camada 0 / 30 · duracao 0 / 48 · cor 0 / 2.
- Exceções iguais: raio "organica" 1; sombra "fio" 14. Dentro de tokens: fonte 4 e cor 265 em ambas.
## Ida e volta (ida-e-volta.json)
- 0 diferenças: fixtures nova, combatente, especialista, ocultista e op-backup idênticos; chaves de op_prefs e localStorage iguais.
## Impressão (impressao.json, impressao-comparacao.md)
- 0 diferenças: 22 seções (12 visíveis), 3 páginas no PDF, 219 KB.
## Comparação de seções (comparacao.json)
- 360 diferenças (215 posição >4 px; 145 tamanho >8 px) em 103 capturas, 23 ids de seção distintos.
- Maiores (px, captura, seção, antes→depois):
  1. 86 · modal-regras-opcionais@390x844 · #dialogo-regras · y 24→110
  2. 53 · ficha-nova-combate@1440x900 · #pagina-combate · h 679→626
  3. 53 · ficha-nova-combate@1440x900 claro · #pagina-combate · h 679→626
  4. 51 · ficha-combatente-agente@320x568 · #pagina-agente · h 2826→2775
  5. 50 · modal-fontes@768x1024 · #dialogo-fontes · y 722→672
  6. 47 · ficha-combatente-agente@320x568 · #secao-recursos · y 2459→2412
  7. 47 · ficha-combatente-combate@1440x900 · #pagina-combate · h 1486→1439
  8. 47 · modal-editar-atributos@1440x900 · #pagina-combate · h 1486→1439
  9. 47 · modal-editar-pericias@1440x900 · #pagina-combate · h 1486→1439
  10. 47 · ficha-combatente-combate@1440x900 claro · #pagina-combate · h 1486→1439
## Fixos, CLS, LCP (comparacao.json)
- CLS (tolerância 0,02): 5 capturas diferem. central-fichas@768x1024 0,063→0,039; modal-confirmar@768x1024 0→0,024; modal-sobre@768x1024 0,031→0,009; ficha-combatente-rituais e -biografia@768x1024 0,021→0.
- modal-regras-opcionais@390x844: fixos.topoPct 0→13,4.
- LCP mediana (principais, escuro), baseline→etapa: 320 352→764 ms; 360 760→272; 390 796→336; 430 784→440. Oscila entre execuções (LEIA-ME).
## Foco (foco.json; foco-*.png e alcance-*.png)
- Diálogo regras opcionais, 390x844 e 1440x900, 3 temas, Tab 1–5: passo 4 = body (fora do diálogo); passo 5 = dialog#dialogo-regras. Passo 0 com :focus-visible: sim em 390, não em 1440 (3 temas).
- Outline em foco (todos os passos com foco no diálogo): escuro 3px solid rgb(227,197,138), offset 2px; claro 3px solid rgb(122,90,20), offset 2px; contraste 4px solid rgb(255,216,77), offset 3px.
- Central: o botão com data-acao-app="nova-ficha" tem rótulo "Registrar novo agente" (index.html:165), não "Nova ficha". Tab 1–5 não alcança; alcança no Tab 8 em 390 e 1440, 3 temas. Outline igual ao acima, medido no alcance.
- "Nova ficha" (index.html:252, tela Arquivo): alcançado no Tab 8, mesmo outline.
## Diff
- `git diff --stat 0f6e901 ce553ae`: 16 arquivos, 210524 inserções, 1723 remoções (inclui docs/redesign).
- Site (`-- . ':!docs/redesign'`): 4 arquivos, 2094 inserções, 1723 remoções: css/style.css (3398 linhas), .impeccable/design.json (331), DESIGN.md (82), js/ui-aparencia.js (6).
- Fora do escopo: docs/redesign/.gitignore estava modificado na árvore antes da execução.
