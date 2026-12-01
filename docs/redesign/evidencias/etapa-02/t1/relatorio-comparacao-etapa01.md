# Comparação: t1 contra t2
Capturas comuns 317 | só na baseline 52 | só na etapa 20 | tolerâncias: posição 4 px, tamanho 8 px | diferenças 1535
Testes: baseline 652/0 falhas | etapa 652/0 falhas

| campo | diferenças | telas |
|---|---|---|
| secao posição > 4px | 656 | 137 |
| secao tamanho > 8px | 554 | 144 |
| secao nova | 131 | 99 |
| secao removida | 82 | 82 |
| alvos.menor44 | 50 | 50 |
| alvos.menor24 | 50 | 50 |
| fixos.topoPct | 7 | 7 |
| lcpMs mediana | 3 | 3 |
| fixos.rodapePct | 2 | 2 |

Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-ataques 16,223 -> 16,397
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-condicoes 16,981 -> 16,1155
- ficha-combatente-combate@360x740/escuro: secao tamanho > 8px: #secao-condicoes 328x1355 -> 328x1299
- ficha-combatente-combate@360x740/escuro: secao posição > 4px: #secao-defesa 16,2356 -> 16,2474
- ficha-combatente-combate@360x740/escuro: secao tamanho > 8px: #pagina-combate 328x2236 -> 328x2354
- ficha-combatente-combate@360x740/escuro: secao nova - -> #secao-cena
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x406 -> 328x514
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: .zona[Identificação] 328x406 -> 328x514
- ficha-combatente-agente@360x740/escuro: secao posição > 4px: #pagina-agente 16,629 -> 16,737
- ficha-combatente-agente@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x2675 -> 328x2563
- ficha-nova-combate@360x740/escuro: secao posição > 4px: #secao-ataques 16,222 -> 16,396
- ficha-nova-combate@360x740/escuro: secao posição > 4px: #secao-condicoes 16,484 -> 16,658
- ficha-nova-combate@360x740/escuro: secao tamanho > 8px: #secao-condicoes 328x433 -> 328x377
- ficha-nova-combate@360x740/escuro: secao posição > 4px: #secao-defesa 16,937 -> 16,1055
- ficha-nova-combate@360x740/escuro: secao tamanho > 8px: #pagina-combate 328x818 -> 328x936
- ficha-nova-combate@360x740/escuro: secao nova - -> #secao-cena
- ficha-nova-agente@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x406 -> 328x514
- ficha-nova-agente@360x740/escuro: secao tamanho > 8px: .zona[Identificação] 328x406 -> 328x514
- ficha-nova-agente@360x740/escuro: secao posição > 4px: #pagina-agente 16,628 -> 16,736
- ficha-nova-agente@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x1728 -> 328x1616
- modal-regras-opcionais@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x406 -> 328x514
- modal-regras-opcionais@360x740/escuro: secao tamanho > 8px: .zona[Identificação] 328x406 -> 328x514
- modal-regras-opcionais@360x740/escuro: secao posição > 4px: #pagina-agente 16,629 -> 16,737
- modal-regras-opcionais@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x2675 -> 328x2563
- modal-descansar@360x740/escuro: fixos.topoPct 15.4 -> 0
- modal-descansar@360x740/escuro: secao posição > 4px: #secao-ataques 16,223 -> 16,397
- modal-descansar@360x740/escuro: secao posição > 4px: #secao-condicoes 16,981 -> 16,1155
- modal-descansar@360x740/escuro: secao tamanho > 8px: #secao-condicoes 328x1355 -> 328x1299
- modal-descansar@360x740/escuro: secao posição > 4px: #secao-defesa 16,2356 -> 16,2474
- modal-descansar@360x740/escuro: secao tamanho > 8px: #pagina-combate 328x2236 -> 328x2354
- modal-descansar@360x740/escuro: secao posição > 4px: #dialogo-descanso 0,626 -> 0,0
- modal-descansar@360x740/escuro: secao nova - -> #secao-cena
- modal-tema-ficha@360x740/escuro: fixos.topoPct 15.4 -> 0
- modal-tema-ficha@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x406 -> 328x514
- modal-tema-ficha@360x740/escuro: secao tamanho > 8px: .zona[Identificação] 328x406 -> 328x514
- modal-tema-ficha@360x740/escuro: secao posição > 4px: #pagina-agente 16,629 -> 16,737
- modal-tema-ficha@360x740/escuro: secao tamanho > 8px: #pagina-agente 328x2675 -> 328x2563
- modal-tema-ficha@360x740/escuro: secao posição > 4px: #dialogo-aparencia 0,328 -> 0,0
- modal-compartilhar@360x740/escuro: fixos.topoPct 15.4 -> 0
- modal-compartilhar@360x740/escuro: secao tamanho > 8px: #secao-identificacao 328x406 -> 328x514
Só na baseline: modal-editar-atributos@320x568/escuro, modal-editar-pericias@320x568/escuro, modal-vital-pv@320x568/escuro ...
Só na etapa: modal-menu-acoes-ficha@360x740/escuro, modal-ir-para@360x740/escuro, modal-ir-para-busca-pdf@360x740/escuro ...
