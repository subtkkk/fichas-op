# Comparação: t2 contra t1
Capturas comuns 369 | só na baseline 0 | só na etapa 0 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 9
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| fixos.topoPct | 3 | 3 |
| secao posição > 4px | 3 | 3 |
| alvos.menor44 | 2 | 2 |
| lcpMs mediana | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- ficha-combatente-agente@1280x800/escuro: alvos.menor44 124 -> 121
- ficha-nova-agente@1280x800/escuro: alvos.menor44 126 -> 123
- modal-regras-opcionais@320x568/escuro: fixos.topoPct 20.1 -> 0
- modal-regras-opcionais@320x568/escuro: secao posição > 4px: #dialogo-regras 18,110 -> 18,24
- modal-regras-opcionais@390x844/escuro: fixos.topoPct 13.4 -> 0
- modal-regras-opcionais@390x844/escuro: secao posição > 4px: #dialogo-regras 18,110 -> 18,24
- modal-regras-opcionais@430x932/escuro: fixos.topoPct 0 -> 12.1
- modal-regras-opcionais@430x932/escuro: secao posição > 4px: #dialogo-regras 18,24 -> 18,110
- agregado@430x932: lcpMs mediana 440 -> 824
