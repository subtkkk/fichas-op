# Etapa 03 · Layout desktop · o que mudou (tentativa única)

Saída das ferramentas: `docs/redesign/evidencias/etapa-03/t1-implementador/` (checks.json, a10.json/md, desktop/checks.json, ida-e-volta.json, impressao.json, literais.json, relatorio-comparacao.md; PNGs fora do git).

## Arquivos
- `css/style.css`: seção 31 nova no fim (faixa de avisos, região que rola, grades por faixa, faixa do agente, vitais, Perícias, Central, Arquivo, dica, toque); consultas de desktop `min-width: 1280px` → `1024px` e `max-width: 1279px` → `1023px` no arquivo todo; chave de `@media (max-width: 719px)` de `.livro-abas` fechada.
- `index.html`: `#faixa-avisos` envolve `#avisos-app`; `#app-rolagem` envolve `<main>` e o rodapé; Novo turno e "Morrendo n/3" no trilho; rótulo longo "PE no turno"; `id`/`role="tabpanel"` em `.zona--per`; classe `zona` em `#pagina-rolagens`; `data-dica` nos dois lápis (sai o `title`); Ajuda de teclado (1–9).
- `js/ui-paginas.js`: `LARGURA_COMPUTADOR = 1024` + consultas de 1280 e 1600, `temAba()`/`ehFixa()`, tecla 1–9 leva o foco à coluna, `data-acima`/`data-rola` (sombra de continuação).
- `js/ui-app.js`: faixa de avisos (um aviso por vez; com ação só cede a outro com ação, o coberto espera a vez); status de salvamento muda da barra para a faixa em ≥1024 (e volta abaixo); rolagem da região volta ao topo na troca de tela.
- `js/ui-dossie.js`: Tab no menu Ações devolve o foco ao botão (`fecharMenu(true)`); "Morrendo n/3" no PV do trilho.
- `js/tests-etapa10.js` (fora da lista do brief, ver DECISOES): 3 expectativas (9/7/8 abas no DOM; Rolagens como coluna não conta como página trocada; sem "Voltar" em ≥1600). 653 testes, 0 falhas em 1280×800, 1024×768, 390×844 e 1600×900 (etapa 02: 652).
- `css/print.css`: `.faixa-avisos` some no papel. `DESIGN.md`: layout do desktop. `docs/redesign/DECISOES.md`: 8 linhas. Sem diff: `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js`.

## Medidas (capturar.mjs, escuro, 14 telas por tamanho)
| viewport | overflow | sobreposição | colunas | conteúdo livre (mín.) | aviso (1)/(2) |
|---|---|---|---|---|---|
| 1024×768 | 0 | 0 | 2 | 61,3% | contido / dy 0 dh 0 |
| 1280×800 | 0 | 0 | 3 | 56,5% | idem |
| 1440×900 | 0 | 0 | 3 | 65,3% | idem |
| 1600×900 | 0 | 0 | 4 | 61,3% | idem |
| 1920×1080 | 0 | 0 | 4 | 67,8% | idem |
| 2560×1440 | 0 | 0 | 4 | 75,8% | idem |
- Largura máxima em 2560: ficha de 432 a 2128 px (1760 com margens); Central e Arquivo seguem em 1440.
- Faixa de avisos: 36 px (44 com `pointer: coarse`, medido com `hasTouch`). Conteúdo livre pela soma literal de C.4 (incluindo Último resultado e abas): 1024×768 = 55,3%; com toque = 51% (a ferramenta mede 64%, só presos fixos/sticky mais o que fica acima da coluna).
- Faixa do agente em 1440: de y 65 a 198 (etapa 01: ≈205).
- A.10 (`--etapa 03`): 121/132 alcançadas, 0 fora da meta; nenhuma função piorou contra a etapa 02 (as 6 "pior que hoje" são as mesmas da 02); Jogo 11 e 23 e Preparação 19 dentro da meta no desktop.
- `ida-e-volta.mjs`: 0 diferenças. `impressao.mjs --comparar`: as mesmas 3 diferenças esperadas da 02 (`secao-cena` oculta no papel; "Cálculo da defesa"). `contar-literais.mjs`: 0 em todas as categorias.
- Comparação com `etapa-02/t1` em 360×740, 390×844 e 768×1024: nenhuma mudança de posição, tamanho ou alvo; só nomes de seção (`.zona[Perícias]` → `#pagina-pericias`, `#pagina-rolagens~1`) e `#dialogo-ajuda` a 768 (texto novo da Ajuda).

## Item 10 (chave de `@media` sem fechamento)
Fechada. As regras que ficavam presas (`.vital__turno`, `.secao__cabecalho--testes`, `.testes__desloc`) passaram a valer em ≤719 px (como já valiam) e em ≥1024 px (C.2); ficam fora de 720–1023 px para o tablet não mudar. Efeito no celular e no tablet: nenhum medido.

## Dívidas fechadas
Cartão do Arquivo (rodapé de uma linha e "ORIGEM · TRILHA" inteiro a 1440); Tab no menu Ações; altura da faixa do agente; Ajuda de teclado (1–9); status à esquerda durante o aviso no desktop; chave do `@media`.

## Pendências (para o revisor)
- NEX −/+ só na regra NEX e Experiência (select de passos de 5 não aceita ±1 sem handler novo).
- Dica (B.9.14) só nos dois lápis e sem o Esc (precisa de JS); `title` dos demais botões de ícone fica.
- Conteúdo livre com toque (literal) 51% em 1024×768; a faixa do agente com três botões de 44 px empilhados custa ~25 px.
- Faixa do agente em 1280–1439 usa 3 linhas (≈ y 240).
- Esc para fechar a dica, "Abrir" do cartão como rótulo de CSS sobre o link do nome e o `title` de Duplicar/Exportar/Excluir como rótulo visível: ver DECISOES.
