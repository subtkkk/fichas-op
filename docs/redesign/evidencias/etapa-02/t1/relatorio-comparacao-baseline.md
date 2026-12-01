# Comparação: t1 contra baseline
Capturas comuns 233 | só na baseline 66 | só na etapa 104 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 1440
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 497 | 104 |
| secao tamanho > 8px | 458 | 121 |
| textosPequenos.elementos | 197 | 197 |
| secao nova | 84 | 66 |
| camposPequenos.elementos | 55 | 55 |
| secao removida | 52 | 52 |
| alvos.menor44 | 36 | 36 |
| alvos.menor24 | 36 | 36 |
| cls | 10 | 10 |
| fixos.rodapePct | 5 | 5 |
| lcpMs mediana | 5 | 5 |
| fixos.topoPct | 3 | 3 |
| overflow.excesso | 2 | 2 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@320x568/escuro: textosPequenos.elementos 9 -> 0
- central-fichas@320x568/escuro: textosPequenos.elementos 23 -> 0
- arquivo@320x568/escuro: textosPequenos.elementos 33 -> 0
- ficha-combatente-resumo@320x568/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-pericias@320x568/escuro: textosPequenos.elementos 3 -> 0
- ficha-combatente-combate@320x568/escuro: textosPequenos.elementos 2 -> 0
- ficha-combatente-combate@320x568/escuro: secao posição > 4px: #secao-ataques 16,223 -> 16,397
- ficha-combatente-combate@320x568/escuro: secao posição > 4px: #secao-condicoes 16,983 -> 16,1155
- ficha-combatente-combate@320x568/escuro: secao tamanho > 8px: #secao-condicoes 288x1426 -> 288x1321
- ficha-combatente-combate@320x568/escuro: secao posição > 4px: #secao-defesa 16,2431 -> 16,2496
- ficha-combatente-combate@320x568/escuro: secao tamanho > 8px: #pagina-combate 288x2312 -> 288x2376
- ficha-combatente-combate@320x568/escuro: secao nova - -> #secao-cena
- ficha-combatente-habilidades@320x568/escuro: textosPequenos.elementos 9 -> 0
- ficha-combatente-habilidades@320x568/escuro: secao tamanho > 8px: #secao-habilidades 288x682 -> 288x692
- ficha-combatente-habilidades@320x568/escuro: secao tamanho > 8px: #pagina-habilidades 288x682 -> 288x692
- ficha-combatente-rituais@320x568/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-rituais@320x568/escuro: secao tamanho > 8px: #secao-rituais 288x1594 -> 288x1566
- ficha-combatente-rituais@320x568/escuro: secao tamanho > 8px: #pagina-rituais 288x1594 -> 288x1566
- ficha-combatente-inventario@320x568/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-inventario@320x568/escuro: secao tamanho > 8px: #secao-inventario 288x595 -> 288x621
- ficha-combatente-inventario@320x568/escuro: secao tamanho > 8px: #pagina-inventario 288x595 -> 288x621
- ficha-combatente-biografia@320x568/escuro: textosPequenos.elementos 4 -> 0
- ficha-combatente-biografia@320x568/escuro: camposPequenos.elementos 6 -> 0
- ficha-combatente-biografia@320x568/escuro: secao tamanho > 8px: #secao-biografia 288x1480 -> 288x1506
- ficha-combatente-biografia@320x568/escuro: secao tamanho > 8px: #pagina-biografia 288x1480 -> 288x1506
- ficha-combatente-agente@320x568/escuro: textosPequenos.elementos 21 -> 0
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #secao-identificacao 288x411 -> 288x514
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #secao-identidade 288x1500 -> 288x1404
- ficha-combatente-agente@320x568/escuro: secao posição > 4px: #secao-recursos 16,2459 -> 16,2360
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #secao-recursos 288x943 -> 288x934
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: .zona[Identificação] 288x411 -> 288x514
- ficha-combatente-agente@320x568/escuro: secao posição > 4px: #pagina-agente 16,634 -> 16,737
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #pagina-agente 288x2826 -> 288x2615
- ficha-combatente-rolagens@320x568/escuro: textosPequenos.elementos 3 -> 0
- ficha-ocultista-resumo@320x568/escuro: overflow.excesso 6 -> 0
- ficha-ocultista-resumo@320x568/escuro: textosPequenos.elementos 2 -> 0
Só na baseline: central-vazia@844x390/escuro, central-fichas@844x390/escuro, arquivo@844x390/escuro ...
Só na etapa: modal-editar-atributos@360x740/escuro, modal-editar-pericias@360x740/escuro, modal-vital-pv@360x740/escuro ...
