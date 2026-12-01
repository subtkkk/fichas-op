# Comparação: cap-depois contra cap-antes
Capturas comuns 42 | só na baseline 0 | só na etapa 0 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 22
Testes: baseline 668/0 falhas | etapa 678/0 falhas

| campo | diferenças | telas |
|---|---|---|
| alvos.menor44 | 12 | 12 |
| lcpMs mediana | 5 | 5 |
| cls | 3 | 3 |
| total | 1 | 1 |
| aprovados | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- arquivo@768x1024/escuro: cls 0.025 -> 0
- arquivo@768x1024/claro: cls 0.025 -> 0
- arquivo@768x1024/contraste: cls 0.025 -> 0
- central-fichas@1024x768/escuro: alvos.menor44 9 -> 8
- central-fichas@1024x768/claro: alvos.menor44 9 -> 8
- central-fichas@1024x768/contraste: alvos.menor44 9 -> 8
- central-fichas@1280x800/escuro: alvos.menor44 9 -> 8
- central-fichas@1280x800/claro: alvos.menor44 9 -> 8
- central-fichas@1280x800/contraste: alvos.menor44 9 -> 8
- central-fichas@1440x900/escuro: alvos.menor44 9 -> 8
- central-fichas@1440x900/claro: alvos.menor44 9 -> 8
- central-fichas@1440x900/contraste: alvos.menor44 9 -> 8
- central-fichas@1920x1080/escuro: alvos.menor44 9 -> 8
- central-fichas@1920x1080/claro: alvos.menor44 9 -> 8
- central-fichas@1920x1080/contraste: alvos.menor44 9 -> 8
- agregado@320x568: lcpMs mediana 164 -> 272
- agregado@390x844: lcpMs mediana 228 -> 392
- agregado@1280x800: lcpMs mediana 152 -> 244
- agregado@1440x900: lcpMs mediana 156 -> 232
- agregado@1920x1080: lcpMs mediana 220 -> 336
- testes: total 668 -> 678
- testes: aprovados 668 -> 678
