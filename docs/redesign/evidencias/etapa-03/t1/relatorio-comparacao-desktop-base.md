# Comparação: t1 contra desktop-base
Capturas comuns 54 | só na baseline 0 | só na etapa 204 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 932
Testes: baseline 653/0 falhas | etapa 653/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 344 | 36 |
| secao tamanho > 8px | 274 | 36 |
| secao nova | 100 | 36 |
| fixos.topoPct | 54 | 54 |
| fixos.rodapePct | 54 | 54 |
| alvos.menor44 | 36 | 36 |
| axe.graves | 36 | 36 |
| secao removida | 30 | 30 |
| lcpMs mediana | 4 | 4 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- central-vazia@1024x768/escuro: fixos.rodapePct 0 -> 4.7
- central-fichas@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- central-fichas@1024x768/escuro: fixos.rodapePct 0 -> 4.7
- arquivo@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- arquivo@1024x768/escuro: fixos.rodapePct 0 -> 4.7
- ficha-combatente-combate@1024x768/escuro: alvos.menor44 38 -> 62
- ficha-combatente-combate@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- ficha-combatente-combate@1024x768/escuro: fixos.rodapePct 8.5 -> 4.7
- ficha-combatente-combate@1024x768/escuro: axe.graves label-content-name-mismatch (6 nós) -> label-content-name-mismatch (4 nós)
- ficha-combatente-combate@1024x768/escuro: secao posição > 4px: #secao-cena 24,253 -> 399,311
- ficha-combatente-combate@1024x768/escuro: secao tamanho > 8px: #secao-cena 976x90 -> 577x92
- ficha-combatente-combate@1024x768/escuro: secao posição > 4px: #secao-ataques 24,363 -> 399,409
- ficha-combatente-combate@1024x768/escuro: secao tamanho > 8px: #secao-ataques 976x460 -> 577x465
- ficha-combatente-combate@1024x768/escuro: secao posição > 4px: #secao-condicoes 24,843 -> 399,880
- ficha-combatente-combate@1024x768/escuro: secao tamanho > 8px: #secao-condicoes 976x789 -> 577x788
- ficha-combatente-combate@1024x768/escuro: secao posição > 4px: #secao-defesa 24,1652 -> 399,1674
- ficha-combatente-combate@1024x768/escuro: secao tamanho > 8px: #secao-defesa 976x102 -> 577x109
- ficha-combatente-combate@1024x768/escuro: secao posição > 4px: #pagina-combate 24,253 -> 383,307
- ficha-combatente-combate@1024x768/escuro: secao tamanho > 8px: #pagina-combate 976x1501 -> 609x1500
- ficha-combatente-combate@1024x768/escuro: secao nova - -> #secao-identificacao
- ficha-combatente-combate@1024x768/escuro: secao nova - -> #secao-atributos
- ficha-combatente-combate@1024x768/escuro: secao nova - -> #secao-testes
- ficha-combatente-combate@1024x768/escuro: secao nova - -> .zona[Identificação]
- ficha-combatente-combate@1024x768/escuro: secao nova - -> .zona[Atributos]
- ficha-combatente-combate@1024x768/escuro: secao nova - -> .zona[Cena]
- ficha-ocultista-rituais@1024x768/escuro: alvos.menor44 30 -> 58
- ficha-ocultista-rituais@1024x768/escuro: fixos.topoPct 7.9 -> 7.4
- ficha-ocultista-rituais@1024x768/escuro: fixos.rodapePct 8.5 -> 4.7
- ficha-ocultista-rituais@1024x768/escuro: axe.graves label-content-name-mismatch (6 nós) -> label-content-name-mismatch (4 nós)
- ficha-ocultista-rituais@1024x768/escuro: secao posição > 4px: #secao-rituais 24,253 -> 399,311
- ficha-ocultista-rituais@1024x768/escuro: secao tamanho > 8px: #secao-rituais 976x1406 -> 577x1807
- ficha-ocultista-rituais@1024x768/escuro: secao posição > 4px: #pagina-rituais 24,253 -> 383,307
- ficha-ocultista-rituais@1024x768/escuro: secao tamanho > 8px: #pagina-rituais 976x1406 -> 609x1835
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> #secao-identificacao
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> #secao-atributos
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> #secao-testes
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> .zona[Identificação]
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> .zona[Atributos]
- ficha-ocultista-rituais@1024x768/escuro: secao nova - -> .zona[Cena]
Só na etapa: ficha-combatente-habilidades@1024x768/escuro, ficha-combatente-rituais@1024x768/escuro, ficha-combatente-inventario@1024x768/escuro ...
