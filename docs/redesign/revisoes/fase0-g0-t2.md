VEREDITO: APROVADO
TENTATIVA: 2 de 3
DEFEITOS:
Nenhum. Os 6 defeitos da tentativa 1 foram resolvidos como pedido:
1. [maior, resolvido] H17 diz agora "Confirmada em parte" (01-auditoria.md:52). Cita o Fechar do aviso (32×32), o Escolher (96×38), a Patente (174×40 e 163×40) e a Carga (96×40). Os valores batem com fase0/checks.json (alvos 390x844 de toast-ok, toast-erro, modal-seletor, ficha-combatente-inventario e ficha-especialista-inventario). O CSS citado também confere: style.css:3673-3685 tem width/height 32px, 15332-15349 tem min-height 38px, 15956-15959 tem min-width 96px e 7552-7557 tem coarse min-height 40px. O aviso nasce em js/ui-app.js:315. Os alvos foram registrados em P-09, P-10 e P-16. O Anexo G (:452) e o Anexo E (:440, "com as exceções de H17") foram corrigidos. O resumo traz 12/4/2 (:24), e a contagem da tabela confere: 12 confirmadas, 4 em parte, 2 refutadas.
2. [menor, resolvido] 1024×768 Inventário = 376 px (49%) em P-02 (:66), P-06 (:86) e Anexo E (:435). O método único está declarado em P-02 e registrado em DECISOES.md. Não sobrou "56%" nem "427" no texto.
3. [menor, resolvido] P-01 (:59) traz a causa medida, sem ressalva. As medidas batem com fase0-overflow/checks.json: `div.dossie__acoes` vai de x=16 a 500, `#botao-imprimir` termina em x=500, o excesso é de 180/140/111/70 px e `#botao-exportar-md` chega a x=359 em 320. O CSS também confere: style.css:4348-4351 é flex sem wrap, e style.css:941-953 tem `flex: none` e `white-space: nowrap`.
4. [menor, resolvido] Descansar e Passar rodada/Fim da cena estão com D = 0 (:211-212).
5. [menor, resolvido] A linha Identificação foi incluída na matriz 3.2 (:233), com D 0, M 1, visibilidade e proposta O-14. A seção 3.2 tem 21 linhas, e a contagem foi atualizada para 66 (24/21/21) em :280 e no resumo :22.
6. [menor, resolvido] H18 cita index.html:1114, que é o `<img id="bio-imagem" alt="" hidden>`.
REGRESSÕES: dados ok, funções ok, identidade ok. O relatório continua coerente. Os totais do resumo batem com os anexos: 32 problemas (1/14/17) sem P novo, 16 oportunidades, 66 funções, 13 fora da meta (a linha nova está "ok") e 10 escondidas. O diff não traz proposta de código. Integridade: `git status --porcelain -- . ':!docs/redesign'` vem vazio. Os commits fc414c1 e e329c45 só tocam docs/redesign. O último commit fora de docs/redesign continua sendo fde13f8.
ALERTA DE PARADA: nenhum.
