# Brief · Etapa 04a · Celular: casca

**Implementador:** sonnet, esforço do frontmatter (médio). **Tentativa:** única (`DECISOES.md`, 2026-11-30).
**Branch:** `claude/admiring-dijkstra-8k41r1`. Commit ao final: `etapa 04a`. Sem push e sem deploy.

## OBJETIVO
Reconstruir a **casca** da ficha e das telas no celular (≤767) e no tablet (768–1023), conforme `docs/redesign/02-arquitetura.md` A.3, B.9.6, C.3 e C.4: navegação inferior com rótulo, cabeçalho preso de no máximo duas camadas (vitais com −/+ direto e faixa de abas rolável), linha de identidade com Verificações e Ações da ficha, **fim do pager "n/9" e do dock**. O conteúdo das páginas, as gavetas, a faixa de avisos do celular e o teclado virtual são da 04b; o desktop (≥1024) não muda.

## ENTRADAS
- Spec: `02-arquitetura.md` A.3 (árvore do celular e do tablet), A.5 (pager e barra de ícones saem; Rolagens na navegação; Morrendo no vital), A.9 (`scroll-padding`), A.10 (linha 04a da meta), B.8 (cortes de altura: compacto em retrato abaixo de 592 de altura visível; paisagem abaixo de 368 e o modo "baixo" com trilho lateral em altura ≤ 500 com `orientation: landscape`; estreito < 360), B.9.6 (navegação inferior e trilho lateral: anatomia, estados e a11y), B.9.10 (indicadores: selo de Rolagens, barra de 3 px nos vitais), C.3 (diretriz por diretriz), C.4 (orçamento do que fica preso contra a altura visível), C.5 (paisagem e tablet: só a casca), C.6.3 (wireframes da casca), C.6.7.
- Plano: `03-plano.md` §1, tabela de metas (linha 04a), linha 04a da tabela das etapas. `DIVIDAS.md`.
- Ferramentas: `docs/redesign/tools/LEIA-ME.md` (o `capturar.mjs` ganha as checagens da casca antes desta etapa).

## ESCOPO (decisões tomadas)
1. **Navegação inferior** (≤ 1023, exceto paisagem baixa): Central · Arquivo · Ficha · Rolagens · Ir para, ícone de 20 px sobre rótulo de 12 px, itens ≥ 64 px de largura e ≥ 44 px de alvo, 56 px + `env(safe-area-inset-bottom)`, superfície sólida (sem vidro). Ficha e Rolagens somem sem ficha (regra atual de `#nav-ficha`, `js/ui-app.js`). Rolagens abre a página/coluna Rolagens que existe hoje (a gaveta é da 04b) e mostra o selo com o último total. Ir para abre o Ir para da etapa 02. `aria-current="page"` nas telas.
2. **Trilho lateral** em paisagem com altura visível ≤ 500 (`orientation: landscape`): os mesmos itens empilhados, 72 px + `safe-area-inset-left`.
3. **Cabeçalho preso da ficha**, no máximo 2 camadas: camada 1 = vitais PV · PE · SAN (botão do valor + − e + de 44 px com 8 px entre eles; tocar no valor abre o ajuste de vital que existe hoje); forma compacta (uma linha de 52 px, células-botão de 44 px com valor e barra de 3 px; ±1 pelo ajuste) abaixo dos cortes de B.8 ou com largura < 360; paisagem com −/+ ao lado do valor numa linha de 48 px; Morrendo no lugar da barra do PV ("Morrendo 1/3"). Camada 2 = faixa de abas roláveis (Resumo · Perícias · Combate · Habilidades · Rituais · Inventário · Biografia · Agente), abas de 44 px, aba ativa sempre na vista (rolagem automática), contagem de condições em Combate. Nada mais preso: o Último resultado e a faixa do Inventário deixam de ser presos (o resultado vai para a faixa de avisos na 04b; até lá fica no fluxo, no topo da página).
4. **Pager e dock saem** (`#dock-indice`, setas `[data-pagina-delta]`): as funções ficam nas abas, no Ir para da navegação e em `[`/`]` e no deslizar (opcional). Teste E11: reescreva as partes que contam o dock e as setas para as abas e a navegação inferior, no mesmo commit; o total de testes não cai.
5. **Linha de identidade** (barra superior, que rola com a página): monograma · nome · "Classe · NEX n%" · [Verificações n] [Ações da ficha]. O botão Ações da ficha sai da zona de identificação (onde a 02 o pôs) e vem para cá no celular e no tablet.
6. **`scroll-padding-top`** = altura do cabeçalho preso; **`scroll-padding-bottom`** = base (navegação + área segura; a faixa de avisos entra na 04b); nenhum controle focado sob a base (2.4.11). `dvh` e `env(safe-area-inset-*)` nas camadas fixas; `<meta name="viewport">` com `viewport-fit=cover`.
7. **Status de salvamento** sempre com texto (B.9.10) no celular (hoje some sem falha, A.10 Jogo 23): na linha de identidade até a 04b levar para a faixa de avisos.

## ARQUIVOS PERMITIDOS
`index.html`, `css/style.css`, `css/print.css` (esconder navegação e cabeçalho preso no papel), `js/ui-paginas.js` (abas presas, fim do pager e do dock), `js/ui-dossie.js` (vitais −/+ e forma compacta; botão Ações da ficha na linha de identidade), `js/ui-app.js` (navegação inferior, `aria-current`, selo de Rolagens), `js/tests-etapa10.js` (só o E11 do dock e das setas), `DESIGN.md` (navegação do celular). `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` sem diff.

## CRITÉRIOS DE ACEITE
Os do plano §1 e a linha 04a:
- (a) 320×568, 360×740, 390×844, 430×932 e 844×390 sem overflow;
- (b) cabeçalho preso ≤ 25% da altura visível e ≤ 2 camadas, também em 390×664, 375×548, 320×460 e 844×340; conteúdo livre ≥ 55% (C.4); forma compacta só abaixo dos cortes de B.8 ou com largura < 360;
- (c) navegação com 5 destinos rotulados (≥ 12 px), alvos ≥ 44×44 e ≥ 8 px entre itens; −/+ de 44 px com 8 px entre eles; abas de 44 px; aba ativa sempre dentro da faixa;
- (d) PV, PE e SAN visíveis em todas as páginas da ficha e ajustáveis por −/+ sem sair da página (ou pelo ajuste na forma compacta);
- (e) `scroll-padding-bottom` igual à base e nenhum controle focado sob a base;
- (f) `env(safe-area-inset-*)` e `dvh` nas camadas fixas;
- (g) pager e dock fora; `roteiro-a10.mjs --etapa 04a`: funções da linha 04a dentro da meta no celular; nenhuma pior que a etapa 03;
- desktop (≥ 1024) sem mudança contra a etapa 03.

## ANTES DE ENTREGAR
`OP.runTests()` (390×844, 844×390 e 1280×800), `roteiro-a10.mjs --etapa 04a` e `--teclado`, `ida-e-volta.mjs`, `impressao.mjs --comparar`, `contar-literais.mjs` (0), `capturar.mjs` em 320x568, 360x740, 390x844, 430x932, 844x390, 390x664, 375x548, 320x460, 844x340, 768x1024 e 1280x800, com `comparar.mjs` contra `docs/redesign/evidencias/etapa-03/t1`. Saída em `docs/redesign/evidencias/etapa-04a/t1-implementador/`; lista do que mudou em `docs/redesign/evidencias/etapa-04a/t1/mudancas.md`.

## PROIBIDO
Mudar o desktop; gavetas, faixa de avisos do celular, teclado virtual e conteúdo das páginas (04b); função ou handler novo; dados salvos, `op_prefs`, `.json`; vidro nas camadas presas do celular; cor nova; texto do livro; dependência; push; deploy. Faltou decisão de design? A opção mais conservadora, uma linha em `DECISOES.md`, e siga.

## RETORNO
≤200 palavras: arquivos, alturas presas medidas por viewport, A.10, testes, pendências.
