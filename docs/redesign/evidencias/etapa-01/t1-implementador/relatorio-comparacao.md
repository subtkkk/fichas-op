# Comparação: t1-implementador contra baseline
Capturas comuns 200 | só na baseline 99 | só na etapa 103 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 537
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 182 | 69 |
| textosPequenos.elementos | 164 | 164 |
| secao tamanho > 8px | 123 | 62 |
| camposPequenos.elementos | 42 | 42 |
| cls | 10 | 10 |
| fixos.rodapePct | 5 | 5 |
| fixos.topoPct | 4 | 4 |
| lcpMs mediana | 3 | 3 |
| overflow.excesso | 2 | 2 |
| alvos.menor44 | 2 | 2 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@320x568/escuro: textosPequenos.elementos 9 -> 0
- central-fichas@320x568/escuro: textosPequenos.elementos 23 -> 0
- arquivo@320x568/escuro: textosPequenos.elementos 33 -> 0
- ficha-combatente-resumo@320x568/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-pericias@320x568/escuro: textosPequenos.elementos 3 -> 0
- ficha-combatente-combate@320x568/escuro: textosPequenos.elementos 2 -> 0
- ficha-combatente-habilidades@320x568/escuro: textosPequenos.elementos 9 -> 0
- ficha-combatente-habilidades@320x568/escuro: secao tamanho > 8px: #secao-habilidades 288x682 -> 288x692
- ficha-combatente-habilidades@320x568/escuro: secao tamanho > 8px: #pagina-habilidades 288x682 -> 288x692
- ficha-combatente-rituais@320x568/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-rituais@320x568/escuro: secao tamanho > 8px: #secao-rituais 288x1594 -> 288x1568
- ficha-combatente-rituais@320x568/escuro: secao tamanho > 8px: #pagina-rituais 288x1594 -> 288x1568
- ficha-combatente-inventario@320x568/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-inventario@320x568/escuro: secao tamanho > 8px: #secao-inventario 288x595 -> 288x621
- ficha-combatente-inventario@320x568/escuro: secao tamanho > 8px: #pagina-inventario 288x595 -> 288x621
- ficha-combatente-biografia@320x568/escuro: textosPequenos.elementos 4 -> 0
- ficha-combatente-biografia@320x568/escuro: camposPequenos.elementos 6 -> 0
- ficha-combatente-biografia@320x568/escuro: secao tamanho > 8px: #secao-biografia 288x1480 -> 288x1506
- ficha-combatente-biografia@320x568/escuro: secao tamanho > 8px: #pagina-biografia 288x1480 -> 288x1506
- ficha-combatente-agente@320x568/escuro: textosPequenos.elementos 21 -> 0
- ficha-combatente-agente@320x568/escuro: secao posição > 4px: #secao-identidade 16,937 -> 16,932
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #secao-identidade 288x1500 -> 288x1460
- ficha-combatente-agente@320x568/escuro: secao posição > 4px: #secao-recursos 16,2459 -> 16,2412
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #secao-recursos 288x943 -> 288x934
- ficha-combatente-agente@320x568/escuro: secao posição > 4px: #pagina-agente 16,634 -> 16,629
- ficha-combatente-agente@320x568/escuro: secao tamanho > 8px: #pagina-agente 288x2826 -> 288x2775
- ficha-combatente-rolagens@320x568/escuro: textosPequenos.elementos 3 -> 0
- ficha-ocultista-resumo@320x568/escuro: overflow.excesso 6 -> 0
- ficha-ocultista-resumo@320x568/escuro: textosPequenos.elementos 2 -> 0
- ficha-ocultista-resumo@320x568/escuro: fixos.rodapePct 11.2 -> 11.4
- ficha-ocultista-resumo@320x568/escuro: secao posição > 4px: #secao-atributos 16,223 -> 16,235
- ficha-ocultista-resumo@320x568/escuro: secao posição > 4px: #secao-testes 16,416 -> 16,427
- ficha-ocultista-rituais@320x568/escuro: overflow.excesso 6 -> 0
- ficha-ocultista-rituais@320x568/escuro: textosPequenos.elementos 14 -> 0
- ficha-ocultista-rituais@320x568/escuro: fixos.rodapePct 11.2 -> 11.4
- ficha-ocultista-rituais@320x568/escuro: secao posição > 4px: #secao-rituais 16,223 -> 16,235
- ficha-ocultista-rituais@320x568/escuro: secao tamanho > 8px: #secao-rituais 288x2446 -> 288x2419
- ficha-ocultista-rituais@320x568/escuro: secao posição > 4px: #pagina-rituais 16,223 -> 16,235
- ficha-ocultista-rituais@320x568/escuro: secao tamanho > 8px: #pagina-rituais 288x2446 -> 288x2419
Só na baseline: central-vazia@844x390/escuro, central-fichas@844x390/escuro, arquivo@844x390/escuro ...
Só na etapa: modal-editar-atributos@360x740/escuro, modal-editar-pericias@360x740/escuro, modal-vital-pv@360x740/escuro ...
