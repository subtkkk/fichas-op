# Comparação: t1-implementador contra t1
Capturas comuns 233 | só na baseline 104 | só na etapa 0 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 1453
Testes: baseline 652/0 falhas | etapa 653/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 733 | 73 |
| secao tamanho > 8px | 327 | 71 |
| fixos.topoPct | 86 | 86 |
| fixos.rodapePct | 86 | 86 |
| secao nova | 79 | 77 |
| secao removida | 74 | 74 |
| alvos.menor44 | 32 | 32 |
| axe.graves | 32 | 32 |
| lcpMs mediana | 2 | 2 |
| total | 1 | 1 |
| aprovados | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- ficha-combatente-pericias@360x740/escuro: secao removida .zona[Perícias] -> -
- ficha-combatente-pericias@360x740/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-rolagens@360x740/escuro: secao nova - -> #pagina-rolagens~1
- modal-editar-pericias@360x740/escuro: secao removida .zona[Perícias] -> -
- modal-editar-pericias@360x740/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-pericias@390x844/escuro: secao removida .zona[Perícias] -> -
- ficha-combatente-pericias@390x844/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-rolagens@390x844/escuro: secao nova - -> #pagina-rolagens~1
- modal-editar-pericias@390x844/escuro: secao removida .zona[Perícias] -> -
- modal-editar-pericias@390x844/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-pericias@768x1024/escuro: secao removida .zona[Perícias] -> -
- ficha-combatente-pericias@768x1024/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-rolagens@768x1024/escuro: secao nova - -> #pagina-rolagens~1
- modal-editar-pericias@768x1024/escuro: secao removida .zona[Perícias] -> -
- modal-editar-pericias@768x1024/escuro: secao nova - -> #pagina-pericias
- modal-ajuda-teclado@768x1024/escuro: secao posição > 4px: #dialogo-ajuda 104,186 -> 104,151
- modal-ajuda-teclado@768x1024/escuro: secao tamanho > 8px: #dialogo-ajuda 560x653 -> 560x723
- central-vazia@1280x800/escuro: fixos.topoPct 7.6 -> 7.1
- central-vazia@1280x800/escuro: fixos.rodapePct 0 -> 4.5
- central-fichas@1280x800/escuro: fixos.topoPct 7.6 -> 7.1
- central-fichas@1280x800/escuro: fixos.rodapePct 0 -> 4.5
- arquivo@1280x800/escuro: fixos.topoPct 7.6 -> 7.1
- arquivo@1280x800/escuro: fixos.rodapePct 0 -> 4.5
- ficha-combatente-combate@1280x800/escuro: alvos.menor44 122 -> 123
- ficha-combatente-combate@1280x800/escuro: fixos.topoPct 7.6 -> 7.1
- ficha-combatente-combate@1280x800/escuro: fixos.rodapePct 0 -> 4.5
- ficha-combatente-combate@1280x800/escuro: axe.graves label-content-name-mismatch (32 nós) -> label-content-name-mismatch (15 nós)
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-identificacao 32,75 -> 32,65
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-atributos 32,262 -> 32,242
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-testes 32,637 -> 32,651
- ficha-combatente-combate@1280x800/escuro: secao tamanho > 8px: #secao-testes 325x190 -> 328x181
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-pericias 376,263 -> 373,243
- ficha-combatente-combate@1280x800/escuro: secao tamanho > 8px: #secao-pericias 364x1162 -> 367x1242
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-cena 772,199 -> 766,178
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-ataques 772,297 -> 766,276
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-condicoes 772,875 -> 766,854
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #secao-defesa 772,1711 -> 766,1690
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: .zona[Identificação] 32,75 -> 32,65
Só na baseline: central-vazia@320x568/escuro, central-fichas@320x568/escuro, arquivo@320x568/escuro ...
