# Comparação: t1 contra t1
Capturas comuns 86 | só na baseline 251 | só na etapa 172 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 1436
Testes: baseline 652/0 falhas | etapa 653/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 732 | 72 |
| secao tamanho > 8px | 326 | 70 |
| fixos.topoPct | 86 | 86 |
| fixos.rodapePct | 86 | 86 |
| secao nova | 70 | 68 |
| secao removida | 68 | 68 |
| alvos.menor44 | 32 | 32 |
| axe.graves | 32 | 32 |
| lcpMs mediana | 2 | 2 |
| total | 1 | 1 |
| aprovados | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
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
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: .zona[Atributos] 32,262 -> 32,242
- ficha-combatente-combate@1280x800/escuro: secao tamanho > 8px: .zona[Atributos] 329x508 -> 332x498
- ficha-combatente-combate@1280x800/escuro: secao removida .zona[Perícias] -> -
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: .zona[Cena] 755,75 -> 750,65
- ficha-combatente-combate@1280x800/escuro: secao tamanho > 8px: .zona[Cena] 493x695 -> 498x675
- ficha-combatente-combate@1280x800/escuro: secao posição > 4px: #pagina-combate 756,195 -> 750,174
- ficha-combatente-combate@1280x800/escuro: secao nova - -> #pagina-pericias
- ficha-combatente-habilidades@1280x800/escuro: alvos.menor44 111 -> 112
- ficha-combatente-habilidades@1280x800/escuro: fixos.topoPct 7.6 -> 7.1
- ficha-combatente-habilidades@1280x800/escuro: fixos.rodapePct 0 -> 4.5
- ficha-combatente-habilidades@1280x800/escuro: axe.graves label-content-name-mismatch (32 nós) -> label-content-name-mismatch (15 nós)
- ficha-combatente-habilidades@1280x800/escuro: secao posição > 4px: #secao-identificacao 32,75 -> 32,65
- ficha-combatente-habilidades@1280x800/escuro: secao posição > 4px: #secao-atributos 32,262 -> 32,242
- ficha-combatente-habilidades@1280x800/escuro: secao posição > 4px: #secao-testes 32,637 -> 32,651
- ficha-combatente-habilidades@1280x800/escuro: secao tamanho > 8px: #secao-testes 325x190 -> 328x181
- ficha-combatente-habilidades@1280x800/escuro: secao posição > 4px: #secao-pericias 376,263 -> 373,243
- ficha-combatente-habilidades@1280x800/escuro: secao tamanho > 8px: #secao-pericias 364x1162 -> 367x1242
Só na baseline: central-vazia@360x740/escuro, central-fichas@360x740/escuro, arquivo@360x740/escuro ...
Só na etapa: central-vazia@1024x768/escuro, central-fichas@1024x768/escuro, arquivo@1024x768/escuro ...
