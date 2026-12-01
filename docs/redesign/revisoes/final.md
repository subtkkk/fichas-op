VEREDITO: NÃO (correção pequena; depois dela, PRONTO COM RESSALVAS)

ALERTA DE PARADA: função inalcançável em parte das telas. Entre 720 e 1023 px (tablet 768×1024 e 820×1180, celular deitado 844×390) não havia gatilho `[data-abrir-defesa]` visível: o diálogo "Defesa, Esquiva e Bloqueio" não abria e Esquiva/Bloqueio não apareciam na ficha (`.hud__derivados` e `.resumo-derivados` com display:none, css/style.css 12665 e 17631). Antes do redesign apareciam no topo (baseline ficha-combatente-combate__844x390). A A.10 só cobre 390 e 1440, por isso não pegou. Correção esperada: mostrar a faixa de derivados de 720 a 1023 px.

DEFEITOS:
1. [bloqueante] O alerta acima.
2. [menor] O PR leva dois commits que não são do redesign e não estão na main (fde13f8, que mexe em js/state.js, calc.js, ui-itens.js e data/efeitos.js; e 0520742); o RELATORIO-FINAL.md não avisava.
3. [menor] "Como reverter" sem a tag/hash da etapa 08 (c8e75a6).
4. [menor] O cabeçalho de etapa-08/a10.md dizia "etapa 05".

CONFERIDO E OK: dívidas da etapa 08 corrigidas (faixa do agente a 1440 sem reticências; nomes dos testes inteiros a 1024/1280/1600; aviso de falha na faixa de avisos); VERSAO_MODELO 14; ida-e-volta 0; OP.runTests 654/654 (390×844 e 1440×900); nenhum script ou folha externa nova; nada enviado para a main; IDs removidos só os do dock e do índice (substituídos por abas e navegação inferior); números do relatório batem com as evidências; o relatório explica como reverter e deixa o deploy para decisão humana.

FIDELIDADE: é o Dossiê, só mais maduro. Continuam o dourado sobre preto, a serifa Cormorant nos títulos, o mono nos rótulos e números, os atributos em d20, o selo "CONFIDENCIAL", o REGISTRO e o radial da Central. A Central a 1440 ficou mais enxuta e a ficha a 1440 aproveita melhor a tela em três colunas. O tema claro em papel creme combina com o escuro. Sem glassmorphism geral, gradiente roxo-azulado, neon, emoji, grade genérica de cards ou paleta nova.

---
Nota do orquestrador: alerta corrigido em d9bd8a4 (`.resumo-derivados` some só a partir de 1024 px, onde o trilho do desktop mostra os mesmos gatilhos). Conferido em 390×844, 768×1024, 820×1180, 844×390, 1023×768, 1024×768 e 1440×900: gatilhos visíveis, o diálogo abre, sem overflow; 654/654. Menores 2–4 corrigidos no relatório e no a10.md.
