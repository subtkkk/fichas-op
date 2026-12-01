# Brief · Etapa 04 · Celular (casca + gavetas + avisos), plano encurtado

**Implementador:** sonnet, esforço do frontmatter. **Tentativa:** única. Sem verificação separada: você se testa com as ferramentas que existem; depois vem um revisor único (`DECISOES.md`, 2026-12-01).
**Branch:** `claude/admiring-dijkstra-8k41r1`. Commit ao final: `etapa 04`. Sem push e sem deploy.

## OBJETIVO
O celular (≤ 767) e o tablet (768–1023) da arquitetura, no essencial. O desktop (≥ 1024) não muda.

## PARTE 1 · Casca
Tudo o que está em **`docs/redesign/briefs/etapa-04a.md`**, itens 1 a 7 do escopo (navegação inferior com rótulo; trilho lateral em paisagem baixa; cabeçalho preso de no máximo 2 camadas com vitais −/+ e faixa de abas; fim do pager e do dock, com o E11 reescrito; linha de identidade com Verificações e Ações da ficha; `scroll-padding` e `safe-area`; status de salvamento com texto). Mais a dívida da etapa 03 (8): ação do aviso com 44 px no toque.

## PARTE 2 · O essencial da 04b
1. **Diálogos como gaveta ou tela cheia** (B.9.7): em ≤ 767 de largura ou ≤ 500 de altura, cada diálogo na apresentação da tabela B.9.7 (gaveta inferior até 90% da altura com `--raio-4` só nos cantos de cima; tela cheia para os editores e para Aparência, Sobre, Conta, Compartilhar, Ajuda de teclado, Regras opcionais); Fechar sempre visível; foco preso (nativo do `showModal`), Esc fecha e devolve o foco; no tablet, janela centrada. Ações da ficha vira gaveta (corrige `aria-haspopup="dialog"` abaixo de 1024 e o desalinhamento das folhas, dívidas da 02).
2. **Faixa de avisos do celular** (B.9.11): 44 px fixa logo acima da navegação inferior (no pé do conteúdo em paisagem), parte da base; em repouso mostra o status e, na ficha, o Último resultado com [Histórico], que abre Rolagens; um aviso por vez dentro dela; o Desfazer de cada remoção continua disponível até o fim do prazo mesmo com outro aviso na frente (DECISOES.md); **nenhum aviso sobre o conteúdo**; `scroll-padding-bottom` = faixa + navegação + área segura.
3. **Rolagens como gaveta** em ≤ 1023 (A.5), aberta pela navegação, pelo [Histórico] e pela tecla 9; mesmo nó `#pagina-rolagens`, sem duplicar o DOM.
4. **Teclado virtual básico** (C.3): com `visualViewport.height` bem menor que `innerHeight`, a navegação inferior e a faixa de avisos saem e o cabeçalho solta a camada 1; gavetas e telas cheias limitadas a `--vv-altura`. Campos com o `inputmode` de B.9.8 quando o campo já existe.
5. **Fora do escopo** (vira dívida, não faça): busca e agrupamento novos em listas longas, reorganização de conteúdo das páginas em duas colunas no tablet, paisagem além da casca.

## ENTRADAS
`docs/redesign/02-arquitetura.md` A.3, A.5, A.9, A.10, B.8, B.9.6, B.9.7, B.9.8, B.9.10, B.9.11, C.3, C.4, C.5, C.6.3–C.6.5, C.6.7; `03-plano.md` §1; `DIVIDAS.md`; `docs/redesign/tools/LEIA-ME.md`; `referencias-ui.md` (APG Dialog).

## ARQUIVOS PERMITIDOS
`index.html`, `css/style.css`, `css/print.css`, `js/ui-paginas.js`, `js/ui-dossie.js`, `js/ui-app.js`, `js/ui.js` (só o helper de abrir/fechar diálogo e classes de apresentação), `js/ui-seletor.js` (só o corte de 719 px para os de B.8), `js/rolagens.js` (só a apresentação do resultado na faixa), `js/tests-etapa10.js` (só o que o fim do dock e das setas exige; total não cai), `DESIGN.md`. `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js` sem diff.

## CRITÉRIOS DE ACEITE (essencial)
- `OP.runTests()` sem falhas em 390×844, 844×390 e 1280×800 (total ≥ 653);
- 320×568, 360×740, 390×844, 430×932, 844×390 e 768×1024 sem overflow;
- cabeçalho preso ≤ 25% da altura visível e ≤ 2 camadas, também em 390×664 e 375×548;
- navegação inferior com 5 destinos rotulados, alvos ≥ 44×44; −/+ dos vitais de 44 px; abas de 44 px com a ativa na vista;
- PV, PE e SAN visíveis em todas as páginas da ficha;
- diálogos da tabela B.9.7 abrem na apresentação certa em 390×844 (gaveta ou tela cheia) e 768×1024 (janela), com Fechar visível;
- nenhum controle sob um aviso visível (meça com `elementFromPoint` no topo, meio e fim da página com um aviso aberto);
- pager e dock fora; `roteiro-a10.mjs` sem função pior que a etapa 03 e sem nenhuma inalcançável que antes era alcançável;
- `ida-e-volta.mjs` 0 diferenças; `impressao.mjs --comparar` só com as diferenças já aceitas; `contar-literais.mjs` 0;
- desktop (1280×800, 1440×900) sem mudança contra a etapa 03.
Grave as medições em `docs/redesign/evidencias/etapa-04/` (relatorio.md ≤ 40 linhas + mudancas.md).

## PROIBIDO
Mudar o desktop; função ou handler novo para ação que já existe; dados salvos, `op_prefs`, `.json`; vidro nas camadas presas do celular; cor nova; texto do livro; dependência; push; deploy. Faltou decisão de design? A opção mais conservadora, uma linha em `DECISOES.md`, e siga.

## RETORNO
≤ 200 palavras: arquivos, medições principais, o que ficou de fora (vai para `DIVIDAS.md`).
