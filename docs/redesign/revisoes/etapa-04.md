VEREDITO: APROVADO
TENTATIVA: 1 de 1 (revisão única, plano encurtado)

O que o revisor mediu (Playwright com toque):
- OP.runTests 653/653 em 390×844, 844×390, 768×1024 e 1280×800, sem erro de página.
- Celular 390×844 e tablet 768×1024: navegação inferior leva a Central, Arquivo e Ficha (aria-current); as 8 abas trocam de página com a ativa na vista; Rolagens (navegação e [Histórico]) abre a gaveta com um só #pagina-rolagens; Ir para funciona; os 11 itens de Ações da ficha funcionam; PV −/+ e toque no valor funcionam.
- Diálogos editar atributos, editar perícias, regras, descanso, RD e aparência: Fechar de 44 px na vista; Esc e Fechar devolvem o foco; nenhum trava a tela.
- Paisagem 844×390: trilho de 72 px, cabeçalho de 48 px, nada fora de alcance.
- Cabeçalho preso: 17,5% em 390×844, até 24,7% em 390×664, 52 px em 375×548; sempre 2 camadas; sem vidro.
- Overflow 0 e nenhum alvo < 44 px nas camadas presas (6 viewports). Foco encoberto: 0 em 630 Tabs.
- ida-e-volta 0; impressão só as 3 aceitas; literais 0. A.10 122/132 (rara-13 e 14 com 2 toques, dentro da meta 3).
- Desktop 1280 e 1440 contra a etapa 03 (86 capturas): só muda a chave `.zona[Atributos]` → `#pagina-resumo`.

DEFEITOS:
1. [maior] Fila de Desfazer: com dois itens removidos, "Desfazer (2)" desfaz o primeiro; o botão seguinte aparece e não faz nada (`js/ui.js:1369` só aceita `ultimaRemocao`). Contraria DECISOES.md:49. | correção esperada: cada Desfazer reverte a sua remoção, ou a fila não mostra Desfazer inválido nem "(n)" enganoso.
2. [menor] Gaveta Descansar (celular) e Regras e Descansar (tablet) não fecham com toque no fundo (`js/ui-condicoes.js:719`). | correção esperada: fechar pelo fundo dentro de `abrirDialogo`.
3. [menor] Linha de identidade em 320 px corta o nome e a classe. | correção esperada: nome em 2 linhas, ou Verificações só com ícone e contagem.
4. [menor] Status "Salvo às / 02:48" sempre em 2 linhas (`css/style.css:17885`, `max-width: 13ch`). | correção esperada: 1 linha quando couber.
5. [menor] Fechar das gavetas Ações e Rolagens a 12 px da borda; a lista a 32 px (dívida 02(4)). | correção esperada: alinhar ao padding do corpo.

Arquivos fora da lista do brief (js/ui-aparencia.js, capturar.mjs, rotas-a10.json): justificados.
REGRESSÕES: dados ok; funções ok (nenhuma inalcançável); identidade ok; desktop sem regressão.
DÍVIDAS: 1, 2, 4, 5 → etapa 05; 3 → etapa 08; teclado virtual só simulado → 08; nome de item quebrando no meio da palavra em 320 px ("medici/na", não é regressão) → 08.
ALERTA DE PARADA: nenhum.
