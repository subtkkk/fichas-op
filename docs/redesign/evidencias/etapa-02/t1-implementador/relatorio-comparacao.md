# Comparação: t1-implementador contra baseline
Capturas comuns 162 | só na baseline 137 | só na etapa 51 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 1087
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 381 | 79 |
| secao tamanho > 8px | 336 | 86 |
| textosPequenos.elementos | 126 | 126 |
| secao nova | 65 | 49 |
| secao removida | 47 | 45 |
| camposPequenos.elementos | 40 | 40 |
| alvos.menor44 | 31 | 31 |
| alvos.menor24 | 31 | 31 |
| cls | 10 | 10 |
| axe.graves | 6 | 6 |
| aberto/erro | 6 | 6 |
| fixos.topoPct | 4 | 4 |
| fixos.rodapePct | 3 | 3 |
| lcpMs mediana | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@360x740/escuro: textosPequenos.elementos 9 -> 0
- central-fichas@360x740/escuro: textosPequenos.elementos 23 -> 0
- arquivo@360x740/escuro: textosPequenos.elementos 33 -> 0
- ficha-combatente-resumo@360x740/escuro: textosPequenos.elementos 7 -> 0
- ficha-combatente-pericias@360x740/escuro: textosPequenos.elementos 3 -> 0
- ficha-combatente-combate@360x740/escuro: textosPequenos.elementos 2 -> 0
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-ataques 16,223 -> 16,397
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-condicoes 16,983 -> 16,1155
- ficha-combatente-combate@360x740/escuro: secao tamanho > 8px: #secao-condicoes 328x1352 -> 328x1299
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-defesa 16,2357 -> 16,2474
- ficha-combatente-combate@360x740/escuro: secao tamanho > 8px: #pagina-combate 328x2238 -> 328x2354
- ficha-combatente-combate@360x740/escuro: secao nova - -> #secao-cena
- ficha-combatente-habilidades@360x740/escuro: textosPequenos.elementos 9 -> 0
- ficha-combatente-rituais@360x740/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-rituais@360x740/escuro: secao tamanho > 8px: #secao-rituais 328x1575 -> 328x1566
- ficha-combatente-rituais@360x740/escuro: secao tamanho > 8px: #pagina-rituais 328x1575 -> 328x1566
- ficha-combatente-inventario@360x740/escuro: textosPequenos.elementos 6 -> 0
- ficha-combatente-biografia@360x740/escuro: textosPequenos.elementos 4 -> 0
- ficha-combatente-biografia@360x740/escuro: camposPequenos.elementos 6 -> 0
- ficha-combatente-biografia@360x740/escuro: secao tamanho > 8px: #secao-biografia 328x1428 -> 328x1454
- ficha-combatente-biografia@360x740/escuro: secao tamanho > 8px: #pagina-biografia 328x1428 -> 328x1454
- ficha-combatente-agente@360x740/escuro: textosPequenos.elementos 21 -> 0
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x411 -> 328x514
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #secao-identidade 328x1369 -> 328x1354
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #secao-recursos 16,2328 -> 16,2308
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #secao-recursos 328x943 -> 328x934
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: .zona[Identificação] 328x411 -> 328x514
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #pagina-agente 16,634 -> 16,737
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x2695 -> 328x2563
- ficha-combatente-rolagens@360x740/escuro: textosPequenos.elementos 3 -> 0
- ficha-ocultista-resumo@360x740/escuro: textosPequenos.elementos 2 -> 0
- ficha-ocultista-rituais@360x740/escuro: textosPequenos.elementos 14 -> 0
- ficha-ocultista-rituais@360x740/escuro: secao tamanho > 8px: #secao-rituais 328x2408 -> 328x2417
- ficha-ocultista-rituais@360x740/escuro: secao tamanho > 8px: #pagina-rituais 328x2408 -> 328x2417
- ficha-especialista-resumo@360x740/escuro: textosPequenos.elementos 7 -> 0
Só na baseline: central-vazia@320x568/escuro, central-fichas@320x568/escuro, arquivo@320x568/escuro ...
Só na etapa: modal-editar-atributos@360x740/escuro, modal-editar-pericias@360x740/escuro, modal-vital-pv@360x740/escuro ...
