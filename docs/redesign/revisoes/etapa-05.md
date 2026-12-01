VEREDITO: APROVADO
TENTATIVA: 1 de 1 (revisão única)

Medições do revisor (Chromium):
- axe com a regra experimental: 0 sérios/críticos e 0 de outros níveis em 8 telas (Central, Arquivo, ficha em Resumo, Perícias, Combate, Inventário, Habilidades, Agente) a 390, 768 e 1280.
- Um H1 visível por tela; auditarTitulos vazio.
- Dica: Esc esconde no hover e no foco; o foco fica no lápis.
- Movimento reduzido (reduce e data-movimento="nao") a 390 e 1280: só fade e mudanças de cor; nenhum keyframe com transform; sem transição de deslocamento; view-transition desligada.
- Alvos: o medidor novo não esconde alvo real (selects `seletor-nativo` invisíveis e sem ponteiro; `::after` de `.derivado__abrir` cobre a célula; rótulos dão ≥ 24 px às caixas de 17 px). Único < 24: link "Reflexos" dentro de frase (exceção da WCAG 2.5.8).
- Desfazer: dois itens removidos e desfeitos pela fila real voltam na ordem original (390 e 1280).
- Descansar e Regras fecham pelo fundo com o foco de volta ao botão.
- OP.runTests 654/654 (390 e 1280); ida-e-volta 0; literais 0; impressão com a mesma ordem de seções.
- Layout contra ee17f98: em 390 só o status em uma linha; em 1280 Central e Descansar descem 2–3 px pelos alvos de 24 px (previsto).

DEFEITOS:
1. [menor] Dica "Editar perícias" em 1280 cruza o `.selo-cond` (já em DIVIDAS). | correção esperada: afastar o selo ou encurtar a dica.
2. [menor] Fila de Desfazer (`js/ui.js`, `remocoesDesfaziveis`): a marca da remoção só sai quando é desfeita; ao expirar o aviso, ela e o item ficam na memória até fechar a página. | correção esperada: apagar a marca quando o aviso expira.
3. [menor] Nome acessível dos vitais (`js/ui-dossie.js`, `rotulo`): "PV 31 /72, ajustar (baixo)", com espaço antes da barra. | correção esperada: "PV 31/72", se o axe continuar passando.

REGRESSÕES: dados ok; funções ok (nenhuma removida; rótulos visíveis iguais); identidade ok.
DÍVIDAS (→ 08): 1 a 3, mais as já listadas (alvos < 44 no desktop, B.10, página de amostra, INP, 15 capturas de modal sem gatilho no capturar.mjs).
ALERTA DE PARADA: nenhum.
