# Etapa 04 · Celular (casca, gavetas, avisos) · relatório do implementador
Medições de `scripts/*.mjs` (meus) e das ferramentas do repositório; servidor local, só Chromium.

| Aceite | Resultado |
|---|---|
| `OP.runTests()` 390×844, 844×390, 1280×800 | 653 testes, 0 falhas nos três |
| Overflow (320×568, 360×740, 390×844, 430×932, 844×390, 768×1024, 390×664, 375×548, 320×460, 844×340) | 0 px em todas as 8 páginas da ficha (`casca.mjs`) e nas 190 capturas de `t1/` |
| Cabeçalho preso (soma das camadas) | 320×568 96 (16,9%) · 360×740 148 (20,0%) · 390×844 148 (17,5%) · 430×932 148 (15,9%) · 844×390 92 (23,6%) · 390×664 148 (22,3%) · 375×548 96 (17,5%) · 320×460 96 (20,9%) · 844×340 52 (15,3%) · 768×1024 100 (9,8%); sempre 2 camadas (1 em 844×340) |
| Conteúdo livre (C.4) | 57,4% (320×460, o pior) a 80,5%; todos ≥ 55% |
| Navegação inferior | 5 destinos rotulados (12 px), 8 px entre itens, altura ≥ 44; largura 54 px em 320 (desenho 64; DIVIDAS 7) |
| Vitais | PV/PE/SAN visíveis em todas as páginas; −/+ 44×44 com 8 px; abas de 44 px; aba ativa na vista em todas as páginas |
| Compacta só abaixo dos cortes | 320×568, 375×548, 320×460 e 844×340; 360×740 e 390×664 cheias |
| Base | `scroll-padding-bottom` = 100 px (44+56; 44 px em paisagem), `scroll-padding-top` = cabeçalho |
| Foco não encoberto (2.4.11) | 0 de ~740 focos sob a base ou o cabeçalho (390×844, 320×568, 844×390, 768×1024; `foco2.mjs`) |
| Diálogos B.9.7 | 390×844 gaveta (cantos de cima 16 px) ou tela cheia; 768×1024 janela (Ações e Rolagens gaveta); 844×390 gaveta ≤ 90% ou tela cheia; Fechar 44 px visível em todos (`dialogos.mjs`, `dlg-*.json` fora do git) |
| Foco preso, Esc, foco devolvido, tecla 9, Histórico, nav | gaveta Rolagens: um só `#pagina-rolagens`, Tab sem sair, Esc devolve o nó e o foco ao botão (`verifica2.mjs`) |
| Nenhum controle sob aviso | 320×568, 390×844, 844×390, 768×1024: topo/meio/fim, 3 páginas: 0 controles perdidos, aviso contido na faixa, diferença da faixa 0 px |
| Teclado virtual (simulado) | 390×844 e 320×568: base sai, nada fixo/sticky, campo e gaveta dentro da área visível (`teclado.mjs`) |
| Pager e dock | fora (0 `#dock-indice`, 0 `[data-pagina-delta]`) |
| A.10 (`roteiro-a10.mjs --etapa 04a`) | 122/132 alcançadas (03: 121); fora da meta 0; as 10 não alcançadas são as de Worker (prep-8/9, rara-18–20), iguais à 03; pior que hoje 8 (03: 6): rara-13 e 14 (Aparência, Sobre) no celular, 2 toques (meta 3) por A.5 |
| Teclado A.10 | Tab 40/40 com foco visível; Enter/Esc/foco ok |
| `ida-e-volta.mjs` | 0 diferenças |
| `impressao.mjs --comparar` | só as 3 diferenças já aceitas (Cena, "Cálculo da defesa") |
| `contar-literais.mjs` | 0 em todas as categorias |
| Desktop 1280×800 e 1440×900 contra 03 | seções iguais em posição e tamanho; só muda a chave `.zona[Atributos]` → `#pagina-resumo` (id novo) |

Limites: `comparar.mjs` não tem mobile na 03 (só desktop); capturas de `t1/` só telas principais e sem axe (a captura cheia levaria > 50 min); teclado virtual por mock de `visualViewport`; sem Worker.
