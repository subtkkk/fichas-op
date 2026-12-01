# Comparação: etapa-08 contra baseline
Capturas comuns 294 | só na baseline 5 | só na etapa 12 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 3955
Testes: baseline 652/0 falhas | etapa 654/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 1022 | 245 |
| secao tamanho > 8px | 773 | 184 |
| secao nova | 417 | 117 |
| fixos.rodapePct | 294 | 294 |
| textosPequenos.elementos | 258 | 258 |
| secao removida | 239 | 91 |
| axe.graves | 213 | 213 |
| alvos.menor24 | 208 | 208 |
| alvos.menor44 | 199 | 199 |
| fixos.topoPct | 178 | 178 |
| camposPequenos.elementos | 89 | 89 |
| cls | 43 | 43 |
| lcpMs mediana | 10 | 10 |
| aberto/erro | 8 | 8 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@320x568/escuro: textosPequenos.elementos 9 -> 0
- central-vazia@320x568/escuro: fixos.topoPct 10 -> 0
- central-vazia@320x568/escuro: fixos.rodapePct 0 -> 9.9
- central-fichas@320x568/escuro: textosPequenos.elementos 23 -> 0
- central-fichas@320x568/escuro: fixos.topoPct 10 -> 0
- central-fichas@320x568/escuro: fixos.rodapePct 0 -> 9.9
- arquivo@320x568/escuro: alvos.menor44 1 -> 0
- arquivo@320x568/escuro: alvos.menor24 1 -> 0
- arquivo@320x568/escuro: textosPequenos.elementos 33 -> 0
- arquivo@320x568/escuro: fixos.topoPct 10 -> 0
- arquivo@320x568/escuro: fixos.rodapePct 0 -> 9.9
- ficha-combatente-resumo@320x568/escuro: alvos.menor44 4 -> 0
- ficha-combatente-resumo@320x568/escuro: alvos.menor24 4 -> 0
- ficha-combatente-resumo@320x568/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-resumo@320x568/escuro: fixos.rodapePct 11.4 -> 9.9
- ficha-combatente-resumo@320x568/escuro: axe.graves label-content-name-mismatch (5 nós) -> - (0 nós)
- ficha-combatente-resumo@320x568/escuro: cls 0 -> 0.1
- ficha-combatente-resumo@320x568/escuro: secao posição > 4px: #secao-atributos 16,223 -> 16,156
- ficha-combatente-resumo@320x568/escuro: secao posição > 4px: #secao-testes 16,416 -> 16,348
- ficha-combatente-pericias@320x568/escuro: alvos.menor44 1 -> 0
- ficha-combatente-pericias@320x568/escuro: alvos.menor24 1 -> 0
- ficha-combatente-pericias@320x568/escuro: textosPequenos.elementos 3 -> 0
- ficha-combatente-pericias@320x568/escuro: fixos.rodapePct 11.4 -> 9.9
- ficha-combatente-pericias@320x568/escuro: axe.graves label-content-name-mismatch (33 nós) -> - (0 nós)
- ficha-combatente-pericias@320x568/escuro: secao posição > 4px: #secao-pericias 16,223 -> 16,156
- ficha-combatente-pericias@320x568/escuro: secao removida .zona[Perícias] -> -
- ficha-combatente-pericias@320x568/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-combate@320x568/escuro: alvos.menor44 6 -> 0
- ficha-combatente-combate@320x568/escuro: alvos.menor24 6 -> 0
- ficha-combatente-combate@320x568/escuro: textosPequenos.elementos 2 -> 0
- ficha-combatente-combate@320x568/escuro: fixos.rodapePct 11.4 -> 9.9
- ficha-combatente-combate@320x568/escuro: axe.graves label-content-name-mismatch (5 nós) -> - (0 nós)
- ficha-combatente-combate@320x568/escuro: cls 0 -> 0.1
- ficha-combatente-combate@320x568/escuro: secao posição > 4px: #secao-ataques 16,223 -> 16,330
- ficha-combatente-combate@320x568/escuro: secao posição > 4px: #secao-condicoes 16,983 -> 16,1088
Só na baseline: ficha-combatente-resumo@1024x768/escuro, ficha-combatente-pericias@1024x768/escuro, ficha-ocultista-resumo@1024x768/escuro ...
Só na etapa: modal-menu-acoes-ficha@390x844/escuro, modal-ir-para@390x844/escuro, modal-ir-para-busca-pdf@390x844/escuro ...
