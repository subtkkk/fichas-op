# Relatório final do redesign (Dossiê OP)

Evolução do Dossiê atual, sem mudar funções, dados salvos nem o formato do `.json`. Branch `claude/admiring-dijkstra-8k41r1`, base `0520742`. Evidências: `docs/redesign/evidencias/etapa-08/` (matriz fase0, 306 capturas, Chromium).

## O que mudou por etapa
- **01** Sistema de design: tokens (espaço, fonte, raio, sombra, camada, duração, cor), literais fora dos tokens = 0.
- **02** Navegação: barra única, Ir para (Ctrl K), Ações da ficha, ajuda de teclado.
- **03** Desktop: ficha em 2/3/4 colunas sem rolagem contínua, faixa do agente, faixa de avisos, Arquivo e Central redesenhados.
- **04** Celular: cabeçalho ≤ 24,7%, faixa de abas, navegação inferior, gavetas, faixa de avisos com Desfazer em fila.
- **05** Acabamento: axe sério 0, um H1 por tela, alvos < 24 px = 0, movimento reduzido, dica com Esc.
- **08** Dívidas maiores: faixa do agente e testes da coluna A sem reticências, conteúdo livre com toque a 1024 = 61,3%, falha de gravação e outra aba também na faixa de avisos, marca do Desfazer expira, nome dos vitais "PV 31/72", busca do Ir para só no começo da palavra.

## Antes e depois (baseline `evidencias/baseline/` → `evidencias/etapa-08/`, mesmo nome de arquivo)
`central-fichas__390x844__escuro.png`, `ficha-combatente-combate__390x844__escuro.png` (celular); `central-fichas__1440x900__escuro.png`, `ficha-combatente-combate__1440x900__escuro.png` (desktop).

## Números (baseline → 08, capturas)
OP.runTests 652 → 654/654 · overflow horizontal 2 → 0 · axe grave/crítico 218 → 0 · alvos < 24 px 213 → 0 · textos < 12 px 263 → 0 · ida e volta de dados idêntica (0 diferenças) · impressão: 3 diferenças aceitas (H1 da ficha e título de Cena) · literais fora de token 0 · Lighthouse (Central, mobile simulado, `lighthouse-central*.json`): desempenho 0,53 → 0,61, acessibilidade 1 → 1, boas práticas 0,96 → 0,96, LCP 12,2 s → 6,8 s. Alvos < 44 px: 252 → 129 capturas (o computador fica fora da meta, A.4). Sobreposição de texto aparece nas capturas de celular de página inteira por causa dos fixos (artefato da captura) e no menu Ações aberto.

## Matriz de descoberta (A.10, 66 funções, desktop e celular)
61 de 66 alcançadas, todas dentro da meta (0 fora da meta); 5 não alcançáveis sem Worker (Conta, Admin, ficha compartilhada, Escolher do livro, Efeitos automáticos). 8 células "pior que hoje" (Rara 6–8 no desktop e no celular, Rara 13–14 no celular com 2 toques), todas dentro da meta de 3.

## Dívidas abertas (resumo; lista em `DIVIDAS.md`)
Nenhuma maior. Menores: Arquivo a 1024 em 2 linhas, "Abrir" do cartão como `::before`, alvos < 44 px no computador, busca e agrupamento nas listas longas, tablet em duas colunas, editores sem rodapé preso, teclado virtual real, quebra no meio da palavra a 320, status longe da ficha a 2560, 15 capturas de modal sem gatilho, duplicatas de B.10 e página de amostra. Ambiente: só Chromium (Firefox e WebKit por rodar), sem Worker local (conferir com `wrangler dev` antes de publicar), `web-design-guidelines` indisponível.

## Para decisão humana
Dica do lápis de Perícias encurtada para "Editar"; aviso de falha na faixa com `role="status"` (o `alert` fica na faixa do topo); Aparência e Sobre a 2 toques no celular (só no Ir para); tablet sem duas colunas; Lighthouse de desempenho 0,61 é simulado (3G lento) e não foi otimizado.

## Como reverter
Tags locais (não enviadas; os hashes estão no GitHub): `redesign-etapa-01` (7caef70), `-02` (c5f4e60), `-03` (495f4b2), `-04` (a24c759), `-05` (5266148), `-08` (c8e75a6) e a correção da revisão final (d9bd8a4: Defesa/Esquiva/Bloqueio visíveis no Resumo de 720 a 1023 px). Site antes do redesign em `0520742`. Reverter = `git checkout <tag> -- .` ou `git revert` dos commits da etapa. Nada foi publicado.

## Deploy (só quando o humano decidir; não feito)
Revisar o diff, mesclar a branch na principal por PR, conferir em `wrangler dev` (Conta, Compartilhar, livro) e só então o deploy habitual do Worker e dos arquivos estáticos (`README.md`, seção do Worker; `worker/LEIA-ME.md`).

## O que o PR leva além do redesign
O PR #29 traz também dois commits que não são do redesign e ainda não estão na `main`: `fde13f8` (itens equipados com bônus, RD automática, efeito `bloqueio`, correção do `livro.js`; é o único que mexe em `js/state.js`, com o campo opcional `inventario.itens[].bonus`, sem mudar `VERSAO_MODELO`) e `0520742` (fileira de ações da página Agente quebrando linha no celular). O redesign em si (de `0520742` a `d9bd8a4`) não toca `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` nem `data/`.
