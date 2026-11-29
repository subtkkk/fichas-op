# 03 · Plano de implementação (Fase 1B)

Fonte: `02-arquitetura.md` (spec), `01-auditoria.md` (problemas e matriz), PROMPT.md §5, §9 e §10. Cada etapa segue o protocolo da §5 (brief → implementador → levantador → revisor; até 3 tentativas; freio de segurança). A coluna "P" diz quais problemas da auditoria a etapa fecha (tabela §4 da arquitetura).

## 1. Regras que valem para todas as etapas

| Regra | Como se mede |
|---|---|
| Testes do site verdes | `OP.runTests()` em 1280×800 e 390×844: `falhas: 0`; o total nunca cai (hoje 652). Testes novos só somam. |
| Dados intactos | `VERSAO_MODELO` igual (14); `git diff` sem mudança em `js/state.js` (migração, moldes, sanitização), `js/fichas.js` e `js/storage.js`, salvo exceção escrita no brief. As 4 fixtures abrem, exportam e reimportam com JSON idêntico (script do levantador, a partir da etapa 02). |
| Nenhuma função some | Matriz A.10: toda função continua alcançável; o revisor confere as linhas tocadas pela etapa. |
| Sem dependência nova | `package.json` não aparece na raiz; nenhum `<script>`/`<link>` externo novo. |
| Identidade | Nenhum hex novo fora das paletas (`grep -nE '#[0-9a-fA-F]{3,8}\b' css/style.css` só dentro dos blocos de tema); sem `backdrop-filter` nas camadas presas do celular. |
| Overflow | 0 px em todos os viewports do conjunto, medido contra a largura **pedida** (`capturar.mjs` corrigido, DECISOES.md). |
| Console | Só o 404 de `/api/eu` (sem Worker). Nenhum `pageerror`. |
| Impressão | A partir da etapa 02, `page.pdf()` da ficha completa: mesmas seções e na mesma ordem da baseline (o levantador gera e o revisor compara as páginas). |
| Diff mínimo | Ids, classes funcionais e `data-*` lidos por `js/tests-etapa10.js` ficam; apresentação nova por classes modificadoras. |

Verificação padrão (levantador): `docs/redesign/tools/capturar.mjs` no **conjunto essencial** (360×740, 390×844, 768×1024, 1280×800, 1440×900), com as telas do brief, e comparação com `evidencias/fase0/checks.json`. Nas etapas 04a e 04b entram também as viewports de altura visível (390×664, 375×548, 320×460, 844×340) e 320×568. Matriz completa só na etapa 08. Antes da 04b, o levantador acrescenta ao `capturar.mjs` as checagens novas que os aceites pedem (controle sob aviso, sobreposição de texto, contagem de toques por roteiro), com modelo sonnet.

## 2. Etapas

| # | Etapa | Arquivos prováveis | Fecha (P) | Implementador | Aceite mensurável (além das regras do §1) |
|---|---|---|---|---|---|
| **01** | Sistema de design global (B.1–B.8, B.11) | `css/style.css` (tokens no topo; troca de literais por tokens), `DESIGN.md`, `.impeccable/design.json` | P-01 (rede de segurança: `flex-wrap` nos grupos de botões), P-11 (tamanhos), P-13, P-22 | sonnet, médio | (a) 0 texto visível < 12 px e 0 campo < 16 px nas telas do conjunto; (b) contagem de `px` literais de espaçamento em `style.css` cai pelo menos 70% (baseline 907, mapa §5), com o resto listado; (c) contraste AA de todo par texto/fundo dos 3 temas pela auditoria do site (`OP.ui.auditarContraste`) e por axe; (d) overflow da página Agente em 320–430 = 0 (hoje 70–180 px); (e) diff visual pequeno: capturas do conjunto revistas pelo revisor, sem mudança de layout. |
| **02** | Navegação, ordem e nomes (A.1–A.10) | `index.html` (Ações da ficha, barra Cena, ordem de Combate e Agente, botão Regras opcionais, texto da ajuda), `js/ui-paginas.js` (Ir para sobre `#dialogo-paginas`, fim do pager), `js/ui-app.js`, `js/ui-aparencia.js`, `js/ui-dossie.js`, `css/style.css` | P-03, P-04, P-07, P-08, P-18, P-23 | sonnet, **alto** | (a) matriz A.10 cumprida em 1440×900 e 390×844: cada uma das 66 funções dentro da meta de toques (roteiro do levantador conta os toques); (b) as 21 raras aparecem no Ir para buscando o nome e um sinônimo; (c) navegação completa só por teclado (Tab, Enter, Esc, 1–9, `[`/`]`, `?`, Ctrl K), com foco visível em cada passo; (d) rotas `#/central`, `#/arquivo`, `#/ficha/<id>`, `#/compartilhada/<token>` e deep link para página inalterados; (e) texto da Ajuda de teclado = A.8. |
| **03** | Layout desktop (C.2, C.6.6) | `css/style.css`, `js/ui-paginas.js` (`LARGURA_COMPUTADOR` 1280 → 1024 via `matchMedia`), `index.html` (classes) | P-02 (desktop), P-06, P-14, P-15 (desktop), P-20, P-29, P-32 | sonnet, médio | (a) 1024, 1280, 1440, 1600, 1920, 2560 sem overflow e sem sobreposição (checagem nova do levantador: retângulos de texto que se cruzam = 0); (b) 2 colunas em 1024–1279, 3 em 1280–1599, 4 em ≥1600; (c) nada preso além da barra no desktop (≤ 8% da altura); (d) largura máxima respeitada em 2560; (e) hover nunca é o único meio (lista de `:hover` revista). |
| **04a** | Mobile: casca (C.3, C.4, B.9.6) | `index.html` (navegação inferior, cabeçalho de vitais), `css/style.css`, `js/ui-dossie.js` (−/+ nos vitais), `js/ui-paginas.js` | P-02 (celular), P-05, P-15, P-25, P-27 | sonnet, **alto** | (a) 320×568, 360×740, 390×844, 430×932 e 844×390 sem overflow; (b) cabeçalho preso ≤ 25% da altura **visível** e ≤ 2 camadas, medido também nas viewports com as barras do navegador (390×664, 375×548, 320×460, 844×340); conteúdo livre ≥ 55% (C.4); modo compacto só abaixo dos cortes de B.8 (592 retrato, 368 paisagem); (c) navegação inferior com 5 destinos, todos com rótulo ≥ 12 px e alvo ≥ 44×44 com ≥ 8 px entre eles; (d) PV/PE/SAN visíveis em todas as páginas da ficha e ajustáveis por −/+ sem sair da página; (e) `env(safe-area-inset-*)` e `dvh` presentes nas camadas fixas. |
| **04b** | Mobile: conteúdo e gavetas (C.3, C.5, C.6.3–C.6.5, B.9.7, B.9.11, B.9.12) | `css/style.css`, `index.html`, `js/ui.js` (diálogos), `js/ui-seletor.js` (`719px` → corte de B.8), `js/ui-app.js` (avisos), `js/rolagens.js` (só apresentação do resultado) | P-01 (definitivo), P-09, P-10, P-17, P-21, P-20 (paisagem) | sonnet, **alto** | (a) os diálogos da lista do PROMPT §8 C abrem como gaveta/tela cheia < 480 px, com Fechar visível e foco preso dentro (axe sem violação de diálogo); (b) **nenhum controle interativo sob um aviso visível** (checagem por retângulos em todas as telas do conjunto, com aviso e resultado de rolagem abertos), faixa de avisos de altura fixa no orçamento (B.9.11), numa linha só em 320×568 (DIVIDAS.md), com o Desfazer de cada remoção disponível até o fim do prazo mesmo com outro aviso na frente (DECISOES.md), e histórico a 1 toque; (c) Perícias e Escolher com busca, sem rolagem aninhada; (d) teclado virtual num campo da página e num diálogo (regra de C.3): navegação inferior e faixa de avisos saem, o campo focado e a ação de confirmar ficam visíveis em 320×568 e 390×844 (simulação por `visualViewport` no Playwright); (e) tablet 768×1024 e paisagem 844×390 com o layout de C.5. Depois: **pausa opcional** para teste no celular real (`python3 -m http.server --bind 0.0.0.0`), sem bloquear. |
| **05** | Componentes e elementos visuais (B.9, B.10) | `css/style.css`, `js/ui.js`, `js/ui-itens.js`, `js/ui-defesa.js`, `js/ui-livro.js`, `js/ui-seletor.js`, `index.html` (SVG do X como símbolo único) | P-07, P-09, P-10, P-16, P-19, P-21, P-24, P-28, P-31 | sonnet, médio | (a) cada padrão de B.9 com todos os estados (padrão, hover, foco, pressionado, desabilitado, carregando, erro) numa página de amostra gerada pelo levantador; (b) duplicatas de B.10 resolvidas: 1 implementação por padrão (grep confere: 1 função de abrir diálogo, 1 de fechar por clique no fundo, 1 símbolo do X); (c) todo botão de ícone com nome acessível; (d) alvos < 24 px = 0 e < 44 px só onde a spec permite (desktop com mouse). |
| **06** | Animações e microinterações (B.7, B.9.13) | `css/style.css`, `js/rolagens.js` e `js/ui-app.js` (só classes de estado) | P-26 | sonnet, médio | (a) só `transform`/`opacity` nas transições novas (grep), 120–280 ms; (b) `prefers-reduced-motion: reduce` sem movimento (fade ou nada) testado; (c) CLS ≤ baseline (máx 0,042) e LCP sem piora > 10%; (d) nenhuma informação só por movimento. |
| **07** | Acessibilidade e usabilidade (WCAG 2.2 AA) | `index.html`, `js/ui*.js` (ARIA, rótulos), `css/style.css` | P-11 (semântica), P-12, P-24 | sonnet, **alto** | (a) axe: 0 violações sérias/críticas em todas as telas do conjunto (hoje `label-content-name-mismatch` em 218 capturas); (b) H1 único por tela e níveis sem pular (`OP.ui.auditarTitulos`); (c) reflow a 320 CSS px e zoom 200%/400% sem perda; (d) tarefas-teste (criar ficha, rolar perícia, ajustar PV, descansar, exportar backup, achar Regras opcionais) dentro da meta de toques em 390×844 e 1440×900; (e) `lang`, `alt`, ordem de foco conferidos. |
| **08** | Testes e correções finais | qualquer arquivo tocado antes (só correções) | dívidas abertas | sonnet, médio | (a) matriz completa (299+ capturas) sem regressão contra a Fase 0 em nenhum número de `checks.json`; (b) compatibilidade de dados: fixture antiga abre, exporta, reimporta idêntica; backup `op-backup` ida e volta; (c) Chromium (Firefox/WebKit indisponíveis nesta sessão: registrado como dívida de ambiente); (d) impressão igual à baseline; (e) checagem final de fidelidade pelo **diretor-de-design** e revisão do diff completo pelo **revisor**; (f) `RELATORIO-FINAL.md`. |

## 3. Quem faz o quê em cada etapa

| Papel | Modelo | Quando |
|---|---|---|
| Orquestrador | sessão principal | brief `briefs/etapa-XX.md`, git (commit `etapa XX tentativa N`, tag `redesign-etapa-XX`), STATUS, DIVIDAS |
| implementador | sonnet (frontmatter) | uma etapa por vez, nova instância a cada tentativa |
| levantador | haiku | verificação com `capturar.mjs` (o script já existe; criar script novo vai para sonnet) |
| revisor | opus | nova instância a cada revisão; só brief, spec, diff e evidências |
| diretor-de-design | opus | dúvidas de design durante as etapas; fidelidade na 08 |

## 4. Ordem e dependências

01 → 02 → 03 → 04a → 04b → (pausa opcional) → 05 → 06 → 07 → 08. Nada em paralelo que escreva código. A 02 vem antes dos layouts porque cria os destinos (Ações da ficha, Cena, Ir para) que 03 e 04 posicionam. A 05 vem depois dos layouts porque unifica componentes já no lugar certo.

## 5. Riscos

| Risco | Etapa | Mitigação |
|---|---|---|
| Testes de DOM quebram com mudança de estrutura (79 consultas em `tests-etapa10.js`) | 02–05 | ids e `data-*` ficam; `OP.runTests()` antes de entregar; teste ajustado só quando a spec muda o comportamento, com justificativa no brief |
| `LARGURA_COMPUTADOR` 1280 → 1024 muda abas e gesto | 03 | uma constante, `matchMedia`; capturas em 1024 e 1279 |
| Ir para executa ações destrutivas | 02 | só handlers existentes; Excluir sempre com a confirmação atual |
| Gavetas e foco preso no celular | 04b | padrão APG de `referencias-ui.md`; teste de Tab/Esc no Playwright |
| Impressão muda de ordem | 02, 04 | camadas novas com `display: none` no papel; PDF comparado |
| Volume do `style.css` (~16 mil linhas) | 01, 05 | tokens no topo, trocas mecânicas por grep, diff revisado por blocos |
| Sem Worker local: Conta, Compartilhar e livro não testáveis em tela | todas | conferidos pelo código; marcados "não verificado em tela" no relatório final |
| Só Chromium | 08 | dívida de ambiente em `DIVIDAS.md` |

## 6. Pendências para o gate humano

1. **Branch e push.** O PROMPT pede a branch `redesign/ui-ux`, sem push. Esta sessão só pode enviar para `claude/admiring-dijkstra-8k41r1`, e o contêiner é apagado quando a sessão termina. Sem push, o trabalho da Fase 2 se perde com o contêiner.
2. **Esforço do implementador.** O PROMPT pede esforço alto nas etapas 02, 04a, 04b e 07; o `CLAUDE.md` manda não passar `effort` a estes agentes (vale o `medium` do frontmatter).
3. **P-01 hoje.** O estouro da página Agente no celular afeta os jogadores agora; a etapa 01 já o resolve, mas dá para antecipar como correção de bug isolada.
