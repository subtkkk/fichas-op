# Etapa 02 · verificação (tentativa única) · commits 2ff8766, 92bc205 · base c46390f
Chromium 158, axe 4.14.1, servidor local 8765 (sem Worker: `/api/eu` 404). Capturas: 233 essencial/escuro + 38 (320x568, 430x932) + 66 (390x844 e 1440x900, claro e contraste, principais) = 337 PNG.
Ferramenta: `capturar.mjs` ganhou telas menu-acoes-ficha, ir-para, ir-para-busca-pdf, ficha-combatente-combate-cena (menu primeiro, seletor antigo como alternativa em compartilhar, fontes-ficha, tema-ficha); `ir-para.mjs` novo. checks.json sem mudança de formato.

## Testes
- OP.runTests (checks.json): 652/652, 0 falhas (baseline 652/0). Sem build/lint no projeto.
## A.10 (`a10.md`, `a10.json`; `a10-futuras/` = --com-futuras, sem diferença)
- 121/132 alcançadas; fora da meta 0; pior que hoje 0. 11 não alcançadas (sem Worker): rara-18, 19, 20 (D e M), prep-8, prep-9 (D e M), jogo-23/M.
- jogo-23/M: "não alcançada" no t1 e na baseline (a baseline também não a alcança no celular; a tabela mostra `X (0)`).
- Meta da etapa: jogo-9 D0/M2, jogo-10 D0/M2 (meta 1; M só no desktop, ok), jogo-11 D0/M1, prep-20 D1/M1 (meta 2), raras 1-17 e 21 entre 0 e 2 toques (meta 3). Raras 18-20 não medidas (Worker).
- Contra a baseline mudaram: jogo-11 D 1->0, M 2->1; rara-6/7/8 D e M 1->2 (meta 3); jogo-9/10 M 2 (só some a rolagem +r); jogo-12 D, jogo-17/18 M, rara-2 M ganharam +r. Nenhuma passou de "hoje" além da meta.
## Teclado (`a10-teclado.md`)
- Tab: foco visível 40/40; 5 passos fora da tela. Sobre: Enter abre, Esc fecha, foco volta ao gatilho. Ctrl K e `/` abrem Ir para (inclusive com foco em #campo-nome); `?` abre Ajuda de teclado; `[` `]` mudam página; 4-9 trocam página; 1, 2, 3 só movem o foco (button, #busca-pericias, #titulo-cena) em 1440x900.
- Sonda extra (desktop/celular): Ações da ficha abre por Enter (aria-expanded true no menu; diálogo no celular), Esc devolve foco a #botao-acoes-ficha; Ir para abre com foco em #ir-para-campo, aria-activedescendant ir-para-op-0, Esc devolve foco a #botao-ir-para. Seta baixo no menu: foco ficou em BUTTON sem id (não confirmado qual item).
## Ir para (`ir-para.json`, 21 x 2 viewports)
- Por nome: 18/21 em 1440x900 e 390x844 (posição 1 em todas as achadas). Faltam: 18 Conta (sem Worker), 19 Admin (idem), 20 Salvar uma cópia (só em ficha compartilhada).
- Por sinônimo A.6: 9/11 testados achados nos dois viewports (cor, levar, pdf, salvar, tema, atalho, tecla, livre, salvar); falham admin e administração (Conta ausente sem Worker). 10 raras sem sinônimo listado em A.6, sem teste (1, 3, 4, 6, 8, 9, 10, 11, 14, 20).
- Grupos no estado vazio (ficha): Páginas 9, Seções 15, Perícias 28, Ações 16, Dados 3, Dossiê 5.
## Medições (checks.json; comparação em `relatorio-comparacao-baseline.md`, `...-etapa01.md`)
- Overflow: 0 em todas as capturas; baseline tinha 6 px em ficha-ocultista-resumo e -rituais a 320x568, agora 0.
- Textos <12 px: 0 em todas (baseline: 197 elementos em 197 telas, todas melhoram). Campos <16 px: 55 telas melhoram, nenhuma piora (totais por viewport em checks.json).
- Alvos <24 px: 36 telas melhoram, 0 pioram. Alvos <44 px: 30 telas pioram, 6 melhoram; piora típica +2 a +3 em 1280x800 e 1440x900 (ex.: combate 119->122, nova-combate 105->108).
- Axe sérias/críticas: só label-content-name-mismatch (#trilho-agente 104, .marca 92 capturas; baseline 83 e 135). Menu Ações da ficha aberto em 1440x900: escopo body, 5 alvos <24 px e 1 violação desse tipo.
- Console: só 404 de /api/eu (337 capturas). Requisições falhas: as mesmas 337. modal-conta não abre (botão oculto sem Worker), 5 capturas.
- CLS: >0,02 só em modal-confirmar 768x1024 (0 -> 0,028); 9 melhoram. LCP mediana: 320x568 352->756 ms (pior), 4 viewports melhoram; oscilação por execução conhecida.
- fixos.rodapePct: modal-indice 768x1024 50,7->53,2; ocultista 320x568 11,2->11,4.
## Literais (`literais.json`): espaco 0, fonte 0, raio 0, sombra 0, camada 0, duracao 0, cor 0 fora dos tokens (exceções: raio 1 orgânica, sombra 12 fio).
## Ida e volta (`ida-e-volta.json`): 4 fixtures e op-backup idênticos; chaves de op_prefs iguais; 0 diferenças vs baseline.
## Impressão (`impressao-comparacao.md`): 3 diferenças, ordem de seções igual. (1) secao-cena listada como nova, oculta no papel; (2) e (3) título "Defesa e derivados" -> "Cálculo da defesa" (página 1, mesma posição).
## Seções que mudaram (baseline, tol. 4/8 px): `secao nova` #secao-cena (32) e .zona[Cena] (52); removida .zona[Ataques] (52); Identificação mais alta em 74 telas (ex.: agente 320x568 411->514 px); Atributos/Perícias deslocados (52 telas); Combate: ataques 223->397, condições 983->1155, defesa 2431->2496 (320x568); Recursos e Identidade no Agente deslocados. 1440 diferenças vs baseline, 1535 vs etapa-01/t2 (todas em seção, alvos, LCP, fixos).
## git diff --stat c46390f 92bc205 -- . ':!docs/redesign'
11 arquivos, 1240 inserções, 291 remoções: DESIGN.md 14, css/print.css 6, css/style.css 533, index.html 220, js/tests-etapa10.js 22, js/ui-aparencia.js 11, js/ui-app.js 23, js/ui-dossie.js 218, js/ui-fichas.js 4, js/ui-paginas.js 474, js/ui.js 6. Sem diff em state.js, fichas.js, storage.js, prefs.js.
