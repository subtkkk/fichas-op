# Comparação: claro-contraste contra t1
Capturas comuns 28 | só na baseline 309 | só na etapa 0 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 470
Testes: baseline 652/0 falhas | etapa 653/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 212 | 22 |
| secao tamanho > 8px | 110 | 22 |
| fixos.topoPct | 28 | 28 |
| fixos.rodapePct | 28 | 28 |
| secao nova | 24 | 22 |
| alvos.menor44 | 22 | 22 |
| axe.graves | 22 | 22 |
| secao removida | 22 | 22 |
| total | 1 | 1 |
| aprovados | 1 | 1 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- central-vazia@1440x900/claro: fixos.topoPct 6.8 -> 6.3
- central-vazia@1440x900/claro: fixos.rodapePct 0 -> 4
- central-fichas@1440x900/claro: fixos.topoPct 6.8 -> 6.3
- central-fichas@1440x900/claro: fixos.rodapePct 0 -> 4
- arquivo@1440x900/claro: fixos.topoPct 6.8 -> 6.3
- arquivo@1440x900/claro: fixos.rodapePct 0 -> 4
- ficha-combatente-combate@1440x900/claro: alvos.menor44 122 -> 123
- ficha-combatente-combate@1440x900/claro: fixos.topoPct 6.8 -> 6.3
- ficha-combatente-combate@1440x900/claro: fixos.rodapePct 0 -> 4
- ficha-combatente-combate@1440x900/claro: axe.graves label-content-name-mismatch (32 nós) -> label-content-name-mismatch (18 nós)
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-identificacao 32,75 -> 32,65
- ficha-combatente-combate@1440x900/claro: secao tamanho > 8px: #secao-identificacao 802x173 -> 803x133
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-atributos 32,262 -> 32,206
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-testes 32,637 -> 32,615
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-pericias 420,263 -> 418,207
- ficha-combatente-combate@1440x900/claro: secao tamanho > 8px: #secao-pericias 413x1141 -> 416x1222
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-cena 865,204 -> 859,183
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-ataques 865,302 -> 859,281
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-condicoes 865,773 -> 859,752
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #secao-defesa 865,1609 -> 859,1588
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: .zona[Identificação] 32,75 -> 32,65
- ficha-combatente-combate@1440x900/claro: secao tamanho > 8px: .zona[Identificação] 802x173 -> 803x133
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: .zona[Atributos] 32,262 -> 32,206
- ficha-combatente-combate@1440x900/claro: secao tamanho > 8px: .zona[Atributos] 373x608 -> 377x634
- ficha-combatente-combate@1440x900/claro: secao removida .zona[Perícias] -> -
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: .zona[Cena] 848,75 -> 843,65
- ficha-combatente-combate@1440x900/claro: secao tamanho > 8px: .zona[Cena] 560x795 -> 565x775
- ficha-combatente-combate@1440x900/claro: secao posição > 4px: #pagina-combate 849,200 -> 843,179
- ficha-combatente-combate@1440x900/claro: secao nova - -> #pagina-pericias
- ficha-combatente-habilidades@1440x900/claro: alvos.menor44 111 -> 112
- ficha-combatente-habilidades@1440x900/claro: fixos.topoPct 6.8 -> 6.3
- ficha-combatente-habilidades@1440x900/claro: fixos.rodapePct 0 -> 4
- ficha-combatente-habilidades@1440x900/claro: axe.graves label-content-name-mismatch (32 nós) -> label-content-name-mismatch (18 nós)
- ficha-combatente-habilidades@1440x900/claro: secao posição > 4px: #secao-identificacao 32,75 -> 32,65
- ficha-combatente-habilidades@1440x900/claro: secao tamanho > 8px: #secao-identificacao 802x173 -> 803x133
- ficha-combatente-habilidades@1440x900/claro: secao posição > 4px: #secao-atributos 32,262 -> 32,206
- ficha-combatente-habilidades@1440x900/claro: secao posição > 4px: #secao-testes 32,637 -> 32,615
- ficha-combatente-habilidades@1440x900/claro: secao posição > 4px: #secao-pericias 420,263 -> 418,207
- ficha-combatente-habilidades@1440x900/claro: secao tamanho > 8px: #secao-pericias 413x1141 -> 416x1222
Só na baseline: central-vazia@360x740/escuro, central-fichas@360x740/escuro, arquivo@360x740/escuro ...
