# Comparação: evidencias contra baseline
Capturas comuns 18 | só na baseline 281 | só na etapa 24 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 103
Testes: baseline 652/0 falhas | etapa 678/0 falhas

| campo | diferenças | telas |
|---|---|---|
| textosPequenos.elementos | 18 | 18 |
| fixos.topoPct | 18 | 18 |
| fixos.rodapePct | 18 | 18 |
| alvos.menor44 | 14 | 14 |
| axe.graves | 12 | 12 |
| alvos.menor24 | 9 | 9 |
| camposPequenos.elementos | 5 | 5 |
| lcpMs mediana | 5 | 5 |
| cls | 2 | 2 |
| total | 1 | 1 |
| aprovados | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-fichas@320x568/escuro: textosPequenos.elementos 23 -> 0
- central-fichas@320x568/escuro: fixos.topoPct 10 -> 0
- central-fichas@320x568/escuro: fixos.rodapePct 0 -> 9.9
- arquivo@320x568/escuro: alvos.menor44 1 -> 0
- arquivo@320x568/escuro: alvos.menor24 1 -> 0
- arquivo@320x568/escuro: textosPequenos.elementos 33 -> 0
- arquivo@320x568/escuro: fixos.topoPct 10 -> 0
- arquivo@320x568/escuro: fixos.rodapePct 0 -> 9.9
- central-fichas@390x844/escuro: textosPequenos.elementos 23 -> 0
- central-fichas@390x844/escuro: fixos.topoPct 6.8 -> 0
- central-fichas@390x844/escuro: fixos.rodapePct 0 -> 6.6
- arquivo@390x844/escuro: alvos.menor44 1 -> 0
- arquivo@390x844/escuro: alvos.menor24 1 -> 0
- arquivo@390x844/escuro: textosPequenos.elementos 33 -> 0
- arquivo@390x844/escuro: fixos.topoPct 6.8 -> 0
- arquivo@390x844/escuro: fixos.rodapePct 0 -> 6.6
- central-fichas@768x1024/escuro: textosPequenos.elementos 28 -> 0
- central-fichas@768x1024/escuro: fixos.topoPct 6 -> 0
- central-fichas@768x1024/escuro: fixos.rodapePct 0 -> 5.5
- central-fichas@768x1024/escuro: axe.graves label-content-name-mismatch (1 nós) -> - (0 nós)
- central-fichas@768x1024/escuro: cls 0.063 -> 0.015
- arquivo@768x1024/escuro: alvos.menor44 1 -> 0
- arquivo@768x1024/escuro: alvos.menor24 1 -> 0
- arquivo@768x1024/escuro: textosPequenos.elementos 35 -> 0
- arquivo@768x1024/escuro: fixos.topoPct 6 -> 0
- arquivo@768x1024/escuro: fixos.rodapePct 0 -> 5.5
- arquivo@768x1024/escuro: axe.graves label-content-name-mismatch (1 nós) -> - (0 nós)
- arquivo@768x1024/escuro: cls 0.024 -> 0
- central-fichas@1024x768/escuro: alvos.menor44 9 -> 8
- central-fichas@1024x768/escuro: alvos.menor24 1 -> 0
- central-fichas@1024x768/escuro: textosPequenos.elementos 28 -> 0
- central-fichas@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- central-fichas@1024x768/escuro: fixos.rodapePct 0 -> 4.7
- central-fichas@1024x768/escuro: axe.graves label-content-name-mismatch (1 nós) -> - (0 nós)
- arquivo@1024x768/escuro: alvos.menor44 32 -> 28
- arquivo@1024x768/escuro: textosPequenos.elementos 35 -> 0
- arquivo@1024x768/escuro: camposPequenos.elementos 1 -> 0
- arquivo@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
Só na baseline: central-vazia@320x568/escuro, ficha-combatente-resumo@320x568/escuro, ficha-combatente-pericias@320x568/escuro ...
Só na etapa: central-fichas@320x568/claro, arquivo@320x568/claro, central-fichas@320x568/contraste ...
