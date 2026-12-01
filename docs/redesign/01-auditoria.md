# 01 · Auditoria de UI/UX do Dossiê OP (Fase 0.3)

Autor: diretor-de-design · 2026-11-29 · base: código da `main` com o commit `fde13f8`, servido localmente (ver `DECISOES.md`).

**Evidências.** Capturas em `docs/redesign/evidencias/fase0/`, citadas só pelo nome do arquivo (`<tela>__<viewport>__<tema>.png`). Medidas de `checks.json` e `relatorio.md` da mesma pasta; a medição de overflow refeita contra a largura pedida está em `docs/redesign/evidencias/fase0-overflow/checks.json` (citada como `fase0-overflow/checks.json`). Código como `arquivo:linha` no estado atual do repositório.

**Convenções.** "Celular" = 390×844; "desktop" = 1440×900; tema escuro, salvo indicação. Severidade: **bloqueante** (impede a tarefa ou quebra a tela), **maior** (dificuldade real ou falha WCAG 2.2 AA), **menor** (atrito com caminho alternativo).

**Não verificado em tela** (sem Worker local): Conta, conteúdo protegido do livro, Compartilhar com servidor, ficha compartilhada, admin. Só Chromium. Esses itens foram avaliados pelo código e estão marcados assim no texto.

---

## 0. Resumo executivo

1. A identidade está madura e coerente (tinta e papel, ouro, três vozes tipográficas, selos d20, carimbo, faixa do inventário). O problema central é de arquitetura de uso no celular e de acabamento, não de estilo.
2. **Bloqueante:** a página Agente estoura para 500 px em todo celular; Regras opcionais, Escolher origem, Compartilhar, Fontes e Aparência abrem deslocados, com o Fechar fora da tela (P-01).
3. No celular só PV/PE/SAN, atributos e testes ficam a ≤1 toque. Ataques, condições, Descansar, Passar rodada, rituais e habilidades pedem 2 toques e rolagem; "Novo turno" mora no fim da página Rituais em qualquer largura (P-03).
4. A ficha no celular é um pager sequencial "Resumo 1/9"; a barra global é só de ícones, fica no topo e some ao rolar a ficha (P-04, P-05).
5. O que fica preso na tela passa de 25% da altura em 320 px, em paisagem e no Inventário, chegando a 53% (P-02). Tablets e notebooks até 1279 px recebem o layout de celular esticado (P-06).
6. "Regras opcionais" é um rótulo de 11 px a 70% de opacidade (3,33:1) solto no canto do cartão; não existe busca nem "Ir para" de funções (P-07, P-08).
7. Acessibilidade: label-in-name (axe sério) em 218 das 299 capturas; títulos H1 29 px, H2 95 px, H3 11 px; texto abaixo de 12 px em todas as telas (P-10 a P-13). Foco visível e contraste das cores-base estão bons.
8. Totais: 32 problemas (1 bloqueante, 14 maiores, 17 menores), 16 oportunidades sem mudança estrutural, matriz com 66 funções: 13 fora da meta de toques, 10 escondidas, nenhuma rara achável por busca.
9. Stack: HTML, CSS e JS puros, sem build, tokens de cor por tema já existentes. Riscos do redesign: testes que leem o DOM (79 consultas em `js/tests-etapa10.js`), impressão, atalhos 1–9 e `data-pagina` duplicado.
10. Apêndice A: 18 hipóteses; 12 confirmadas, 4 confirmadas em parte, 2 refutadas (seção 1.0).

**Cobertura da Seção 7:** item 1 → Anexo A; 2 → Anexo B; 3 → Anexo C; 4 → Anexo D; 5 e 6 → Anexo E; 7 → seção 1 e Anexo G; 8 → Anexo F; 9 → seção 2; 10 → seção 3.

---

## 1. Problemas

### 1.0 Hipóteses do Apêndice A

| # | Hipótese | Veredito | Evidência |
|---|---|---|---|
| H1 | Central: título ~95 px e bússola ocupam a primeira dobra; ação principal abaixo e pequena | **Confirmada em parte.** Título de 95 px confirmado; a ação fica dentro da primeira dobra em retrato (desktop y≈522 de 900; celular y≈500 de 844), mas abaixo do herói. Na central vazia o botão tem 36 px dentro do cartão de vazio. Em paisagem fica abaixo da dobra (y≈442 de 390). | `checks.json` (central-fichas 1440: H2 95 px); `central-fichas__1440x900__escuro.png`; `central-vazia__1440x900__escuro.png`; `central-fichas__844x390__escuro.png` |
| H2 | Painel "Situação do arquivo" com dados de pouco valor | **Confirmada.** "Agentes registrados" repete o contador da barra; "Armazenamento: Neste navegador" é constante; o painel abriga o único Backup da Central. | `central-fichas__1440x900__escuro.png`; `index.html:224` |
| H3 | Conta, Aparência e Sobre com o mesmo peso da navegação principal | **Confirmada (mais forte).** Aparência e Sobre são botões com borda; Central e Arquivo são texto sem caixa. Conta: não verificado em tela (oculto sem Worker, `index.html:117`). | `central-vazia__1440x900__escuro.png` |
| H4 | Backup e importar repetidos | **Confirmada.** Backup em Central, Arquivo, Sobre e faixa de falha, com três nomes; importar em Central e Arquivo, com dois nomes (P-18). | `central-fichas__1440x900`, `arquivo__1440x900`, `modal-sobre__390x844` (escuro); `index.html:130-133` |
| H5 | H1 visual ~29 px e H2 de 95 px | **Confirmada.** H1 = marca "Dossiê, fichas…" 29 px; H2 "Central de Operações" 95 px. | `checks.json` títulos de central-fichas 1440x900 |
| H6 | Vários H2/H3 com 11 px | **Confirmada.** H3 a 11 px: "Situação do arquivo", "Comece por aqui", "Condições ativas", "Itens", "Aliados", "Rivais", "Diário", títulos do diálogo Defesa; H2 "Histórico" (Rolagens) a 11 px. | `checks.json` (títulos visíveis <13 px) |
| H7 | Rótulos mono 11 px em caixa alta com espaçamento largo | **Confirmada.** `--t-rotulo` 0,6875 rem, tracking 0,06–0,26 em; 11 px em 230 capturas. | `css/style.css:392-398`; `DESIGN.md:257` |
| H8 | Ficha desktop em 3 colunas | **Confirmada** a partir de 1280 px. | `ficha-combatente-combate__1440x900__escuro.png` |
| H9 | Painel direito com 8 abas de texto pequeno | **Refutada.** São 7 abas, texto 13 px, altura 46 px. | `css/style.css:11715-11731`; `js/ui-paginas.js:21-31` |
| H10 | Vitais "—/—" até escolher a classe | **Confirmada.** No desktop só uma nota pequena embaixo; no celular há chamada "Escolha a classe para calcular os vitais". | `ficha-nova-combate__1440x900__escuro.png`; `ficha-nova-resumo__390x844__escuro.png` |
| H11 | Foco do campo de nome em azul fora da paleta | **Confirmada em parte.** No escuro o foco é ouro (`#e3c58a`); no claro e no Automático com sistema claro é azul `#1d5bbf`; no alto contraste, ciano `#4dd8ff`. | `css/style.css:136, 191, 243, 295, 675-676` |
| H12 | "Regras opcionais" como texto minúsculo solto no cabeçalho | **Confirmada** (P-07). | `ficha-combatente-combate__1440x900__escuro.png` |
| H13 | Toast cobrindo o conteúdo | **Confirmada** (P-09). | `toast-ok__1440x900__escuro.png`; `toast-ok__390x844__escuro.png` |
| H14 | Ficha mobile: resumo fixo cortando as barras de vitais | **Confirmada em parte.** Em 390 as barras aparecem inteiras; em 320 o máximo quebra de linha e o "/70" da SAN sai da tela; em paisagem as barras somem (P-15). | `ficha-ocultista-resumo__320x568__escuro.png`; `ficha-combatente-resumo__844x390__escuro.png` |
| H15 | Navegação só por ícones sem rótulo | **Confirmada** (P-05). | `central-fichas__390x844__escuro.png` |
| H16 | Pager "Resumo 1/9" pouco claro | **Confirmada** (P-04). | `ficha-combatente-resumo__390x844__escuro.png` |
| H17 | Botões de ícone pequenos | **Confirmada em parte.** Com toque, `.botao-icone` e os botões da barra têm 44 px (`css/style.css:11338-11346`), mas no celular ficam abaixo de 44 px o Fechar do aviso (32×32 px, `css/style.css:3673-3685`, P-09), os botões Escolher do seletor (96×38 px, `css/style.css:15332-15349`, P-10) e os botões Patente e Carga do Inventário (174×40, 163×40 e 96×40 px, `css/style.css:7552-7557`, P-16). Procede também para o glifo (16 px) e a falta de rótulo. | `checks.json` alvos 390x844 (`toast-ok`, `toast-erro`, `modal-seletor`, `ficha-combatente-inventario`, `ficha-especialista-inventario`) |
| H18 | 1 imagem sem `alt` | **Refutada.** `#bio-imagem` nasce `hidden` com `alt=""` e recebe "Retrato de <nome>" ao carregar. | `index.html:1114`; `js/ui-biografia.js:55-70` |

### 1.1 Bloqueante

**P-01 · bloqueante · Página Agente estoura a largura no celular e desloca os diálogos**
- Tela: ficha › Agente em 320, 360, 390 e 430 px; diálogos abertos a partir dela.
- Evidência: `checks.json` registra `janela.innerWidth` 500/501 em `ficha-combatente-agente` e `ficha-nova-agente` nos quatro viewports de celular (a viewport de layout cresceu); os PNGs têm 500–501 px de largura (`ficha-combatente-agente__390x844__escuro.png`). Diálogos deslocados com o Fechar fora da tela: `modal-regras-opcionais__390x844__escuro.png`, `modal-seletor__390x844__escuro.png`, `modal-compartilhar__390x844__escuro.png`, `modal-fontes-ficha__390x844__escuro.png`, `modal-tema-ficha__390x844__escuro.png`. Causa medida (`fase0-overflow/checks.json`, `culpados`): `div.dossie__acoes` vai de x=16 a x=500 (484 px) e `button#botao-imprimir` termina em x=500 nos quatro celulares, com excesso de 180 px em 320, 140 em 360, 111 em 390 e 70 em 430; em 320 também `button#botao-exportar-md` passa da borda (até x=359). A regra `.dossie__acoes` é `display: flex` com `gap: 6px` e sem `flex-wrap` (`css/style.css:4348-4351`), e os `.botao` têm `flex: none` e `white-space: nowrap` (`css/style.css:941-953`): a fileira Compartilhar · Exportar · Baixar .md · Imprimir/PDF (`index.html:1214-1229`) fica numa linha só, de 484 px.
- Impacto: no aparelho real a página encolhe ou rola para o lado; justo as funções de preparação e raras da ficha (regras opcionais, origem, compartilhar, fontes, tema) ficam cortadas. O check de overflow da Fase 0 marcou 0 porque comparou o documento com a viewport já alargada (registrado em `DECISOES.md`).

### 1.2 Maiores

**P-02 · maior · O que fica preso na tela passa de 25% da altura**
- Tela: ficha no celular, paisagem e tablet.
- Evidência (`checks.json`, campo `fixos`; método único: soma das alturas dos elementos presos dividida pela altura da viewport, sem contar os intervalos entre eles): faixa de vitais 114 px + "Último resultado" 52 px + dock 65 px. Em 320×568: 166 px no topo (29%) e 231 px no total (41%); no Inventário, com a faixa de patente/carga (73 px), 304 px (53,5%) e três camadas presas. Em 390×844 no Inventário: 239 px no topo (28%). Em 844×390: 135 px (35%); no Inventário 208 px (53%). Em 1024×768 no Inventário: barra 61 + vitais 141 + resultado 52 + faixa 57 + dock 65 = 376 px (49%). Capturas: `ficha-combatente-inventario__320x568__escuro.png`, `ficha-combatente-inventario__844x390__escuro.png`, `ficha-combatente-inventario__1024x768__escuro.png`.
- Impacto: na mesa, com o celular em pé, sobra metade da tela para o conteúdo; em paisagem o dock corta a lista no meio (`ficha-combatente-inventario__844x390`). O "Último resultado" vazio ocupa 52 px com o texto "Role uma perícia…" antes de qualquer rolagem.

**P-03 · maior · Ações de jogo fora do alcance de 1 toque no celular**
- Tela: ficha no celular (página inicial Resumo).
- Evidência: Rolar ataque, condições, Descansar, Passar rodada e Fim da cena ficam na página 3 (Combate), abaixo dos ataques: Descansar em y≈1018 de 2464 px (`ficha-combatente-combate__390x844__escuro.png`; `index.html:631-634`). Rituais e habilidades: 2 toques (índice + página). "Novo turno" (zera o PE do turno) está no fim da página Rituais (`index.html:971`), também no desktop e também para quem não tem rituais.
- Impacto: viola o princípio "Rápida no meio da cena" (`PRODUCT.md:56`) e a meta do PROMPT (jogo ≤1 toque). Ver matriz, seção 3.

**P-04 · maior · Ficha no celular navegada por pager sequencial "n/9"**
- Tela: ficha em ≤1279 px.
- Evidência: dock com seta, botão "Resumo 1/9" e seta (`ficha-combatente-resumo__390x844__escuro.png`; `index.html:1635-1645`); 9 páginas em fila (`js/ui-paginas.js:21-31`); a visão geral só existe na folha do índice (`modal-indice__390x844__escuro.png`); deslizar troca de página sem nenhuma indicação visual (`js/ui-paginas.js:294-301`).
- Impacto: o jogador não vê para onde vai; chegar a Rolagens pede 2 toques ou 8 avanços; o número "1/9" não diz nada sobre o conteúdo. A folha do índice é boa e fica escondida atrás do pager.

**P-05 · maior · Barra global do celular: só ícones, no topo, e some na ficha**
- Tela: todas, ≤719 px.
- Evidência: Central, Arquivo, Ficha, Aparência e Sobre só com ícone (`central-fichas__390x844__escuro.png`); na ficha a barra rola junto (`css/style.css:10090-10092`), então ir ao Arquivo ou à Aparência exige voltar ao topo. Em 320 px os botões Ficha e Aparência encostam sem espaço (`ficha-ocultista-resumo__320x568__escuro.png`).
- Impacto: destinos sem nome, fora da zona do polegar; espaçamento <8 px entre alvos em 320 px.

**P-06 · maior · 768 a 1279 px recebem o layout de celular esticado**
- Tela: ficha em tablet retrato, tablet paisagem e notebook pequeno.
- Evidência: corte único em `LARGURA_COMPUTADOR = 1280` (`js/ui-paginas.js:33`); em 1024×768, uma página por vez, dock de ~875 px de largura, d20 alinhados à esquerda deixando a direita vazia e 49% de tela presa no Inventário (`ficha-combatente-resumo__1024x768__escuro.png`, `ficha-combatente-inventario__1024x768__escuro.png`); em 768×1024 o mesmo com grandes áreas vazias (`ficha-combatente-resumo__768x1024__escuro.png`).
- Impacto: quem usa notebook de 1024–1279 px ou tablet perde a visão em colunas que o desktop tem, sem ganhar a ergonomia do celular.

**P-07 · maior · "Regras opcionais" pouco visível e com contraste insuficiente**
- Tela: ficha (cartão do agente no desktop; topo da página Agente no celular).
- Evidência: mono 11 px, `papel-3` a 70% de opacidade (`css/style.css:14240-14252`) = `#6d6a63` sobre `#14171b`, **3,33:1** (WCAG 1.4.3 pede 4,5:1); alvo de 124×15 px no desktop (`checks.json`, `button#botao-regras-opcionais`); no toque ganha 44 px de altura (`css/style.css:14276-14282`). Solto no canto superior direito (`ficha-combatente-combate__1440x900__escuro.png`). O próprio DESIGN.md manda esmaecer pela cor, não por opacidade (`DESIGN.md:319`), e documenta este rótulo como exceção (`DESIGN.md:301`).
- Impacto: uma regra que muda PE, SAN e NEX da ficha inteira fica com cara de nota de rodapé.

**P-08 · maior · Sem busca ou "Ir para" de funções; raras concentradas na página Agente**
- Tela: ficha.
- Evidência: só há buscas de conteúdo (Arquivo, perícias, habilidades, rituais, seletor). O índice lista 9 páginas, não seções nem ações (`modal-indice__390x844__escuro.png`). A página Agente junta Verificações, Compartilhar, Exportar, Baixar .md, Imprimir, Tema, Origem/classe/trilha, Alterações de NEX, Recursos e Termos da ficha (`index.html:1191-1405`), com 3 304 px de altura no celular (`ficha-combatente-agente__390x844__escuro.png`). Duplicar e Excluir ficha só existem no cartão do Arquivo (`js/ui-fichas.js:496-541`).
- Impacto: funções raras não são achadas por nome; a página "Agente" vira gaveta de tudo.

**P-09 · maior · Avisos (toasts) cobrem o conteúdo**
- Tela: todas.
- Evidência: desktop no canto inferior esquerdo, sobre Defesa e testes e Perícias (`toast-ok__1440x900__escuro.png`; `css/style.css:3582-3592`); celular acima do dock, sobre o cartão Iniciativa (`toast-ok__390x844__escuro.png`, `toast-erro__390x844__escuro.png`). Erro dura 8 s (`js/ui-app.js:25`). O Fechar do aviso (`button.aviso-app__fechar`, `js/ui-app.js:315`) mede 32×32 px também com toque (`css/style.css:3673-3685`; `checks.json`, alvos de `toast-ok` e `toast-erro` 390x844), abaixo dos 44 px da meta.
- Impacto: cobre botões de rolar durante a cena; WCAG 2.4.11 quando o foco está sob o aviso.

**P-10 · maior · Diálogos no celular em três formatos, e editores longos em cartão flutuante**
- Tela: diálogos em ≤599 px.
- Evidência: tela cheia para Descansar, Aparência, Sobre, Ajuda e Fontes (`css/style.css:11372-11384`; `modal-descansar__390x844__escuro.png`); gaveta para ajuste de vital, índice e seletor (`css/style.css:10264-10272`; `js/ui-seletor.js:24`; `modal-vital-pv__390x844__escuro.png`); cartão centrado para os demais (`modal-rd__390x844`, `modal-patente__390x844`, `modal-editar-pericias__390x844`, `modal-confirmar__390x844`, escuro). "Editar perícias" rola 28 linhas dentro do cartão, sem busca, com a caixa "Conc." de 15×15 px sem rótulo visível ao lado (28 alvos <24 px em `checks.json`, WCAG 2.5.8). Na gaveta do seletor, cada botão Escolher (`button.livro-acao--primaria`) mede 96×38 px com toque (`css/style.css:15332-15349, 15956-15959`; `checks.json` registra 61 alvos <44 px em `modal-seletor` 390x844).
- Impacto: três posições do Fechar e três comportamentos de rolagem para o mesmo tipo de tarefa; os editores mais usados na criação são os menos confortáveis.

**P-11 · maior · Hierarquia de títulos invertida**
- Tela: Central, Arquivo, ficha, diálogos.
- Evidência: H1 = marca (29 px); H2 da Central = 95 px; H3 de 11 px em rótulos de bloco; H2 "Histórico" 11 px (`checks.json`, títulos). Ver H5/H6.
- Impacto: leitor de tela navega por títulos que não batem com a hierarquia visual (WCAG 1.3.1, 2.4.6).

**P-12 · maior · Nome acessível não contém o texto visível (label-in-name)**
- Tela: 218 de 299 capturas.
- Evidência: axe `label-content-name-mismatch` (sério), 2 839 nós (`relatorio.md`). Exemplos: `.marca` mostra "Dossiê Ordem Paranormal" e se chama "Dossiê, central de operações" (`index.html:82`); `#trilho-agente` mostra "Marcos Valente · Combatente · NEX 40%" e se chama "Abrir a página Agente…" (`index.html:447`); 32 nós por captura da ficha no desktop.
- Impacto: controle por voz falha ao falar o que se vê (WCAG 2.5.3).

**P-13 · maior · Texto funcional abaixo de 12 px em todas as telas**
- Tela: todas (19/19 telas em cada viewport, `relatorio.md`).
- Evidência: rótulos mono 11 px (`css/style.css:392-398`), status e metas de lista a 11,5 px, contador de pendência do lápis a 10 px (`#pendencia-atributos`), texto do mostrador a 6,5 e 8 px (`css/style.css:5283-5294`). Caixa alta com tracking 0,2 em (`DESIGN.md:75`).
- Impacto: leitura difícil em luz baixa, que é o contexto de uso; o PROMPT fixa piso de 12 px (o DESIGN.md fixa 11 px; ver `DECISOES.md`).

**P-14 · maior · Colisões e cortes de texto no desktop**
- Tela: ficha em 1280 e 1440.
- Evidência: campo Jogador ("Fixture A" / "Quem joga") por cima do rótulo NEX, empurrado por `top: 12px` (`css/style.css:14270-14274`; `ficha-combatente-combate__1440x900__escuro.png`, `ficha-nova-combate__1440x900__escuro.png`); o rótulo "Jogador" fica oculto ≥1280 px e o placeholder vira rótulo (`css/style.css:12954-12960`, WCAG 3.3.2); "+10" sobre "2d20 maior" no cartão Fortitude (`ficha-combatente-combate__1440x900`); "CRÍTICO" sobreposto ao 14 da SAN (`ficha-ocultista-rituais__1440x900__escuro.png`); "Caçador de Re…", "Tropa de Cho…", "Fortit…" e o título "Defesa e testes" sumido em 1280 (`ficha-combatente-inventario__1280x800__escuro.png`).
- Impacto: números de jogo se misturam; o jogador não sabe o que é o campo à direita do nome.

**P-15 · maior · Vitais quebram em 320 px e perdem as barras em paisagem**
- Tela: ficha em 320×568 e 844×390.
- Evidência: máximos caem para a segunda linha e o "/70" da SAN sai 6 px da tela (`checks.json`: `innerWidth` 326 em `ficha-ocultista-resumo` e `ficha-ocultista-rituais` a 320; `ficha-ocultista-resumo__320x568__escuro.png`). Em paisagem as barras somem e "Turno 0/8" desalinha o cartão PE (`ficha-combatente-resumo__844x390__escuro.png`; o desalinhamento também em `__768x1024` e `__1024x768`).
- Impacto: a leitura principal da mesa (PV/PE/SAN) perde forma nas larguras extremas.

### 1.3 Menores

**P-16 · menor · Botões que parecem leitura** — Defesa, Esquiva, Bloqueio e RD abrem o cálculo, mas em repouso são números numa célula (a área clicável é a célula inteira via `::after`, `css/style.css:15414-15450`; `ficha-combatente-resumo__390x844__escuro.png`). Patente "Operador" e Carga "7/20" são botões com sublinhado pontilhado (`ficha-combatente-inventario__390x844__escuro.png`) e, com toque, ficam abaixo de 44 px: 174×40 e 96×40 px (163×40 a Patente da ficha especialista; `css/style.css:7552-7557`; `checks.json`, alvos de `ficha-combatente-inventario` e `ficha-especialista-inventario` 390x844). Impacto: o jogador não descobre o cálculo nem os diálogos de patente e carga. Os alvos <24 px que o `checks.json` atribui a `.derivado__abrir` são falsos positivos (ver `DECISOES.md`).

**P-17 · menor · Ícones de perícia sem texto** — capelo, cadeado, maleta e fita ao lado do nome, letras "T" e "V" e seta no atributo, explicados só no balão "Legenda" (`ficha-combatente-pericias__390x844__escuro.png`; `index.html:563`). Impacto: custo de leitura em cada linha.

**P-18 · menor · Um conceito, vários nomes** — criar: "Registrar novo agente", "Criar a primeira ficha", "Nova ficha"; backup: "Backup de todas", "Exportar backup", "Backup agora"; importar: "Importar" e "Importar .json"; "Abrir arquivo" (Central) e "Arquivo" (barra); "Agente" (página), "Identificação" (seção), "Ficha"; "Defesa e testes" (Resumo) e "Defesa e derivados" (Combate). Evidência: `central-fichas__1440x900`, `central-vazia__1440x900`, `arquivo__1440x900`, `modal-sobre__390x844` (escuro); `index.html:130-133, 741-742`. Impacto: o usuário não sabe se são a mesma ação.

**P-19 · menor · Mesmo padrão desenhado de formas diferentes** — Editar: botão de contorno em ataques e itens, link sublinhado em rituais, lápis de 16 px em atributos e perícias; Remover: X em condições e aliados, link "Remover ritual" (`ficha-combatente-combate__1440x900`, `ficha-ocultista-rituais__1440x900`, `ficha-combatente-biografia__390x844`); botões de ação em quatro cores (ouro "Rolar ataque", vermelho "Rolar dano", laranja "Usar" em `ficha-combatente-habilidades__1440x900`, contorno de ouro "Ocultismo" em rituais); a composição da Defesa aparece em `#secao-defesa` (`index.html:741-760`) e em `#dialogo-defesa` (`index.html:1911`). Impacto: inconsistência entre telas (Anexo F).

**P-20 · menor · Central pesa no herói e esconde dados** — em paisagem a ação principal fica abaixo da dobra (`central-fichas__844x390__escuro.png`); "Situação do arquivo" com dados de pouco valor (H2); no celular o Backup fica no fim da página, y≈1650 de 1840 (`central-fichas__390x844__escuro.png`); a bússola aparece pequena no celular com fichas e some na central vazia (`central-vazia__390x844__escuro.png`); Aparência e Sobre com mais peso que a navegação (H3).

**P-21 · menor · Arquivo no celular** — filtros por classe cortados ("Sobrevivente" e "Sem classe" fora da tela) sem indicação de rolagem; Duplicar, Exportar e Excluir só com ícone e iguais em repouso (o vermelho do Excluir só aparece no hover, `css/style.css:1133`; `arquivo__390x844__escuro.png`).

**P-22 · menor · Anel de foco fora da paleta nos temas claro e contraste** — `--cor-foco` azul `#1d5bbf` no claro e ciano `#4dd8ff` no contraste (`css/style.css:191, 243, 295`). O contraste do anel passa (5,55:1 no claro), mas foge da Regra do Acento Único (`DESIGN.md:233`).

**P-23 · menor · Ajuda de teclado desatualizada** — diz "no computador, as sete abas: 1 Combate … 7 Rolagens" (`index.html:2058`; `modal-ajuda-teclado__1440x900__escuro.png`); o código usa 1 Resumo … 9 Rolagens (`js/ui-paginas.js:351-357`).

**P-24 · menor · Explicações só no `title`** — 33 atributos `title` no HTML (ex.: Esquiva e Bloqueio, `index.html:520-521`) e 45 em `js/ui.js`; no toque não aparecem. O glossário "Termos da ficha" compensa, mas fica no fim da página Agente, recolhido (`index.html:1389-1391`).

**P-25 · menor · Dock fixo sem reserva de rolagem para o foco** — só há `scroll-padding-top` (`css/style.css:611`); o dock de 65 px pode cobrir o elemento focado no fim da página (WCAG 2.4.11). Avaliado pelo código; não verificado com Tab no celular.

**P-26 · menor · Movimento reduzido corta tudo para 1 ms** — `css/style.css:10365-10392`. Preserva o estado final, mas a troca de página e o resultado de rolagem perdem qualquer transição de opacidade que ajudaria a perceber a mudança.

**P-27 · menor · Status de salvamento no celular é só um ponto colorido** — texto zerado com `font-size: 0` (`css/style.css:10130-10133`); para quem vê, o estado depende só da cor (WCAG 1.4.1). A falha de gravação tem faixa própria com texto (`index.html:130-133`), o que limita o dano.

**P-28 · menor · Encostos e links pequenos** — "+ Adicionar rival" encosta no rótulo "Anotações" (`ficha-combatente-biografia__390x844__escuro.png`); "limpar" e "limpar histórico" são links de texto pequeno (`ficha-combatente-rolagens__390x844__escuro.png`).

**P-29 · menor · Ficha nova sem chamada no desktop** — o celular mostra "Escolha a classe para calcular os vitais →"; o desktop só tem uma nota pequena sob os vitais vazios (`ficha-nova-resumo__390x844__escuro.png` × `ficha-nova-combate__1440x900__escuro.png`).

**P-30 · menor · Mostrador do pentagrama (assinatura) só em telas altas** — aparece em 1920×1080 e 2560×1440; em 1440×900, 1280×800, tablet e celular vira uma fileira de d20 (`ficha-combatente-combate__1920x1080__escuro.png` × `ficha-combatente-combate__1440x900__escuro.png`).

**P-31 · menor · Mensagem do Compartilhar sem servidor** — afirma que o problema é o "arquivo aberto direto no computador" mesmo com o site servido por http sem `/api` (`js/ui-nuvem.js:74`; `modal-compartilhar__1440x900__escuro.png`). Não verificado com Worker.

**P-32 · menor · Colunas do desktop rolam por dentro sem sinal de continuação** — Perícias corta em "Investigação" e Defesa e testes em "Reflexos/Vontade", sem sombra nem indicação (`ficha-combatente-combate__1440x900__escuro.png`, `ficha-combatente-combate__1920x1080__escuro.png`; `DESIGN.md:271`).

---

## 2. Oportunidades (sem alterar a estrutura fundamental)

| ID | Oportunidade | Resolve | Base |
|---|---|---|---|
| O-01 | Escala tipográfica com piso de 12 px mantendo as três vozes: rótulo mono 12 px com tracking 0,08–0,12 em; numerais de vital maiores; Cormorant só onde há nome. | P-13, H7 | `DESIGN.md:251-265` |
| O-02 | Usar os tokens de espaço que já existem (`--e1`…`--e16`, `css/style.css:401-410`, só 25 usos contra 907 valores em px) e os raios `--raio-*`. | consistência | mapa §5.4–5.5 |
| O-03 | Um anel de foco por tema dentro da paleta (ouro no escuro, tinta-sobre-ouro ou acento escuro no claro), mantendo 3 px. | P-22, H11 | `css/style.css:675-676` |
| O-04 | Uma só apresentação de diálogo no celular: gaveta inferior com alça para curtos, tela cheia com título preso para editores e listas. A gaveta do vital já é o modelo certo. | P-10 | `modal-vital-pv__390x844__escuro.png` |
| O-05 | Um só "Editar" (contorno) e um só "Remover" (ícone de lixeira com nome acessível) em ataques, rituais, itens, aliados e condições; lápis com rótulo "Editar" ao lado. | P-19 | Anexo C |
| O-06 | Defesa, Esquiva, Bloqueio, RD, Patente e Carga com aparência de botão (borda `linha-2` e seta), sem mudar o alvo. | P-16 | `css/style.css:15414-15450` |
| O-07 | Faixa de vitais compacta numa linha por vital, com −/+ de 1 direto; "Último resultado" entra na mesma faixa ou num aviso, e não ocupa 52 px vazio. | P-02, P-15 | `checks.json` fixos |
| O-08 | Avisos acima da navegação inferior, sem cobrir ações, com pausa ao receber foco. | P-09 | `css/style.css:3582` |
| O-09 | Rótulos nas ações do cartão do Arquivo e Excluir em `perigo` em repouso. | P-21 | `arquivo__390x844__escuro.png` |
| O-10 | Um nome por conceito em todo o site (lista final na Parte A da Fase 1). | P-18 | — |
| O-11 | Versão compacta do mostrador do pentagrama para 1280–1440 px de altura média. | P-30 | `css/style.css:5270-5300` |
| O-12 | Central: herói compacto em celular e paisagem, "Situação do arquivo" como linha de rodapé, Aparência e Sobre como ações secundárias sem borda. | P-20 | `central-fichas__844x390__escuro.png` |
| O-13 | Preservar e generalizar o que já é maduro: selos d20, carimbo, etiqueta numerada, faixa do inventário, cartões de ataque em resumo, folha do índice. | identidade | Anexo D |
| O-14 | Corrigir as colisões (Jogador, testes, CRÍTICO) com quebra de linha e rótulo visível para Jogador. | P-14 | `css/style.css:14270-14274` |
| O-15 | Legenda dos ícones de perícia como texto curto nos filtros da lista. | P-17 | `index.html:563` |
| O-16 | Títulos semânticos alinhados aos visuais (H1 = título da tela; rótulos de bloco deixam de ser H3) e nomes acessíveis que começam pelo texto visível. | P-11, P-12 | `checks.json` |

---

## 3. Matriz de descoberta de funções

**Critério** (registrado em `DECISOES.md`): toques/cliques até o controle ficar na tela e operável, sem contar o acionamento. Ponto de partida: ficha aberta na página padrão (desktop: aba Combate; celular: Resumo, no topo); fora da ficha, a Central. "+r" = exige rolagem. D = desktop 1440×900; M = celular 390×844. Meta: jogo ≤1, preparação ≤2, rara ≤3 e achável por busca ou "Ir para". Hoje **nenhuma** função é achável por busca (P-08), então toda rara falha esse quesito; a coluna Meta avalia toques e visibilidade.

### 3.1 Jogo

| Função | Onde está hoje | D | M | Visibilidade | Meta | Proposta |
|---|---|---|---|---|---|---|
| Ajustar PV/PE/SAN ±1 | Trilho com −/+ de 26 px (D, `css/style.css:3893`); faixa presa abre gaveta (M) | 0 | 1 | D visível; M 1 toque | ok | M: −/+ de 1 direto na faixa; gaveta só para quantia |
| Dano/Cura por quantia, ±5, Desfazer | Diálogo/gaveta do vital (`index.html:1597`) | 1 | 1 | 1 toque | ok | manter; Desfazer também no aviso |
| Rolar atributo | d20 em Atributos | 0 | 0 | visível | ok | manter |
| Rolar Iniciativa e resistências | Defesa e testes | 0 | 0 +r | visível | ok | manter no Resumo |
| Rolar perícia | Coluna Perícias (D); página 2 (M) | 0 | 1 +r | D visível; M 1 toque | ok | Perícias como destino da navegação inferior |
| Buscar perícia, Só treinadas, Legenda | Topo de Perícias | 0 | 1 | 1 toque | ok | busca presa no topo da lista |
| Rolar ataque, dano, Crítico | Combate › Ataques | 0 | 2 | M escondida | **falha M** | Combate a 1 toque na navegação inferior |
| Condições e estados (adicionar, rodadas, remover, aplicar efeitos) | Combate, abaixo dos ataques (`index.html:626-740`) | 0 +r | 2 +r | M escondida | **falha M** | condições no topo de Combate; ativas como selo na faixa de vitais |
| Descansar | Combate › Condições (`index.html:631`) | 0 | 2 +r | M escondida | **falha M** | ação a 1 toque a partir da faixa de vitais |
| Passar rodada, Fim da cena | Combate › Condições (`index.html:633-634`) | 0 | 2 +r | M escondida | **falha M** | junto de Descansar |
| Novo turno (PE por turno) | Fim da página Rituais (`index.html:971`) | 1 +r | 2 +r | escondida | **falha D e M** | ao lado de "Turno 0/8" na faixa de vitais |
| Morrendo (turnos) | Combate, com PV 0 (`js/ui-condicoes.js:113`) | 0 +r | 2 +r | contextual | **falha M** | estado e contador na faixa de vitais |
| Conjurar ritual | Aba/página Rituais | 1 | 2 | 1/2 toques | **falha M** | destino "Poderes" (Habilidades + Rituais) a 1 toque |
| Usar habilidade | Aba/página Habilidades | 1 | 2 | 1/2 toques | **falha M** | idem |
| Último resultado | Topo do cartão direito (D); faixa presa (M) | 0 | 0 | visível | ok | manter, sem ocupar espaço vazio (O-07) |
| Histórico e detalhes da rolagem | Aba Rolagens; "Detalhes" (`js/ui.js:2359`) | 1 | 1 | 1 toque | ok | histórico em gaveta sobre a página atual |
| Dado livre e fórmula | Rolagens | 1 | 2 | 1/2 toques | **falha M** | na gaveta de rolagens |
| Modificadores do próximo teste; Poderes para o próximo teste | Rolagens (`index.html:1444`) | 1 | 2 | 1/2 toques | **falha M** | na gaveta de rolagens, com indicação ativa no resultado |
| Ver cálculo de Defesa/Esquiva/Bloqueio | Números do trilho e do Resumo (`index.html:492-521`) | 0 | 0 | **escondida** (sem aparência de botão) | falha visibilidade | O-06 |
| RD por tipo | Idem (`data-abrir-rd`) | 0 | 0 | **escondida** | falha visibilidade | O-06 |
| Quantidade de item consumível (− +) | Cartão aberto do item | 2 | 3 | escondida | **falha D e M** | −/+ na linha do item fechado |
| Abrir a ficha | Central (Continuar, Recentes), Arquivo, item "Ficha" da barra | 0 | 0 | visível | ok | manter |
| Status de salvamento | Barra (texto no D; só ponto no M) | 0 | 0 | M só cor | falha visibilidade M | texto curto no M (P-27) |
| Índice e troca de página | Abas (D); dock e folha do índice (M) | 0 | 1 | 1 toque | ok | substituir o pager (P-04) |

### 3.2 Preparação

| Função | Onde está hoje | D | M | Visibilidade | Meta | Proposta |
|---|---|---|---|---|---|---|
| Criar ficha | Central (herói/vazio) e Arquivo | 0 | 0 | visível (paisagem: abaixo da dobra) | ok | herói compacto (O-12) |
| Identificação (nome do agente e jogador) | Faixa do agente (D); topo da página Agente (M) (`index.html:328-356`) | 0 | 1 | D visível, Jogador sem rótulo visível e sobre o NEX (P-14); M 1 toque no nome da faixa de vitais (`index.html:447`) | ok | rótulo visível para Jogador (O-14) |
| Escolher origem, classe e trilha | Faixa do agente (D); página Agente (M); seletor | 0 | 1 | D visível; M 1 toque no nome da faixa | ok | chamada "Escolha a classe" também no D (P-29) |
| Editar atributos, modo livre | Lápis de 16 px com selo (`index.html:406`) | 0 | 0 | visível, pequeno | ok | lápis com rótulo |
| Editar perícias (grau, outros, concedida, bônus) | Lápis em Perícias | 0 | 1 | 1 toque | ok | busca dentro do editor (P-10) |
| Adicionar e editar ataque | Combate | 0 +r | 2 | 2 toques | ok | manter |
| Adicionar, filtrar e buscar habilidade | Habilidades | 1 | 2 | 1/2 | ok | manter |
| Escolher do livro (poderes, rituais, itens) | Diálogo Escolher (`index.html:1833`) | 1 | 2 | 1/2 | ok | não verificado em tela (conteúdo protegido) |
| Efeitos automáticos | Habilidades (`#secao-livro`, oculta sem conteúdo, `index.html:875`) | 1 | 2 | condicional | ok | não verificado em tela |
| Rituais: adicionar, filtrar, DT, afinidade | Rituais | 1 | 2 +r | 1/2 | ok | DT e afinidade no topo da página |
| Adicionar e editar item, melhorias, Modificar categoria, Quando equipado | Inventário › Editar (`js/ui-itens.js:574`) | 2 | 3 | 2/3 | **falha M** | Inventário a 1 toque; Editar abre tela cheia |
| Equipar e desequipar | Cartão aberto (`js/ui-itens.js:603`); proteção no formulário | 2 | 3 | 2/3 | **falha M** | botão Equipar na linha do item |
| Patente e crédito | Faixa do Inventário (texto pontilhado) | 1 | 2 | **escondida** (afordância) | falha visibilidade | botão com aparência de botão |
| Capacidade de carga | Faixa do Inventário ("7/20" pontilhado) | 1 | 2 | **escondida** | falha visibilidade | idem |
| Biografia: retrato, textos, aliados, rivais, diário | Biografia | 1 | 2 | 1/2 | ok | manter |
| Recursos (máximos, bônus e cálculo, perda permanente) | Agente › Recursos (`index.html:1373`) | 1 +r | 1 +r | rolagem longa | ok | acesso pela gaveta do vital |
| Progressão da classe e trilha | Agente | 1 +r | 1 +r | 1 toque | ok | manter |
| Alterações de NEX | Agente, só com a regra (`index.html:1285`) | 1 +r | 1 +r | condicional | ok | manter |
| NEX −/+ (regra NEX e Experiência) | Faixa do agente | 0 | 1 | condicional | ok | manter |
| Verificações | Topo da Agente (`index.html:1193`) | 1 | 1 | **escondida** (contagem só ali) | falha visibilidade | contagem visível no cabeçalho da ficha |
| Buscar, filtrar e ordenar fichas | Arquivo (atalho `/`) | 1 | 1 | 1 toque | ok | manter |

### 3.3 Raras

| Função | Onde está hoje | D | M | Visibilidade | Meta (toques) | Proposta |
|---|---|---|---|---|---|---|
| Regras opcionais | Rótulo no cartão do agente (D, `index.html:330`); topo da Agente (M) | 0 | 1 | **escondida** (estilo, 3,33:1) | ok; falha visibilidade | entrada rotulada no menu da ficha e no "Ir para" |
| Tema da ficha | Indicador na Agente; Aparência | 1 | 1 | 1 toque | ok | manter |
| Fontes ativas | Central (Situação) e Agente ("Fontes", `index.html:1237`) | 1 | 1 +r | 1 toque | ok | manter, no menu da ficha |
| Termos da ficha | Fim da Agente, recolhido (`index.html:1391`) | 1 +r | 1 +r | **escondida** | falha visibilidade | no menu da ficha e no "Ir para" |
| Exportar ficha (.json) | Agente; cartão do Arquivo | 1 | 1 +r | 1 toque | ok | menu da ficha |
| Baixar .md | Agente (`index.html:1222`) | 1 | 1 +r | 1 toque | ok | menu da ficha |
| Imprimir / PDF | Agente (`index.html:1226`) | 1 | 1 +r | 1 toque | ok | menu da ficha |
| Compartilhar ficha | Agente (`index.html:1215`) | 1 | 1 +r | 1 toque; diálogo deslocado no M (P-01) | ok | menu da ficha; não verificado com Worker |
| Duplicar ficha | Cartão do Arquivo | 1 | 1 (na ficha, voltar ao topo) | 1 toque | ok | também no menu da ficha |
| Excluir ficha e Desfazer | Cartão do Arquivo + aviso | 1 | 1 | 1 toque | ok | também no menu da ficha, em perigo |
| Importar .json (botão e arrastar) | Central, Arquivo; arrastar só com mouse | 0 | 0 | visível | ok | manter |
| Backup de todas | Central (Situação), Arquivo, Sobre, faixa de falha | 0 | 0 +r (y≈1650) | visível com 3 nomes | ok | um nome; Arquivo e menu de dados |
| Aparência (tema, texto, animações, som) | Barra global | 1 | 1 (só ícone; some na ficha) | 1 toque | ok | rótulo; alcançável na ficha |
| Sobre (versão, armazenamento) | Barra global | 1 | 1 | 1 toque | ok | ação secundária |
| Ajuda de teclado | Tecla `?` (`js/ui-aparencia.js:179-181`) ou Sobre › Ajuda | atalho ou 2 | 2 | **só por atalho** no uso comum | ok; falha visibilidade | botão de ajuda visível no D e no "Ir para" |
| Atalhos 1–9, `[` `]`, ←/→, `/` | Teclado (`js/ui-paginas.js:346-372`) | atalho | — | **só por atalho** | falha visibilidade | teclas listadas no "Ir para" e nas dicas das abas |
| Modo livre | Dentro dos editores (`index.html:1498, 1547`) | 1 | 1 | 1 toque | ok | manter |
| Conta (entrar, código, fichas na conta) | Barra, oculto sem Worker (`js/conta.js:49`) | 1 | 1 | não verificado em tela | ok | destino nomeado no menu secundário |
| Admin | `admin.html`, link na Conta (`js/conta.js:54`) | 2 | 2 | não verificado em tela | ok | manter |
| Ficha compartilhada: entrar, salvar cópia, sair | Faixa (`index.html:140-145`) | 0 | 0 | contextual; não verificado | ok | manter |
| Falha ao salvar → Backup agora; outra aba → Recarregar | Faixas (`index.html:130-135`) | 0 | 0 | contextual | ok | manter |

**Contagem:** 66 funções (24 de jogo, 21 de preparação, 21 raras). Fora da meta de toques: 13 (11 de jogo, 2 de preparação). Escondidas apesar de alcançáveis: 10 (Defesa, RD, Status no M, Patente, Carga, Verificações, Regras opcionais, Termos, Ajuda de teclado, Atalhos). Raras acháveis por busca: 0 de 21.

---

## 4. Stack e restrições detectadas

| Tema | Fato | Evidência |
|---|---|---|
| Stack | HTML, CSS e JavaScript puros; sem framework, bundler, build, lint ou TypeScript. Namespace global `window.OP`. | mapa §1; `README.md:153` |
| Carga | 59 `<script>` síncronos no fim do `<body>`, incluindo 5 de teste carregados em produção; `css/style.css` com 368 KB e 15 994 linhas; CSS de impressão separado (`print-base.css`, `print.css`). | `index.html:2120-2179` |
| Fontes | Locais (`fonts/*.woff2`): Cormorant Garamond, IBM Plex Sans e Mono, Sigilos de Conhecimento. | `css/style.css:31-95` |
| Tokens | Cores `--cor-*` por tema (escuro, claro, automático, alto contraste) e 6 temas elementais por ficha; `@property` para 7 variáveis; espaço `--e1`…`--e16`; raios `--raio-*`; sombras `--sombra-1..3`; durações `--dur-1..4`; sem tokens de z-index (14 valores). | `css/style.css:102-440`; mapa §5 |
| Cortes de layout | 1280 px (CSS e `js/ui-paginas.js:33`), 720/719 (CSS e `js/ui-seletor.js:24`), 1023, 599, 380, mais `pointer: coarse` e altura (520, 740, 840). | mapa §5.8 |
| Dados | `localStorage`: `op_idx_v2`, `op_f_<id>`, `op_prefs`, `op_nuvem`, legado `op_ficha_atual`; `sessionStorage` `op_voltar`; `VERSAO_MODELO = 14`; exportação `op-ficha` e `op-backup`. Inviolável. | mapa §7; `js/state.js:39` |
| Servidor | Worker Cloudflare opcional (`/api/*`, D1) para Conta, compartilhar e conteúdo protegido; sem ele o site funciona. | `wrangler.jsonc:10`; mapa §8 |
| Testes | `OP.runTests()` 652/652 aprovados na baseline; `js/tests-etapa10.js` faz 79 consultas ao DOM. | `relatorio.md`; grep em `js/tests-etapa10.js` |
| Auditorias próprias | `OP.ui.auditarLayout`, `auditarContraste`, `auditarAcessibilidade`, `auditarTitulos`, `auditarAlvosToque`. | `js/ui-auditoria.js:62-210` |
| Componentes de referência | O projeto não usa React nem Tailwind: os padrões do shadcn só entram como comportamento (ARIA, foco, teclado), reproduzidos em CSS/JS existentes. | PROMPT §3 e §6 |
| Desempenho medido | LCP máximo 1 676 ms (1280×800) e CLS máximo 0,042 (768×1024), em rede local sem limitação. | `relatorio.md` |
| Divergências de documentação | `PRODUCT.md` diz que não há backend nem contas e que o modelo não tem retrato; o código tem Worker, Conta e retrato (`js/ui-biografia.js`). `DESIGN.md` fixa rótulo mínimo de 11 px; o PROMPT fixa 12 px. `README.md:95` diz modelo 12; o código usa 14. | `PRODUCT.md:31, 49`; `DESIGN.md:257`; mapa Anexo A |
| Seção nova "Quando equipado" | Faz parte do formulário de item (`js/ui-itens.js:574-606`; `css/style.css:8336-8360`); reaproveita o desenho de "Modificar categoria". Não há captura do formulário aberto: avaliada pelo código. | commit `fde13f8` |

---

## 5. Riscos

| ID | Risco | Onde | Consequência para o redesign |
|---|---|---|---|
| R-01 | Verificação de overflow cega para viewport alargada | `tools/capturar.mjs` compara documento com `innerWidth` | P-01 passou como "0 px"; as próximas verificações precisam comparar `innerWidth` com o viewport pedido. |
| R-02 | Testes ligados ao DOM | `js/tests-etapa10.js` (79 consultas) | Mudar ids, classes ou ordem quebra testes sem quebrar o app; cada etapa roda `OP.runTests()`. |
| R-03 | `data-pagina` duplicado | `index.html:326, 1191` e `:406, 509`; `js/ui-paginas.js:171, 251` | Reordenar páginas troca o alvo de `querySelector` sem aviso. |
| R-04 | Atalhos e rotas | `js/ui-paginas.js:21-31, 346-372`; `js/ui-app.js:46-66` | Reagrupar páginas altera o significado de 1–9 e de deep links `#/ficha/<id>`. |
| R-05 | Impressão | `css/print-base.css` (90 KB), `css/print.css`; `js/ui.js:3769` | A impressão depende da estrutura da ficha; mudar a estrutura de seções exige regressão no papel. |
| R-06 | Três apresentações de diálogo e duas listas de escolha | `css/style.css:10264, 11372`; `js/ui-seletor.js` × `js/ui-livro.js:458` | Unificar o visual sem tocar a lógica exige mapear qual `<dialog>` usa cada helper (D2 do mapa). |
| R-07 | Funções sem tela nesta baseline | Conta, Compartilhar com servidor, conteúdo do livro, ficha compartilhada, admin | Ficam sem antes/depois em tela; a etapa 08 precisa de Worker local ou de revisão pelo código. |
| R-08 | Soma duplicada de proteção sem aviso | `js/ui-defesa.js:90`; `modal-defesa__390x844__escuro.png` (Colete equipado e "Proteção manual" com o mesmo nome) | Regra de cálculo, fora do escopo visual; registrar para o dono decidir. O redesign não altera a mecânica. |
| R-09 | Texto de regra exibido pela ficha | Condições ativas mostram explicações e o rótulo "Texto do livro" (`ficha-combatente-combate__390x844__escuro.png`) | O redesign não acrescenta nem reescreve esse conteúdo; só muda a apresentação. |
| R-10 | Atmosfera animada e vidro | `js/atmosfera*.js`; `backdrop-filter` na barra, no trilho e no fundo dos diálogos | Mais camadas presas e gavetas aumentam a área com blur; medir em aparelho fraco na etapa 06. |

---

## Anexo A · Inventário de telas, páginas, seções, diálogos e faixas (item 1)

**Telas (rotas hash, `js/ui-app.js:5-9`):** Central `#/central` (`central-vazia__*`, `central-fichas__*`); Arquivo `#/arquivo` (`arquivo__*`); Ficha `#/ficha/<id>` (`ficha-*`); Ficha compartilhada `#/compartilhada/<token>` (não verificado em tela).

**Barra global (`index.html:80-127`):** marca, Central, Arquivo (contador), Ficha (nome), status de salvamento, Conta (oculto sem Worker), Aparência, Sobre. **Faixas:** falha ao salvar, outra aba alterou, ficha compartilhada (`index.html:130-145`).

**Páginas da ficha (`js/ui-paginas.js:21-31`)**

| # | Página | Desktop (≥1280) | Celular/tablet (<1280) | Seções | Captura |
|---|---|---|---|---|---|
| 1 | Resumo | coluna fixa esquerda | página 1/9 | Atributos, Vitais (trilho), Defesa e testes | `ficha-combatente-resumo__390x844` |
| 2 | Perícias | coluna fixa central | página 2/9 | Perícias | `ficha-combatente-pericias__390x844` |
| 3 | Combate | aba 1 (padrão) | página 3/9 | Ataques, Condições e estados, Defesa e derivados | `ficha-combatente-combate__1440x900` |
| 4 | Habilidades | aba 2 | página 4/9 | Habilidades e poderes, Efeitos automáticos | `ficha-combatente-habilidades__1440x900` |
| 5 | Rituais | aba 3 | página 5/9 | Rituais, DT, Afinidade, Turno | `ficha-ocultista-rituais__390x844` |
| 6 | Inventário | aba 4 | página 6/9 | Faixa patente/carga, Itens (com "Quando equipado") | `ficha-combatente-inventario__390x844` |
| 7 | Biografia | aba 5 | página 7/9 | Retrato, textos, Aliados, Rivais, Anotações, Diário | `ficha-combatente-biografia__390x844` |
| 8 | Agente | aba 6 + faixa do agente no topo | página 8/9 | Verificações, ferramentas (carimbo, tema, compartilhar, exportar, .md, imprimir), Origem/classe/trilha, Alterações de NEX, Recursos, Termos | `ficha-combatente-agente__1440x900` |
| 9 | Rolagens | aba 7 | página 9/9 | Rolagens, Poderes para o próximo teste, Histórico | `ficha-combatente-rolagens__390x844` |

Seções extras: "Último resultado" (`index.html:594`), sempre presente; dock e folha do índice (celular).

**Diálogos (18 `<dialog>` + 2 painéis), apresentação no celular ≤599 px**

| Diálogo | Linha | Celular | Captura |
|---|---|---|---|
| Patente e crédito | `index.html:1027` | cartão centrado | `modal-patente__390x844` |
| Capacidade de carga | `:1065` | cartão centrado | `modal-carga__390x844` |
| Editar atributos | `:1483` | cartão centrado longo | `modal-editar-atributos__390x844` |
| Editar perícias | `:1520` | cartão centrado longo | `modal-editar-pericias__390x844` |
| Ajuste de vital (PV/PE/SAN) | `:1597` | gaveta inferior | `modal-vital-pv__390x844`, `modal-vital-san__390x844` |
| Índice da ficha | `:1649` | gaveta inferior | `modal-indice__390x844` |
| Confirmar | `:1675` | cartão centrado | `modal-confirmar__390x844` |
| Fontes | `:1691` | tela cheia | `modal-fontes__390x844`, `modal-fontes-ficha__390x844` (deslocado, P-01) |
| Aparência | `:1709` | tela cheia | `modal-aparencia__390x844`, `modal-tema-ficha__390x844` (deslocado) |
| Sobre | `:1749` | tela cheia | `modal-sobre__390x844` |
| Conta | `:1778` | cartão centrado | não verificado em tela |
| Escolher (livro) | `:1833` | cartão centrado | `modal-seletor__390x844` (deslocado) |
| Compartilhar ficha | `:1861` | cartão centrado | `modal-compartilhar__390x844` (deslocado; sem Worker) |
| Defesa, Esquiva e Bloqueio | `:1911` | cartão centrado | `modal-defesa__390x844`, `modal-esquiva__*`, `modal-bloqueio__*` |
| RD | `:1956` | cartão centrado | `modal-rd__390x844` |
| Regras opcionais | `:1980` | cartão centrado | `modal-regras-opcionais__390x844` (deslocado) |
| Ajuda de teclado | `:2045` | tela cheia | `modal-ajuda-teclado__1440x900` |
| Descansar | `:2072` | tela cheia | `modal-descansar__390x844` |
| Painel de listas (`OP.uiSeletor`) | `js/ui-seletor.js` | gaveta ≤719 px | — |
| Balão Legenda | `index.html:563` | balão | `ficha-combatente-pericias__390x844` |

**Avisos:** toasts ok/aviso/erro, até 3 (`js/ui-app.js:25-26`; `toast-ok__*`, `toast-erro__*`); anunciador oculto (`index.html:1672`).

## Anexo B · Hierarquia de navegação atual (item 2)

```
DESKTOP (≥1280)                               CELULAR (<720) / TABLET (720–1279)
Barra global (presa)                          Barra global (rola junto na ficha; só ícones <720)
├─ Central                                    ├─ Central   ├─ Arquivo   ├─ Ficha
│  ├─ Registrar novo agente · Abrir arquivo   ├─ Aparência └─ Sobre      (Conta oculta sem Worker)
│  │  · Importar .json                        Central: igual ao desktop, em uma coluna
│  ├─ Continuar de onde parou                 Arquivo: igual, filtros roláveis
│  ├─ Atualizadas recentemente                Ficha:
│  └─ Situação do arquivo (Backup, Fontes)    ├─ Faixa de vitais (presa) → gaveta do vital
├─ Arquivo                                    ├─ Último resultado (preso) → Detalhes → Rolagens
│  ├─ Nova ficha · Importar · Backup          ├─ Página atual (1 de 9, em fila)
│  ├─ Busca · filtro de classe · ordenar      │  Resumo → Perícias → Combate → Habilidades →
│  └─ Cartões (abrir, duplicar, exportar,     │  Rituais → Inventário → Biografia → Agente → Rolagens
│     excluir)                                └─ Dock (preso): ‹  "Página n/9" → folha do índice  ›
├─ Ficha (3 colunas, sem rolagem da página)
│  ├─ Faixa do agente (+ "regras opcionais")
│  ├─ Col. 1: Atributos · Vitais · Defesa e testes
│  ├─ Col. 2: Perícias
│  └─ Col. 3: Último resultado + 7 abas
│     Combate · Habilidades · Rituais · Inventário · Biografia · Agente · Rolagens
├─ Aparência (diálogo)
└─ Sobre (diálogo → Exportar backup, Ajuda de teclado)
Teclado: ? · / · 1–9 · [ ] · ←/→ · Home/End
```

Organização: as ações de jogo estão espalhadas entre Resumo, Combate, Rituais e Rolagens; as raras se acumulam em Agente; dados (backup, importar) ficam na Central, no Arquivo e no Sobre.

## Anexo C · Componentes reutilizados e duplicados (item 3)

Reutilizados de forma consistente: `.dialogo` (18 diálogos), `.botao` e variantes, `.botao-icone` com `aria-label`, `section.secao` com etiqueta, cartão de agente, cartão de item recolhível, cartões em resumo de ataque e ritual, abas com `role="tablist"` e teclado (`js/ui-paginas.js:265-282`), sprite único de ícones (31 símbolos, `index.html:44-76`).

| Duplicata | Onde | Tipo |
|---|---|---|
| Fechar no fundo do diálogo (3 cópias) | `js/ui.js:905-907, 3907-3909`; `js/ui-defesa.js:403-406` | código (D1 do mapa) |
| Abrir diálogo com e sem helper | `js/ui-aparencia.js:63-75` × 7 chamadas diretas a `showModal()` | código (D2) |
| Mensagem de aviso em diálogo (3) | `js/conta.js:42-46`; `js/ui-nuvem.js:64-67`; `js/ui.js:2757` | código (D3) |
| Lista de escolha em 2 componentes | `js/ui-seletor.js` × `js/ui-livro.js:458` | código e visual (D7) |
| X de fechar inline 17 vezes | `index.html` (D9) | código |
| Escape tratado em 4 lugares | D10 | código |
| Composição da Defesa em 2 lugares | `index.html:741-760` × `:1911` | visual (P-19) |
| Três formas de "Editar" e duas de "Remover" | P-19 | visual |
| Três apresentações de diálogo no celular | P-10 | visual |
| Dock e índice para o mesmo destino | `index.html:1635, 1649` | navegação (D12) |
| Backup em 4 pontos com 3 nomes | P-18 | conteúdo |
| Construtor de cartão por módulo (6) | D6 | código (aceitável: conteúdos diferentes) |

## Anexo D · Identidade visual (item 4)

- **Tipografia:** três vozes coerentes (Cormorant para nomes e títulos, Plex Sans para ler e agir, Plex Mono para rótulos e números), fontes locais. Problemas: rótulos de 11 px, 45 tamanhos distintos (mapa §5.3), H2 de 95 px na Central. Preservar: itálico dourado de "Operações", nome do agente em serifa, numerais mono.
- **Cor:** paleta de tinta e papel com Ouro de Arquivo como único acento fora da ficha; PV/PE/SAN fixos em todos os temas; temas elementais só dentro da ficha; claro em pergaminho (`central-vazia__1440x900__claro.png`, `ficha-combatente-combate__1440x900__claro.png`) fiel ao escuro. Contrastes-base medidos: papel-3 sobre tinta-3 5,46:1; papel-4 4,73:1; ouro sobre tinta-1 8,39:1; PV 5,09:1; SAN 7,11:1. Desvios: anel de foco azul/ciano (P-22), laranja em "Usar" e chips verde e azul nas habilidades (P-19), 11 hex fora das paletas (mapa §5.1).
- **Espaçamento:** tokens `--e*` existem e quase não são usados (O-02); densidade alta no desktop, folgada no celular.
- **Ícones:** uma família de traço fino no sprite, mais glifos de elemento preenchidos; sem emoji; ícones sem rótulo na barra do celular e nas perícias (P-05, P-17).
- **Assinaturas a preservar:** bússola da Central, selos d20, mostrador do pentagrama, carimbo "Confidencial" e código de registro, etiqueta numerada de seção, faixa do inventário, cartão "Em uso" do Arquivo, filete lateral nos testes e ataques.
- **Vidro:** só na barra, no trilho e no fundo dos diálogos, conforme `DESIGN.md:199`. Nenhum glassmorphism em conteúdo.

## Anexo E · Experiência por resolução e diferenças entre celular e desktop (itens 5 e 6)

| Viewport | Layout da ficha | Destaques | Evidência |
|---|---|---|---|
| 320×568 | página única + dock | vitais quebram e SAN sai 6 px; 41–53% presos; botões da barra encostados | `ficha-ocultista-resumo__320x568`, `ficha-combatente-inventario__320x568` |
| 360×740 · 390×844 · 430×932 | página única + dock | Agente estoura para 500 px (P-01); 20–36% presos | `ficha-combatente-*__390x844` |
| 844×390 | página única + dock | barra não presa; barras de vitais somem; CTA da Central abaixo da dobra; 35–53% presos | `ficha-combatente-resumo__844x390`, `central-fichas__844x390` |
| 768×1024 | celular esticado | dock largo, áreas vazias, "Turno" desalinha PE | `ficha-combatente-resumo__768x1024` |
| 1024×768 | celular esticado | 49% presos no Inventário; d20 alinhados à esquerda | `ficha-combatente-resumo__1024x768`, `ficha-combatente-inventario__1024x768` |
| 1280×800 | 3 colunas | truncamentos; título "Defesa e testes" some | `ficha-combatente-inventario__1280x800` |
| 1440×900 | 3 colunas | colisões (P-14); mostrador em fileira | `ficha-combatente-combate__1440x900` |
| 1920×1080 · 2560×1440 | 3 colunas, largura máxima | mostrador do pentagrama aparece; margens laterais amplas, texto continua 13–14 px | `ficha-combatente-combate__1920x1080`, `__2560x1440` |

**Celular × desktop.** Desktop: tudo do Resumo e das Perícias visível ao mesmo tempo, abas para o resto, ±1 direto nos vitais, rótulos na barra, atalhos de teclado, sem rolagem da página. Celular: uma página por vez em fila, vitais presos e ajustados por gaveta, barra só de ícones que some na ficha, perícias com edição no lápis, diálogos em três formatos. O celular hoje é o desktop serializado em 9 páginas, não uma proposta própria; o que já é próprio do celular e funciona: gaveta do vital, folha do índice, linhas de perícia de 50 px, alvos de 44 px no toque (com as exceções de H17), `font-size` de 16 px nos campos (`css/style.css:11359-11368`), `inputmode` nos números, `dvh` e `safe-area` em parte (`css/style.css:617, 9989-9990, 10255-10279`). Falta `visualViewport` para o teclado virtual (grep sem ocorrências em `js/`).

## Anexo F · Consistência visual entre telas (item 8)

Consistente: paleta, três vozes, raios pequenos, botões primários em ouro, cartões de tinta, rótulos mono, claro e escuro equivalentes, Central e Arquivo sem tema elemental. Inconsistente: formas de editar e remover (P-19), cores de botão de ação (P-19), apresentação de diálogos (P-10), nomes de ações (P-18), peso de Aparência/Sobre contra a navegação (H3), bússola presente ou ausente no celular conforme o estado (P-20), afordância de botões que parecem leitura (P-16), anel de foco por tema (P-22).

## Anexo G · Checklist da Seção 10 e WCAG 2.2 AA (item 7)

| Checagem | Resultado | Evidência |
|---|---|---|
| Console e rede | Só o 404 de `/api/eu` esperado sem Worker | `relatorio.md` |
| Overflow horizontal | 0 pelo check da baseline; no check refeito contra a largura pedida, Agente estoura 70 a 180 px nos 4 celulares (P-01); real também em 320 px (P-15) | `checks.json` `innerWidth`; `fase0-overflow/checks.json` |
| Alvos <44 px no toque | Reais no celular: Fechar do aviso (32 px, P-09), Escolher do seletor (38 px, P-10), Patente e Carga (40 px, P-16) e "Conc." em Editar perícias (15 px, P-10). Caixas de seleção de 15–20 px dentro de rótulos clicáveis são aceitáveis | `checks.json` alvos 390x844 |
| Alvos <24 px (2.5.8) | Reais: "Conc." (15 px) e "regras opcionais" no desktop (15 px de altura, com espaçamento). Falsos positivos: `.derivado__abrir`, `.cartao-agente__link`, `select` de 1 px substituídos pelo seletor próprio | `css/style.css:15420-15450, 3494-3512` |
| Texto <12 px | Todas as telas (P-13) | `relatorio.md` |
| axe sério/crítico | 1 regra: label-content-name-mismatch (P-12); sem violação de contraste | `relatorio.md` |
| Contraste | Base AA; falha em "regras opcionais" 3,33:1 (P-07) | cálculo sobre `css/style.css:121-125` |
| Foco visível (2.4.7) | Anel de 2–3 px em 5 994 de 6 314 paradas de Tab (capturas no escuro); as 320 sem anel próprio são `.derivado__abrir` e `.cartao-agente__link`, que mostram o foco por `::after` e `:has()` (falsos positivos) | `checks.json` `foco`; `css/style.css:3432-3435, 15443-15450` |
| Foco não encoberto (2.4.11) | Risco com dock e toasts (P-09, P-25) | código |
| Ordem de títulos | Invertida (P-11) | `checks.json` |
| Movimento reduzido | Respeitado (corte global, P-26) | `css/style.css:10365` |
| Sticky ≤25%, ≤2 camadas | Falha em 320, paisagem, Inventário e 1024 (P-02) | `checks.json` `fixos` |
| LCP / CLS | ≤1 676 ms / ≤0,042 (local) | `relatorio.md` |
| Testes do projeto | 652/652 | `relatorio.md` |
| `lang`, `alt` | `lang="pt-BR"`; `alt` correto no retrato (H18) | `index.html:2`; `js/ui-biografia.js:63-64` |
