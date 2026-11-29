# Comparação: t2-implementador contra baseline
Capturas comuns 162 | só na baseline 137 | só na etapa 51 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 443
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 162 | 61 |
| textosPequenos.elementos | 126 | 126 |
| secao tamanho > 8px | 101 | 52 |
| camposPequenos.elementos | 40 | 40 |
| cls | 4 | 4 |
| fixos.topoPct | 4 | 4 |
| fixos.rodapePct | 3 | 3 |
| lcpMs mediana | 3 | 3 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@360x740/escuro: textosPequenos.elementos 9 -> 0
- central-fichas@360x740/escuro: textosPequenos.elementos 23 -> 0
- arquivo@360x740/escuro: textosPequenos.elementos 33 -> 0
- ficha-combatente-resumo@360x740/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-pericias@360x740/escuro: textosPequenos.elementos 3 -> 0
- ficha-combatente-combate@360x740/escuro: textosPequenos.elementos 2 -> 0
- ficha-combatente-habilidades@360x740/escuro: textosPequenos.elementos 9 -> 0
- ficha-combatente-rituais@360x740/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-inventario@360x740/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-biografia@360x740/escuro: textosPequenos.elementos 4 -> 0
- ficha-combatente-biografia@360x740/escuro: camposPequenos.elementos 6 -> 0
- ficha-combatente-biografia@360x740/escuro: secao tamanho > 8px: #secao-biografia 328x1428 -> 328x1454
- ficha-combatente-biografia@360x740/escuro: secao tamanho > 8px: #pagina-biografia 328x1428 -> 328x1454
- ficha-combatente-agente@360x740/escuro: textosPequenos.elementos 21 -> 0
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #secao-identidade 16,937 -> 16,930
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #secao-recursos 16,2328 -> 16,2312
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #secao-recursos 328x943 -> 328x934
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #pagina-agente 16,634 -> 16,629
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x2695 -> 328x2675
- ficha-combatente-rolagens@360x740/escuro: textosPequenos.elementos 3 -> 0
- ficha-ocultista-resumo@360x740/escuro: textosPequenos.elementos 2 -> 0
- ficha-ocultista-rituais@360x740/escuro: textosPequenos.elementos 14 -> 0
- ficha-ocultista-rituais@360x740/escuro: secao tamanho > 8px: #secao-rituais 328x2408 -> 328x2419
- ficha-ocultista-rituais@360x740/escuro: secao tamanho > 8px: #pagina-rituais 328x2408 -> 328x2419
- ficha-especialista-resumo@360x740/escuro: textosPequenos.elementos 7 -> 0
- ficha-especialista-inventario@360x740/escuro: textosPequenos.elementos 6 -> 0
- ficha-nova-combate@360x740/escuro: textosPequenos.elementos 2 -> 0
- ficha-nova-combate@360x740/escuro: secao posição > 4px: #secao-condicoes 16,490 -> 16,484
- ficha-nova-combate@360x740/escuro: secao posição > 4px: #secao-defesa 16,944 -> 16,937
- ficha-nova-resumo@360x740/escuro: textosPequenos.elementos 3 -> 0
- ficha-nova-agente@360x740/escuro: textosPequenos.elementos 13 -> 0
- ficha-nova-agente@360x740/escuro: secao posição > 4px: #secao-identidade 16,867 -> 16,859
- ficha-nova-agente@360x740/escuro: secao posição > 4px: #secao-recursos 16,1309 -> 16,1303
- ficha-nova-agente@360x740/escuro: secao tamanho > 8px: #secao-recursos 328x1004 -> 328x995
- ficha-nova-agente@360x740/escuro: secao posição > 4px: #pagina-agente 16,634 -> 16,628
- ficha-nova-agente@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x1737 -> 328x1728
- central-vazia@390x844/escuro: textosPequenos.elementos 9 -> 0
- central-fichas@390x844/escuro: textosPequenos.elementos 23 -> 0
- arquivo@390x844/escuro: textosPequenos.elementos 33 -> 0
- ficha-combatente-resumo@390x844/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-pericias@390x844/escuro: textosPequenos.elementos 3 -> 0
Só na baseline: central-vazia@320x568/escuro, central-fichas@320x568/escuro, arquivo@320x568/escuro ...
Só na etapa: modal-editar-atributos@360x740/escuro, modal-editar-pericias@360x740/escuro, modal-vital-pv@360x740/escuro ...
