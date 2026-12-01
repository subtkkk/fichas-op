# Relatório · etapa 05 (acabamento essencial), tentativa única
Medido em 2026-12-01, Chromium, servidor local, conjunto essencial (360×740, 390×844, 768×1024, 1280×800, 1440×900), 233 capturas por rodada.
Antes = `antes/` (a24c759 + regra axe experimental ligada); depois = `depois/` (commit final).

| item | antes | depois |
|---|---|---|
| axe sério/crítico (nós; `label-content-name-mismatch`) | 892 em 119 capturas | **0** em todas |
| H1 por tela e saltos de nível (85 telas principais) | 1 H1 global, `auditarTitulos` vazio | **1 H1 por tela, 0 saltos** |
| alvos < 24 px (capturas afetadas) | 116 (medidor antigo) | **0** (medidor igual a `auditarAlvosToque`) |
| `OP.runTests()` (390, 768, 844×390, 1280) | 654/654 | 654/654 (inclui o teste novo de Desfazer) |
| `contar-literais` (fora dos tokens, todas as categorias) | 0 | **0** |
| `ida-e-volta.mjs` contra a baseline | 0 | **0** |
| `roteiro-a10` | 122/132, ok 113, pior 8, não alcançadas 10 | igual (122/132, ok 113, pior 8, 10) |
| `impressao.mjs` | 3 aceitas | 3 (secao-cena; H1 da ficha = nome; Cálculo da defesa) |

Medidas dirigidas (scripts de apoio, mesma sessão):
- Dica: Esc esconde sem mover o foco (foco e hover), volta ao sair e entrar; persiste com o ponteiro sobre a dica; não cobre o selo dos atributos (1024 a 1920); toca 10 px do selo COND. em 1280 (dívida).
- Movimento reduzido (reduce e `data-movimento="nao"`, 390 e 1280): animações ativas só `reducao-fade` de 120 ms (opacidade), `tracar` (traço do selo) e `rolou-agora` (cor) de 1 ms; nenhuma com `transform` ou deslocamento; 0 transições de deslocamento; atmosfera (Morte, Conhecimento, Energia, Sangue, Medo) com canvas parado e 0 animações infinitas; `view-transition` com `animation: none`.
- Desfazer: duas remoções seguidas (390 e 1280, clique real): "Desfazer (2)" restaura o item do próprio aviso (Colete) e o seguinte restaura o Fuzil, na ordem original. Teste novo em `js/tests-etapa10.js`.
- Fechar no fundo: Descansar e Regras (celular, tablet, desktop) e as outras janelas do helper fecham com toque no fundo; arrastar de dentro para fora não fecha; Conta não fecha.
- Status de salvamento em 1 linha em 320, 360, 390 e 768. Fechar das gavetas Ações e Rolagens com a borda direita em 370 px (padding do corpo, antes 378).
- Tecla 9 no celular abre a gaveta Rolagens; Esc fecha; Ajuda de teclado com 9 e Esc completos.

Comparação `antes` → `depois` (comparar.mjs): além de axe e alvos, só mudam o diálogo da Ajuda (texto novo, +47 a +93 px de altura) e o de Fontes (+23 px, rótulos de 24 px); CLS oscila 0 ↔ 0,077 entre rodadas iguais (ruído).

Pendências (em DIVIDAS.md): selo COND. a 1280; alvos < 44 no desktop; B.10 inteiro, página de amostra e INP (fora do escopo); `web-design-guidelines` indisponível; 15 capturas de modais do celular sem gatilho.
