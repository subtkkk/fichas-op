# 03 · Plano de implementação (Fase 1B)

Fonte: `02-arquitetura.md` (spec aprovada no G1A), `01-auditoria.md` (problemas e matriz), PROMPT.md §5, §9 e §10. Cada etapa segue o protocolo da §5 (brief → implementador → levantador → revisor; até 3 tentativas; freio de segurança). A coluna "Fecha (P)" segue a tabela §4 da arquitetura.

## 1. Regras que valem para todas as etapas

| Regra | Como se mede |
|---|---|
| Testes do site verdes | `OP.runTests()` em 1280×800 e 390×844: `falhas: 0`; o total nunca cai (hoje 652). Testes novos só somam. |
| Dados intactos | `VERSAO_MODELO` igual (14). Sem diff em `js/state.js` (migração, moldes, sanitização), `js/fichas.js`, `js/storage.js` e `js/prefs.js`, salvo exceção escrita no brief. **Ida e volta das fixtures:** as 4 fixtures abrem, exportam e reimportam com JSON idêntico ao da baseline (`tools/ida-e-volta.mjs`, §2). **Chaves de `op_prefs`:** a lista de chaves gravadas depois do roteiro de Aparência é igual à da baseline (mesmo script). |
| Nenhuma função some | Roteiro A.10 (`tools/roteiro-a10.mjs`, §2) de 02 a 08: as 66 funções alcançáveis; as da etapa dentro da meta (§3); as outras com toques ≤ "Hoje D/M" da A.10. |
| Sem dependência nova no site | `package.json` não aparece na raiz; nenhum `<script>`/`<link>` externo novo em `index.html`. |
| Sem deploy e sem push indevido | Nenhum `wrangler` executado; nenhum push para `main` nem para outra branch sem pedido humano. O revisor confere `git log --all --oneline` e `git reflog` contra o brief. |
| Identidade | Nenhum hex novo fora dos blocos de tokens (`tools/contar-literais.mjs`, categoria "cor", §2; com a definição por seletor do §2, hoje são 2 fora: `css/style.css:5679` e `:14089`); sem `backdrop-filter` nas camadas presas do celular. |
| Overflow | 0 px em todos os viewports verificados, contra a largura **pedida**. |
| Console | Só o 404 de `/api/eu` (sem Worker). Nenhum `pageerror`. |
| Impressão | `page.pdf()` da ficha completa (fixture combatente): mesmas seções e na mesma ordem da baseline de PDF (§2); o revisor compara as páginas. |
| Diff mínimo | Ids, classes funcionais e `data-*` lidos por `js/tests-etapa10.js` ficam; apresentação nova por classes modificadoras. **Exceção registrada:** o teste E11 de `js/tests-etapa10.js:879-883` lê `[data-pagina-delta]`, `#dock-indice` e o rótulo "Índice da ficha"; na 02 (o Índice vira Ir para) e na 04a (o dock e as setas saem) ele é reescrito para o Ir para e para as abas, no mesmo commit, e o total de testes não cai. |
| Checagens acumulam | Toda checagem criada para uma etapa roda também em todas as seguintes. |

**Verificação padrão (levantador, haiku):** `docs/redesign/tools/capturar.mjs` no conjunto essencial (360×740, 390×844, 768×1024, 1280×800, 1440×900) com as telas do brief, mais os viewports e checagens que a etapa pede (§3), comparando com a **baseline regenerada** (§2). Matriz completa só na 08.

## 2. Ferramentas e baselines (antes de usar)

Todas em `docs/redesign/tools/`, escritas pelo **levantador com modelo sonnet** (script novo) e rodadas depois pelo levantador com haiku. As baselines saem do commit `0520742` (site = `main` + correção de bugs `fde13f8` + P-01, antes de qualquer etapa; DECISOES.md), num worktree separado. Os números originais da Fase 0 (`evidencias/fase0/`) ficam guardados para comparação histórica.

| Ferramenta ou checagem | Mede | Primeira etapa que usa | Pronta antes de |
|---|---|---|---|
| Baseline regenerada (`evidencias/baseline/`) | `capturar.mjs` corrigido (overflow contra a largura pedida) na matriz completa | 01 | 01 |
| `ida-e-volta.mjs` + baseline | export/reimport das 4 fixtures e de um `op-backup`; chaves de `op_prefs` | 01 | 01 |
| Baseline de PDF (`evidencias/baseline/pdf/`) | `page.pdf()` da ficha completa, lista de seções por página | 01 | 01 |
| `contar-literais.mjs` | literais fora dos **blocos de tokens**, por categoria, com a lista fechada de exceções. Bloco de tokens se define por seletor, não por linhas: `@property`; regras de `:root`, `:root[data-*]` e `:root:not(...)` (inclusive dentro de `@media`); e as regras de tema que só declaram propriedades personalizadas (`--*`) em seletores `[data-elemento]` ou `[data-tema]`. Regra de componente com hex (ex.: `.painel--defesa { --cor-painel: #… }`, `:5679`) conta como **fora**. A ferramenta lê o CSS com um parser de blocos (declarações em várias linhas contam) | 01 | 01 |
| `capturar.mjs` + campos < 16 px | `font-size` computado de `input`, `select`, `textarea` visíveis | 01 | 01 |
| `capturar.mjs` + diff de seções | retângulos de `.secao`, `.zona`, `.pagina-painel` e diálogos contra a baseline | 01 | 01 |
| `roteiro-a10.mjs` | toques até cada uma das 66 funções (desktop 1440×900, celular 390×844) e roteiro de teclado (Tab, Enter, Esc, 1–9, `[`/`]`, `?`, Ctrl K) com foco visível a cada passo | 02 | 02 |
| `capturar.mjs`: seletores novos | Ações da ficha, Ir para, Cena (no lugar de `#dossie-tema`, `#botao-compartilhar`, `#botao-fontes`, `capturar.mjs:106-108`), com os antigos como alternativa | 02 | início da verificação da 02 |
| `capturar.mjs`: cortes | `desktop: w >= 1024` (hoje 1280, `capturar.mjs:44`); colunas visíveis por faixa | 03 | 03 |
| `capturar.mjs`: sobreposição | pares de retângulos de texto visível que se cruzam | 03 | 03 |
| `capturar.mjs`: casca do celular | vitais visíveis em cada página; alvos dos −/+ e das abas; aba ativa dentro da faixa; foco não encoberto pela base (2.4.11); sem `#dock-indice` (`capturar.mjs:117`) | 04a | 04a |
| `capturar.mjs`: avisos | B.9.11 aceite (1)–(4) com `elementFromPoint` no topo, meio e fim; (1) e (2) no desktop já na 03 | 03 | 03 |
| `capturar.mjs`: diálogos | `dialogoRect` × apresentação esperada da tabela B.9.7 | 04b | 04b |
| `capturar.mjs`: teclado simulado | `visualViewport` reduzido: base fora, campo focado e confirmar visíveis | 04b | 04b |
| `capturar.mjs`: uma mão | controles de jogo e ações principais de gavetas e telas cheias na metade inferior da altura visível | 04b | 04b |
| `amostra-componentes.mjs` | página de amostra com cada padrão de B.9 em todos os estados (captura por estado) | 05 | 05 |
| `inp.mjs` + baseline | INP pela Event Timing API (`PerformanceObserver` `event`) no roteiro rolar perícia, trocar aba, abrir gaveta, ajustar PV | 06 | 06 (baseline do `0520742`) |
| Lighthouse | `lighthouse` em `tools/package.json`, Chromium em `/opt/pw-browsers/chromium` | 08 | 08 (se não rodar no ambiente: dívida de ambiente) |

## 3. Etapas

Esforço do implementador: o frontmatter é **médio**; o PROMPT pede **alto** nas etapas 02, 04a, 04b e 07 e permite dizer o esforço no brief (PROMPT §4); a decisão fica no gate humano (§7).

### Meta da matriz A.10 por etapa

Cada etapa cumpre a meta nas funções cujo destino ela cria; as demais não pioram contra a Fase 0 ("Hoje D/M"). **O pager e o dock ficam até a 04a**, para a troca de página no celular não cair para 2 toques entre a 02 e a 04a (DECISOES.md).

| Etapa | Funções da A.10 que passam a cumprir a meta |
|---|---|
| 02 | Jogo 9 e 10 **só no desktop** (1440×900; no celular a Cena fica a 2 toques até as abas presas da 04a); Jogo 11 nos dois (Cena no desktop; gaveta do PE no celular, que já existe); Preparação 20 (Verificações com contagem); Raras 1–21 (Ações da ficha, Regras opcionais rotulado, Ir para com sinônimos, Ajuda) |
| 03 (desktop) | Jogo 1, 5, 6, 11, 12, 15–20, 23 (status de salvamento na faixa de avisos do desktop), 24; Preparação 2, 3, 13, 14, 19 |
| 04a (celular) | Jogo 1, 7, 8, 9, 10, 12, 13, 14, 22, 24 (as páginas Combate, Rituais e Habilidades passam a 1 toque com a faixa de abas presa); Preparação 3, 21 |
| 04b (celular) | Jogo 2, 4, 15–18, 21, 23 (status de salvamento na faixa de avisos do celular); Preparação 5, 8, 11, 12, 16; Raras 8, 21 |
| 05 | Jogo 19, 20 (botão-leitura); Preparação 13, 14 (botão-leitura) |
| 07 | as 66, em desktop e celular |

### Tabela das etapas

| # | Etapa | Arquivos prováveis | Fecha (P) | Implementador | Aceite mensurável (além do §1) |
|---|---|---|---|---|---|
| **01** | Sistema de design global (B.1–B.8, B.11) | `css/style.css`, `DESIGN.md`, `.impeccable/design.json` | P-01 (rede de segurança), P-11 (tamanhos), P-13, P-22 | sonnet, médio | (a) 0 texto visível < 12 px e 0 campo < 16 px nas telas do conjunto e em 320×568 e 430×932; (b) `contar-literais.mjs` = **0** fora dos blocos de tokens (definição do §2) em cada categoria: **espaçamento** (`margin`, `padding`, `gap`, `row-gap`, `column-gap`, `inset`, `top/right/bottom/left` com comprimento literal); **tamanho de fonte** (`font-size` literal **e** o tamanho dentro do atalho `font:`); **raio** (`border-radius` literal); **sombra** (todo `box-shadow` com comprimento literal que não seja um token inteiro, `var(--sombra-*)`, `var(--filete…)` ou `var(--anel-selecao)`, inclusive as declarações em várias linhas); **camada** (`z-index` numérico); **duração** (`ms`/`s` literal em `transition`/`animation`); **cor** (hex). Exceções fechadas (B.3, B.4, B.7): bordas e fios de 1–2 px, tamanhos de ícone, a forma orgânica de `css/style.css:8868`, `--dur-atmosfera` e o `font-size` da raiz por `:root[data-fonte]` (valores p, m, g e gg) (`:11075-11078`, preferência Tamanho do texto). Greps de conferência e contagens de hoje: §3.1; (c) contraste AA de todo par texto/fundo nos 3 temas (`OP.ui.auditarContraste` e axe); (d) overflow da página Agente continua 0 em 320×568, 360×740, 390×844 e 430×932 (era 180, 140, 111 e 70 px; corrigido no commit `0520742`); (e) diff visual: retângulos das seções principais iguais à baseline com tolerância de 4 px em posição e 8 px em tamanho por captura, salvo o efeito previsto de (a) e (d), listado no relatório. |
| **02** | Navegação, ordem e nomes (A.1–A.10) | `index.html` (Ações da ficha, Cena, ordem de Combate e Agente, botão Regras opcionais, texto da Ajuda), `js/ui-paginas.js` (Ir para sobre `#dialogo-paginas`), `js/ui-app.js`, `js/ui-aparencia.js`, `js/ui-dossie.js`, `css/style.css` | P-01 (fileira sai de Agente), P-03, P-07, P-08, P-18, P-23 | sonnet, médio (alto no PROMPT) | (a) funções da 02 na tabela acima dentro da meta onde a tabela diz (Jogo 9 e 10 só em 1440×900; o resto em 1440×900 e 390×844); as demais sem piora (`roteiro-a10.mjs`); (b) as 21 raras achadas no Ir para pelo nome e por um sinônimo de A.6; (c) roteiro de teclado completo com foco visível em cada passo; (d) rotas `#/central`, `#/arquivo`, `#/ficha/<id>`, `#/compartilhada/<token>` e deep link de página inalterados; (e) texto da Ajuda de teclado = A.8; (f) pager e dock continuam funcionando. |
| **03** | Layout desktop (C.2, C.6.6) e a casca da faixa de avisos do desktop (B.9.11: lugar, altura, status em repouso) | `css/style.css`, `js/ui-paginas.js` (`LARGURA_COMPUTADOR` 1280 → 1024 via `matchMedia`), `index.html` (classes, faixa), `js/ui-app.js` (só o lugar dos avisos no desktop e o status em repouso) | P-02 (desktop), P-06 (1024–1279), P-14, P-15 (desktop), P-20, P-29, P-32 | sonnet, médio | (a) 1024, 1280, 1440, 1600, 1920 e 2560 sem overflow e com 0 sobreposição de texto; (b) 2 colunas em 1024–1279, 3 em 1280–1599, 4 em ≥1600; (c) conteúdo livre ≥ 55% na coluna mais apertada pelo método de C.4, em 1024×768 (com e sem `pointer: coarse`), 1280×800 e 1440×900; faixa de avisos do desktop criada nesta etapa, com 36 px (44 com `pointer: coarse`), status de salvamento em texto em repouso e avisos dentro dela (B.9.11 aceite (1) e (2) em 1024×768 e 1440×900); (d) largura máxima respeitada em 2560; (e) nada depende de hover (lista de `:hover` revista); (f) Arquivo: status à esquerda durante o aviso no desktop (DIVIDAS.md, G1A t2 menor 3). |
| **04a** | Celular: casca (C.3, C.4, B.9.6) | `index.html` (navegação inferior, faixa de vitais, faixa de abas), `css/style.css`, `js/ui-dossie.js` (−/+ nos vitais), `js/ui-paginas.js` (pager e dock saem) | P-02 (celular), P-04 (a arquitetura previa 02 e 04a; o pager só sai aqui, DECISOES.md), P-05, P-15, P-25, P-27 | sonnet, médio (alto no PROMPT) | (a) 320×568, 360×740, 390×844, 430×932 e 844×390 sem overflow; (b) cabeçalho preso ≤ 25% da altura **visível** e ≤ 2 camadas, também em 390×664, 375×548, 320×460 e 844×340; conteúdo livre ≥ 55% (C.4); forma compacta só abaixo dos cortes de B.8 (592 retrato, 368 paisagem) ou com largura < 360; (c) navegação inferior com 5 destinos rotulados (≥ 12 px), alvo ≥ 44×44 e ≥ 8 px entre itens; −/+ dos vitais de 44 px com 8 px entre eles; abas de 44 px; aba ativa sempre dentro da faixa de abas; (d) PV/PE/SAN visíveis em todas as páginas da ficha e ajustáveis por −/+ sem sair da página (ou pela gaveta na forma compacta); (e) `scroll-padding-bottom` igual à base e nenhum controle focado sob a base (2.4.11); (f) `env(safe-area-inset-*)` e `dvh` nas camadas fixas; (g) pager e dock fora, com as funções deles nas abas e no Ir para (roteiro A.10 sem piora). |
| **04b** | Celular: conteúdo, gavetas e avisos (C.3, C.5, C.6.3–C.6.5, B.9.7, B.9.11 no celular, no tablet e em paisagem; avisos com ação e fila de Desfazer em todas as faixas, B.9.12) | `css/style.css`, `index.html`, `js/ui.js` (diálogos), `js/ui-seletor.js` (`719px` → cortes de B.8), `js/ui-app.js` (faixa de avisos), `js/rolagens.js` (só apresentação) | P-01 (diálogos), P-03, P-06, P-09, P-10, P-17, P-20 (paisagem), P-21 | sonnet, médio (alto no PROMPT) | (a) cada diálogo da tabela B.9.7 na apresentação da tabela (gaveta ou tela cheia em ≤ 767 de largura ou ≤ 500 de altura; janela no tablet) em 390×844, 768×1024, 844×390 e 320×568, conferido por `dialogoRect`; Fechar visível; foco preso; (b) B.9.11 aceite (1)–(4) em 320×568, 390×844, 844×390, 1024×768 e 1440×900; faixa numa linha só em 320×568 com a ordem de corte da DIVIDAS.md; o Desfazer de cada remoção disponível até o fim do prazo mesmo com outro aviso na frente (DECISOES.md); histórico a 1 toque; (c) Perícias e Escolher com busca, sem rolagem aninhada; (d) teclado simulado num campo da página e num diálogo: base fora, campo focado e confirmar visíveis em 320×568 e 390×844; (e) tablet 768×1024 e paisagem 844×390 com o layout de C.5; (f) uma mão: em 390×844 e 390×664, controles de jogo da página e ações principais de gavetas e telas cheias na metade inferior da altura visível (exceções listadas no brief a partir de C.6); (g) roteiro A.10 em 390×844: as 66 alcançáveis e nenhuma exclusiva de ≥ 1024. Depois: **pausa opcional** para teste no celular real (`python3 -m http.server 8765 --bind 0.0.0.0`), sem bloquear; o teclado real (`data-teclado`) é conferido aí. |
| **05** | Componentes e elementos visuais (B.9, B.10) | `css/style.css`, `js/ui.js`, `js/ui-itens.js`, `js/ui-defesa.js`, `js/ui-livro.js`, `js/ui-seletor.js`, `index.html` (X como símbolo único) | P-07, P-09, P-10, P-16, P-19, P-21, P-24, P-28, P-31 | sonnet, médio | (a) cada padrão de B.9 com todos os estados (padrão, hover, foco, pressionado, desabilitado, carregando, erro) em `amostra-componentes.mjs`; (b) duplicatas de B.10 resolvidas, 1 implementação por padrão (grep: 1 helper de abrir diálogo, 1 de fechar por clique no fundo, 1 símbolo do X); (c) todo botão de ícone com nome acessível; (d) alvos < 24 px = 0; < 44 px só com mouse no desktop, como a spec permite. |
| **06** | Animações e microinterações (B.7, B.9.13) | `css/style.css`, `js/rolagens.js` e `js/ui-app.js` (só classes de estado) | P-26 | sonnet, médio | (a) só `transform`/`opacity` nas transições novas (grep), 120–280 ms; (b) `prefers-reduced-motion: reduce` sem movimento (fade ou nada); (c) CLS ≤ baseline por tipo de tela (principal 0,042; modal 0,063; estado 0,021); LCP sem piora > 10%; (d) INP ≤ baseline + 10% e ≤ 200 ms (`inp.mjs`); (e) nenhuma informação só por movimento. |
| **07** | Acessibilidade e usabilidade (WCAG 2.2 AA) | `index.html`, `js/ui*.js` (ARIA, rótulos), `css/style.css` | P-11 (semântica), P-12, P-24 | sonnet, médio (alto no PROMPT) | (a) axe: 0 violações sérias/críticas em todas as telas do conjunto (hoje `label-content-name-mismatch` em 218 capturas); (b) H1 único por tela e níveis sem pular (`OP.ui.auditarTitulos`); (c) reflow a 320 CSS px e zoom 200%/400% sem perda; (d) tarefas-teste (criar ficha, rolar perícia, ajustar PV, descansar, exportar backup, achar Regras opcionais) dentro da meta em 390×844 e 1440×900; (e) A.10 completa: 66/66 dentro da meta nos dois; (f) `lang`, `alt` e ordem de foco conferidos. |
| **08** | Testes e correções finais | qualquer arquivo tocado antes (só correções) | dívidas abertas | sonnet, médio | (a) matriz completa sem regressão contra a baseline regenerada em nenhum número de `checks.json`; (b) ida e volta das fixtures e do `op-backup` idênticas; chaves de `op_prefs` iguais; (c) Chromium; Firefox e WebKit como dívida de ambiente; (d) PDF igual à baseline; (e) Lighthouse (acessibilidade e boas práticas sem piora) ou dívida de ambiente; (f) teclado real iOS/Android, se a pausa da 04b não aconteceu: dívida de ambiente; (g) fidelidade pelo **diretor-de-design** e revisão do diff completo pelo **revisor**; (h) `RELATORIO-FINAL.md`. |

### 3.1 Greps de conferência da etapa 01

Contados no arquivo inteiro, com os blocos de tokens (o `contar-literais.mjs` tira os blocos e dá a baseline exata, que a etapa leva a 0):

```
f=css/style.css
# espaçamento: 984
grep -cE '^\s*(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)[a-z-]*:\s*[^;]*[0-9.]+(px|rem|em)\b' $f
# tamanho de fonte: 212 em font-size e 182 no atalho font:
grep -cE 'font-size:\s*[0-9.]+(rem|px|em)\b' $f
grep -cE '^\s*font:\s*[^;]*[0-9.]+(rem|px|em)\b' $f
# raio: 65
grep -cE 'border-radius:\s*[0-9]' $f
# sombra: 82 numa linha + 4 em várias linhas (:1000, :1010, :2533, :3426)
grep -E 'box-shadow:' $f | grep -E '[0-9.]+(px|rem|em)' | grep -cvE 'box-shadow:\s*var\(--(sombra|filete|anel)[a-z-]*\)\s*;?$'
grep -cE 'box-shadow:\s*$' $f
# camada: 30
grep -cE 'z-index:\s*-?[0-9]+' $f
# duração: 47
grep -E '(transition|animation)[a-z-]*:' $f | grep -cE '[0-9.]+m?s\b'
```

## 4. Quem faz o quê

| Papel | Modelo | Quando |
|---|---|---|
| Orquestrador | sessão principal | brief `briefs/etapa-XX.md` (com o esforço pedido), git (commit `etapa XX tentativa N`, tag `redesign-etapa-XX`), STATUS, DIVIDAS |
| implementador | sonnet | uma etapa por vez, nova instância a cada tentativa |
| levantador | sonnet para criar ferramenta (§2); haiku para rodar | antes e depois de cada etapa |
| revisor | opus | nova instância a cada revisão; só brief, spec, diff e evidências |
| diretor-de-design | opus | dúvidas de design durante as etapas; fidelidade na 08 |

## 5. Ordem e dependências

Ferramentas e baselines da 01 (§2) → 01 → ferramentas da 02 → 02 → ferramentas da 03 → 03 → ferramentas da 04a → 04a → ferramentas da 04b → 04b → (pausa opcional) → ferramentas da 05 → 05 → baseline de INP da 06 → 06 → 07 → Lighthouse da 08 → 08. Nada em paralelo que escreva código do site. A 02 vem antes dos layouts porque cria os destinos (Ações da ficha, Cena, Ir para) que 03 e 04 posicionam; o pager e o dock só saem na 04a, quando as abas presas chegam. A 05 vem depois dos layouts porque unifica componentes já no lugar certo.

## 6. Riscos

| Risco | Etapa | Mitigação |
|---|---|---|
| Testes de DOM quebram com mudança de estrutura (`tests-etapa10.js`) | 02–05 | ids e `data-*` ficam; `OP.runTests()` antes de entregar; teste ajustado só quando a spec muda o comportamento, com justificativa no brief |
| `LARGURA_COMPUTADOR` 1280 → 1024 muda abas e gesto | 03 | uma constante, `matchMedia`; capturas em 1024 e 1279 |
| Ir para executa ações destrutivas | 02 | só handlers existentes; Excluir sempre com a confirmação atual |
| Gavetas e foco preso no celular | 04b | padrão APG de `referencias-ui.md`; teste de Tab/Esc no Playwright |
| Impressão muda de ordem | 02, 04 | camadas novas com `display: none` no papel; PDF comparado à baseline |
| Volume do `style.css` (~16 mil linhas) | 01, 05 | tokens no topo, trocas mecânicas medidas por `contar-literais.mjs`, diff revisado por blocos |
| Emulação sem barras do navegador nem teclado real | 04a, 04b | viewports de altura visível e `visualViewport` simulado; teclado real na pausa da 04b ou dívida |
| Sem Worker local: Conta, Compartilhar e livro não testáveis em tela | todas | conferidos pelo código; "não verificado em tela" no relatório final |
| Só Chromium | 08 | dívida de ambiente em `DIVIDAS.md` |

## 7. Pendências para o gate humano

1. **Branch e push.** O PROMPT pede a branch `redesign/ui-ux`, sem push. Esta sessão só pode enviar para `claude/admiring-dijkstra-8k41r1`, e o contêiner é apagado quando a sessão termina: sem push, o trabalho da Fase 2 se perde.
2. **Esforço do implementador.** O PROMPT pede alto nas etapas 02, 04a, 04b e 07; o `CLAUDE.md` manda não passar `effort` a estes agentes (vale o médio do frontmatter).
3. **P-01 hoje.** O estouro da página Agente no celular afeta os jogadores agora; a etapa 01 já o resolve (rede de segurança), mas dá para antecipar como correção de bug isolada.
