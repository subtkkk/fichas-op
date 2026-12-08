---
name: Dossiê
description: Fichas de Ordem Paranormal como um dossiê vivo, sóbrio e preciso, sobre tinta escura.
colors:
  ouro-de-arquivo: "#c9a45c"
  ouro-de-arquivo-claro: "#e3c58a"
  tinta-sobre-ouro: "#17120a"
  vermelho-de-carimbo: "#c94a40"
  tinta-0: "#050607"
  tinta-1: "#0a0b0d"
  tinta-2: "#0f1114"
  tinta-3: "#14171b"
  tinta-4: "#1b1e23"
  tinta-5: "#23272d"
  fundo-de-campo: "#0b0d10"
  papel: "#ece6da"
  papel-2: "#bab3a6"
  papel-3: "#938d82"
  papel-4: "#88827a"
  linha-1: "rgba(236, 230, 218, 0.07)"
  linha-2: "rgba(236, 230, 218, 0.12)"
  linha-3: "rgba(236, 230, 218, 0.22)"
  ok: "#82b38c"
  aviso: "#e2b354"
  erro: "#e86a5e"
  perigo-fundo: "#b8362d"
  pv: "#e65a50"
  pe: "#eb9b48"
  san: "#8d9ef2"
  el-sangue: "#e0473c"
  el-morte: "#a594c8"
  el-conhecimento: "#d9b35a"
  el-energia: "#b06bff"
  el-medo: "#e9e6df"
  tema-sangue: "#ff4a6a"
  tema-sangue-claro: "#ff9aa6"
  tema-sangue-vinho: "#6e0d1f"
  tema-sangue-oxidado: "#a3301f"
  tema-sangue-fundo: "#120306"
  tema-sangue-purpura: "#4b0f2e"
  tema-morte: "#ab9bd3"
  tema-conhecimento: "#e3c04e"
  tema-energia: "#b571ff"
  tema-energia-magenta: "#ff3fcf"
  tema-energia-profundo: "#3a0f6e"
  tema-energia-nucleo: "#fbf3ff"
  tema-medo: "#ebe8e1"
typography:
  display:
    fontFamily: "Cormorant Garamond, Cormorant, Georgia, Times New Roman, serif"
    fontSize: "clamp(40px, 5vw, 72px)"
    fontWeight: 500
    lineHeight: 0.9
  headline:
    fontFamily: "Cormorant Garamond, Cormorant, Georgia, Times New Roman, serif"
    fontSize: "clamp(36px, 4vw, 56px)"
    fontWeight: 500
    lineHeight: 0.95
  title:
    fontFamily: "Cormorant Garamond, Cormorant, Georgia, Times New Roman, serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.005em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"kern\", \"liga\""
  control:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.01em"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  numeral:
    fontFamily: "IBM Plex Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
rounded:
  raio-1: "3px"
  raio-2: "6px"
  raio-3: "10px"
  raio-4: "16px"
  pilula: "999px"
  circulo: "50%"
spacing:
  e0-5: "2px"
  e1: "4px"
  e1-5: "6px"
  e2: "8px"
  e2-5: "10px"
  e3: "12px"
  e3-5: "14px"
  e4: "16px"
  e5: "20px"
  e6: "24px"
  e8: "32px"
  e10: "40px"
  e12: "48px"
  e16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ouro-de-arquivo}"
    textColor: "{colors.tinta-sobre-ouro}"
    typography: "{typography.control}"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  button-secondary:
    textColor: "{colors.papel}"
    typography: "{typography.control}"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.papel-2}"
    typography: "{typography.control}"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  button-danger:
    backgroundColor: "{colors.perigo-fundo}"
    textColor: "#fff3f1"
    typography: "{typography.control}"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  button-roll-damage:
    backgroundColor: "{colors.pv}"
    textColor: "#fff4f2"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  button-roll-damage-outline:
    backgroundColor: "transparent"
    textColor: "{colors.pv}"
    rounded: "{rounded.raio-2}"
    height: "36px"
    padding: "0 14px"
  input:
    backgroundColor: "{colors.fundo-de-campo}"
    textColor: "{colors.papel}"
    rounded: "{rounded.raio-1}"
    height: "34px"
    padding: "0 10px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.papel-3}"
    rounded: "{rounded.raio-2}"
    height: "38px"
    padding: "0 13px"
  nav-item-active:
    backgroundColor: "rgba(255, 255, 255, 0.055)"
    textColor: "{colors.papel}"
    rounded: "{rounded.raio-2}"
    height: "38px"
    padding: "0 13px"
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.papel-3}"
    rounded: "4px"
    height: "30px"
    padding: "0 12px"
  tab-active:
    backgroundColor: "{colors.ouro-de-arquivo}"
    textColor: "{colors.tinta-sobre-ouro}"
    rounded: "4px"
    height: "30px"
    padding: "0 12px"
  card-agent:
    backgroundColor: "{colors.tinta-2}"
    textColor: "{colors.papel}"
    rounded: "{rounded.raio-3}"
    padding: "12px 14px"
  panel:
    backgroundColor: "{colors.tinta-3}"
    textColor: "{colors.papel}"
    rounded: "{rounded.raio-3}"
    padding: "16px 18px"
  chip-seal:
    backgroundColor: "transparent"
    rounded: "{rounded.raio-1}"
    padding: "2px 7px"
  stamp:
    backgroundColor: "transparent"
    textColor: "{colors.vermelho-de-carimbo}"
    rounded: "3px"
    padding: "5px 9px 4px"
---

# Design System: Dossiê

## Overview

**Creative North Star: "O Dossiê Vivo"**

O site é o arquivo de papel da Ordem que ganhou tecnologia. A linguagem de documento (rótulos datilografados em caixa alta, códigos de registro, carimbos, etiquetas de pasta numeradas, monogramas) fica sobre telas de tinta escura, com controles precisos e números fáceis de ler. O papel dá a identidade; a tecnologia dá a precisão. Nenhum dos dois grita.

O clima é sóbrio e preciso. A atmosfera existe, mas como pano de fundo: luz ambiente parada, grão quase invisível (4,5% de opacidade) e escuridão profunda servem à leitura, nunca disputam com ela. A densidade é a de um instrumento: muita informação por tela, organizada por hierarquia tipográfica e por superfícies em camadas, não por cor. A cor aparece onde há ação ou estado.

A identidade tem dois registros. Fora da ficha (barra global, Central e Arquivo), vale a voz institucional: grafite e Ouro de Arquivo. Dentro da ficha, o jogador escolhe um dos cinco temas elementais (Sangue, Morte, Conhecimento, Energia, Medo) ou o neutro, e o tema troca só cor, luz e textura, mantendo a mesma estrutura. O neutro se chama "Neutro" (não "Arquivo", que é a biblioteca). No tema claro o papel não fica creme para todos: a variável `--claro` (0 no escuro e no alto contraste, 1 no claro) faz o elemento tingir o papel (`--papel-tom` e `--papel-forca` de cada tema), a luz e o fio da barra global. Só o Conhecimento segue amarelado, de propósito: Morte fica cinza-violeta, Energia violeta, Medo cinza frio e Sangue vermelho (matiz de vermelho, não de rosa; o rosado de antes era do carmesim com azul).

**Key Characteristics:**
- Tinta escura em camadas (`tinta-0` a `tinta-5`) com texto em tom de papel, nunca branco puro.
- Três vozes tipográficas: serifa editorial para nomes e títulos, sans para leitura e controles, mono para rótulos, códigos e números.
- Um único acento por contexto: Ouro de Arquivo na casca do app, a cor do tema dentro da ficha.
- Vidro fumê só nas superfícies estruturais; o conteúdo fica sobre tinta sólida.
- Cantos pequenos, de papel e metal.
- Controles de instrumento de campo: 36px no mouse, 44px no toque.

## Colors

Uma paleta de tinta e papel quase monocromática, com um acento metálico e cores funcionais que pertencem à regra do jogo.

### Primary
- **Ouro de Arquivo** (`ouro-de-arquivo`): a cor da identidade institucional. Marca o selo da barra global, o item ativo, o ponto do sobretítulo, a borda da ficha aberta no Arquivo e o anel de foco fora da ficha. Em botões principais, aparece em gradiente com o **Ouro de Arquivo Claro** (`ouro-de-arquivo-claro`), com texto em **Tinta sobre Ouro** (`tinta-sobre-ouro`). Dentro da ficha, o mesmo papel é ocupado pelo acento do tema (`--acento`); no tema neutro, o acento é o próprio Ouro de Arquivo.

### Secondary
- **Vermelho de Carimbo** (`vermelho-de-carimbo`): o carimbo do dossiê, levemente girado, e o acento secundário do tema neutro. É marca de documento, não cor de erro.

### Tertiary
Os acentos dos temas elementais, aplicados só dentro de `[data-tema]` (ficha, painel de rolagens e atmosfera):
- **Carmesim** (`tema-sangue`): vitalidade, pulso e vínculo. Puxado para o carmesim (matiz 349°) de propósito, para não se confundir com o vermelho-alaranjado de PV. **Vinho** (`tema-sangue-vinho`) dá o corpo das superfícies e dos preenchimentos; **Oxidado** (`tema-sangue-oxidado`) entra nos fins de gradiente e nas cicatrizes; **Rosa Queimado** (`tema-sangue-claro`) só no pico da batida e no crítico; **Quase-negro** (`tema-sangue-fundo`) é a carne escura do fundo; **Púrpura** (`tema-sangue-purpura`) é a sombra fria nas bordas. No claro o acento vira `#9c0f33`. A linguagem completa (tecido, veias, cicatrizes, ritmo tum-tum e componentes) está em `docs/tema-sangue/LINGUAGEM.md`.
- **Violeta Fechado** (`tema-morte`): violetas e cinzas frios, névoa.
- **Dourado Envelhecido** (`tema-conhecimento`): amarelo controlado sobre grafite, diagramas.
- **Violeta Elétrico** (`tema-energia`): caos, eletricidade e combustão. **Magenta** (`tema-energia-magenta`) nos picos, ramos e explosões; **Roxo Profundo** (`tema-energia-profundo`) na base e nos halos; **Lilás** (`acento-claro`) nos filamentos; **Núcleo** (`tema-energia-nucleo`, quase branco) só no que é intenso. Sem ciano. A linguagem completa (raio, níveis, efeitos, eventos raros e movimento) está em `docs/tema-energia/LINGUAGEM.md`.
- **Branco Pálido** (`tema-medo`): preto profundo e cinzas neutros, quase silêncio.

### Neutral
- **Tintas** (`tinta-0` a `tinta-5`): fundos e superfícies, do mais fundo ao mais alto. `tinta-1` é o fundo da página, `tinta-2` o dos cartões de agente, `tinta-3` o das superfícies da ficha.
- **Fundo de Campo** (`fundo-de-campo`): o interior de campos e passos numéricos, um tom abaixo da superfície em volta.
- **Papéis** (`papel` a `papel-4`): texto. `papel` para conteúdo e valores, `papel-2` para texto secundário, `papel-3` para rótulos e metadados, `papel-4` para o que é mais apagado (separadores, códigos, a conta dos máximos). Até `papel-4` lê em 4,5:1 sobre as superfícies. Os placeholders usam `#8a857c`.
- **Linhas** (`linha-1` a `linha-3`): bordas e divisórias translúcidas em tom de papel. `linha-1` separa, `linha-2` contorna controles, `linha-3` marca hover e caixas de seleção.
- **Estados** (`ok`, `aviso`, `erro`): validação e avisos, sempre acompanhados de texto ou ícone, com fundos translúcidos de 8% a 10%.

### Funcionais (iguais em todos os temas)
- **Recursos do agente**: PV (`pv`), PE (`pe`) e SAN (`san`) marcam barras, siglas e o filete lateral dos painéis de recurso.
- **Elementos** (`el-sangue`, `el-morte`, `el-conhecimento`, `el-energia`, `el-medo`): marcas dos rituais e do selo dos elementos na Central.

### Named Rules
**A Regra do Acento Único.** Cada contexto tem um acento só: Ouro de Arquivo na casca do app, a cor do tema dentro da ficha. Um segundo acento (`--acento-2`) aparece apenas em detalhes de textura e luz.

**A Regra dos Sinais Fixos.** PV, PE, SAN e as cores dos elementos são regra do jogo e não mudam com o tema. O jogador reconhece o recurso pela cor em qualquer tema.

**A Regra do Tema Só Visual.** Um tema troca tokens de cor, luz e textura dentro de `[data-tema]` e nada mais. Barra global, Central e Arquivo nunca mudam com ele.

### Temas do site (Etapa 10)

Os tokens acima descrevem o tema **Escuro**, que continua sendo o padrão de identidade. O site também tem **Claro**, **Alto contraste** e **Automático** (segue o sistema), escolhidos em "Aparência" e guardados no navegador. Tudo isso vive em variáveis `--cor-*` em `#rrggbb`, no começo do `css/style.css`: o CSS dos componentes não tem cor fixa, só `var(--…)` e `color-mix()` sobre elas. Os tokens desta página (tintas, papel, acento) são derivados dessas variáveis. Os temas elementais por ficha (`data-elemento`) mudam só o acento e a luz, e também têm uma versão por tema do site. O alto contraste usa fundos sólidos, bordas de 2 px e foco de 4 px. Nenhuma informação depende só de cor: estados têm texto e ícone, e avisos começam com "Aviso:".

## Typography

**Display Font:** Cormorant Garamond (com Georgia e serifas do sistema)
**Body Font:** IBM Plex Sans (com system-ui)
**Label/Mono Font:** IBM Plex Mono (com ui-monospace)

**Character:** uma serifa editorial de alto contraste para o que tem nome (agentes, seções, títulos), contra uma sans técnica e uma mono de máquina de escrever para o que é dado. O par lê como um dossiê datilografado com capa impressa.

### Hierarchy
- **Display** (500, `clamp(40px, 5vw, 72px)`, 0.9): o título da Central. Uma ocorrência por tela; o itálico da mesma família destaca uma palavra.
- **Headline** (500, `clamp(36px, 4vw, 56px)`, 0.95): o título do Arquivo. O nome do agente na capa do dossiê usa a mesma voz em 600, `clamp(28px, 3vw, 40px)`.
- **Title** (600, 30px, 1.05): títulos de seção da ficha, sempre precedidos pela etiqueta numerada da seção. Siglas de atributo e de recurso usam a mesma família em 24px.
- **Body** (400, 15px, 1.5): textos, descrições e listas. Campos (`input`, `select`, `textarea`) ficam em 16px em todas as larguras, para o iOS não aplicar zoom.
- **Control** (600, 14px): rótulos de botões, abas e navegação.
- **Label** (600, 12px, tracking 0.08em, caixa alta): rótulos de bloco, sobretítulos, códigos de registro, carimbos e selos. 12px é o piso de todo texto funcional (vale também no tamanho "Pequeno", raiz de 14px); o tracking vai de 0.02em a no máximo 0.12em conforme o espaço.
- **Numeral** (mono 600, 16px, `tabular-nums`): totais de perícia e de teste, valores numéricos editáveis e leituras de instrumento.

### Escala tipográfica (tokens `--t-*`)
Piso: todo token de texto usa `max(12px, …rem)`. Os 45 tamanhos soltos que o CSS tinha viraram 16 tokens; nenhum `font-size` literal fica fora do bloco de tokens.

| Token | Valor | Papel |
|---|---|---|
| `--t-rotulo`, `--t-micro`, `--t-rotulo-nav` | `max(12px, 0.75rem)` | rótulo mono em caixa alta; metadado em sans; rótulo da navegação inferior |
| `--t-pequeno` | `max(12px, 0.8125rem)` (13) | apoio, descrições curtas, fórmulas |
| `--t-corpo` | 0.9375rem (15) | corpo e listas |
| `--t-controle` | 0.875rem (14) | botões, abas, navegação |
| `--t-campo` | `max(16px, 1rem)` | todo input, select e textarea |
| `--t-medio`, `--t-numeral` | 1rem (16) | valor em linha; totais e valores editáveis (mono, `tabular-nums`) |
| `--t-vital` | 1.25rem (20) | PV/PE/SAN na faixa do celular (1.75rem no trilho e na gaveta, na etapa 04) |
| `--t-grande` | 1.25rem (20) | título de cartão |
| `--t-titulo-bloco` | 1.5rem (24) | H2 de zona (desktop) e de página (celular) |
| `--t-titulo` | 1.875rem (30) | H2 de seção em página larga |
| `--t-nome` | `clamp(1.75rem, 3vw, 2.5rem)` | nome do agente (H1 da ficha) |
| `--t-tela` | `clamp(2.25rem, 4vw, 3.5rem)` | H1 do Arquivo |
| `--t-display` | `clamp(2.5rem, 5vw, 4.5rem)` | H1 da Central |

`--tr-rotulo` (0.08em) é o tracking de rótulo; `--lh-corpo` 1,5 e `--lh-justo` 1,1 são as alturas de linha. A semântica dos títulos (H1, H2, H3) é da etapa 07.

### Named Rules
**A Regra das Três Vozes.** Serifa para o que tem nome, sans para ler e agir, mono para rotular e contar. Não trocar de voz dentro de um mesmo papel.

**A Regra do Rótulo de Arquivo.** Rótulo é sempre mono, caixa alta e espaçado (no máximo 0.12em), em `papel-3`, e nunca menor que 12px. Se precisa de destaque, ganha cor de acento, não tamanho.

**A Regra da Divisória.** Cada seção da ficha abre com a etiqueta de pasta numerada (o mesmo número do índice) e o título na voz da capa, em 30px (`--t-titulo`) nas páginas largas. Há mais ar acima do título do que abaixo.

## Layout

A casca do app tem largura máxima de 1440px, com margem lateral de 32px (24px abaixo de 1200px e 16px no celular). O espaçamento segue a base 4 (`e1` a `e16`).

**Ficha no computador (≥ 1024px; etapa 03):** a ficha ocupa `100dvh` menos a barra (56px) e a faixa de avisos (36px; 44px com `pointer: coarse`), sem rolagem da página; cada coluna rola por dentro, com esmaecido de continuação no topo e no pé. Largura máxima 1760px, centralizada (Central e Arquivo seguem em 1440px). A grade muda por faixa: **1024–1279** duas colunas (`minmax(320px, .9fr) minmax(0, 1.6fr)`: A = Resumo; B = Último resultado + abas Agente, Perícias, Habilidades, Rituais, Inventário, Combate, Biografia e Rolagens; a ordem das páginas, das abas e dos atalhos 1–9 é Agente · Resumo · Perícias · Habilidades · Rituais · Inventário · Combate · Biografia · Rolagens); **1280–1599** três (`300 · 330 · 400px`, `0,9 · 1 · 1,35fr`: A Resumo, B Perícias, C Último resultado + abas sem Perícias); **≥ 1600** quatro (`320 · 340 · 440 · 320px`: Rolagens vira a coluna D, com o Último resultado no topo, e sai das abas). A faixa do agente (identificação) cobre A e B; as ferramentas da ficha (Regras opcionais, Verificações, Ações da ficha) ficam à direita dela em coluna e, em faixas estreitas (< 790px, ou < 860px com a regra NEX e Experiência), descem para uma terceira linha; origem, classe e trilha nunca cortam o texto. Na coluna A os vitais têm −/+ de 32px (44px com toque), "PE no turno 0/8" tem **Novo turno** ao lado, o PV mostra "Morrendo n/3" no lugar da barra e, sem classe, a chamada "Escolha uma classe para calcular os vitais" ocupa o lugar dos vitais. Na coluna de Perícias o título, a busca, os filtros e o Editar ficam presos no topo da zona (`--z-preso-local`). Os cartões das zonas usam o mesmo vidro e a borda `linha-2`; o título de seção cai para 21px e some a etiqueta numerada (o papel é que guarda o editorial). Na mesa, o mostrador dos atributos encolhe (290px; 256px em telas com menos de 840px de altura) para os vitais caberem logo abaixo.

**Faixa de avisos (≥ 1024px):** superfície sólida `--tinta-2`, fio `linha-2` no alto, presa no pé da janela (`#faixa-avisos`, `--faixa-avisos-altura`: 36px, 44px com toque), sem vidro. O status de salvamento em texto ("Salvo às 12:00") fica à esquerda em repouso, em todas as telas; os avisos ocupam o resto da faixa, um por vez (um aviso com ação só é substituído por outro com ação; o coberto espera a vez). Nenhum aviso aparece fora dela. No celular e no tablet (≤ 1023px; etapa 04) a faixa é fixa, de 44px, logo acima da navegação inferior (em paisagem baixa, no pé do conteúdo, do trilho lateral até a área segura da direita) e tem o mesmo desenho: o status em duas linhas à direita e, na ficha, depois da primeira rolagem, o Último resultado (o mesmo nó `#resultado-rapido`, levado para a faixa por `js/ui-app.js`) com o botão **Histórico**, que abre a gaveta Rolagens. Um aviso por vez ocupa a faixa inteira (o resultado sai com `hidden`); o Desfazer de cada remoção continua disponível ("Desfazer (n)" com mais de um) até o fim do prazo. Ação e Fechar do aviso têm 44px.

**Cartões que abrem e fecham (Agente e Rituais):** Origem, Classe e Trilha e cada ritual seguem o padrão dos itens e das habilidades: cabeçalho que é um `button` (seta, `aria-expanded`, `aria-controls`, alvo de 44px) e conteúdo em `hidden`; estado só da tela, fechados por padrão (ritual novo e ritual em edição abrem), abertos no papel. Fechado, Origem/Classe/Trilha mostram rótulo, nome e uma linha (perícias da origem, NEX ou estágio, fonte da trilha) e o ritual mostra nome, "Elemento · círculo · custo" e o botão Ocultismo (conjurar a 1 toque). Sem Sanidade (só PV e PD), os vitais do cabeçalho preso do celular e do tablet dividem a largura em duas colunas iguais.

**Central e Arquivo (≥ 1024px):** a Central tem o herói em duas colunas (bússola de 280px) e, abaixo, uma coluna só: "Continuar de onde parou" (um cartão que vira faixa de uma linha), "Atualizadas recentemente" (a grade de cartões) e "Situação do arquivo" como rodapé com Backup de todas e Fontes (com "Última atualização", que saiu dos cartões). O Arquivo usa a grade `.grade-fichas` (2 colunas de 1024 a 1279, 3 de 1280 a 1599 e 4 a partir de 1600, quando `.arquivo` alarga para `--largura-ficha`) com os cartões enxutos e as ações como ícones na linha do nome (veja "Cartão de ficha (enxuto)").

**Até 1023px (tablet e celular; etapa 04):** uma página por vez. **Navegação inferior** (`#nav-base`, fixa, 56px + área segura, superfície sólida `tinta-2`): Central · Arquivo (com contagem) · Campanhas · Ficha · Rolagens (com o selo do último total; a forma do selo muda no crítico e na falha), ícone de 20px sobre rótulo de 12px; Campanhas só existe com o Worker; Ficha e Rolagens somem sem ficha. O **Ir para** não está mais na base: é um botão de lupa de 44px no topo (barra superior; na ficha, a linha de identidade) com o nome acessível "Ir para". Em 320px os itens dividem a largura pelo texto (`flex: 1 1 auto`), para "Campanhas" caber inteiro a 12px sem encolher a fonte nem o alvo (44px). Em paisagem baixa (altura ≤ 500) vira **trilho lateral** de 72px. A barra superior mostra a marca e, à direita, o botão **Conta** (ícone de 44px, só com o Worker) ao lado da lupa do Ir para (Central, Arquivo e Campanhas), e rola; na ficha, a **linha de identidade** (monograma, nome, "Classe · NEX n%", Verificações e Ações da ficha) rola com a página. O **cabeçalho preso** tem no máximo duas camadas: vitais PV · PE · SAN (botão do valor, que abre a gaveta, e − / + de 44px com 8px entre eles; forma compacta de uma linha de 52px, sem − / +, com altura visível menor que 592 ou largura menor que 360; − / + ao lado do valor no tablet e em paisagem; Morrendo no lugar da barra do PV) e a **faixa de abas** de 44px (Agente … Biografia, rolável, com a ativa sempre na vista). O pager "n/9", as setas e o `dock` saíram: a troca é pelas abas, por `[` e `]`, pelas teclas 1–8 e, opcionalmente, deslizando mais de 90px. A base (faixa de avisos + navegação + área segura) é o `scroll-padding-bottom`; o cabeçalho é o `scroll-padding-top`. Com o teclado virtual aberto num campo da página (`html[data-teclado="aberto"]`, por `visualViewport`), a base sai e o cabeçalho solta as duas camadas; `--vv-altura` e `--vv-topo` limitam só as gavetas e telas cheias.

**Até 719px (celular):** cada perícia é uma linha de 50px (nome com a sigla do atributo embaixo, grau, outros, total, rolar); a edição (grau, outros, Concedida) mora na janela do lápis. Até 380px o título da Central cai para 44px.

**Diálogos (≤ 767px de largura ou ≤ 500 de altura):** gaveta inferior (até 90% da altura, cantos de cima `--raio-4`, alça de 36×4px) para ajuste de vital, confirmar, Defesa/Esquiva/Bloqueio, RD, patente, carga, Descansar, Ações da ficha e **Rolagens** (o mesmo nó `#pagina-rolagens`, levado para `#dialogo-rolagens` enquanto está aberta); tela cheia (100dvh) para Ir para, editores, Escolher, Regras opcionais, Fontes, Aparência, Sobre, Conta, Compartilhar e Ajuda de teclado. Cabeçalho (título e Fechar de 44px, canto superior direito) e rodapé de ações presos; o corpo rola. No tablet (768–1023) são janelas centradas, exceto Ações da ficha e Rolagens, que seguem gavetas.

### Navigation
- **Barra global:** vidro fumê preso no topo (60px; 56px no celular), com o selo e o nome "Dossiê". Itens em sans 600 de 13.5px, `papel-3` em repouso. O item ativo ganha `papel`, fundo branco de 5,5% e borda `linha-1`. O contador do Arquivo é uma pílula. **Campanhas** vem entre Arquivo e Ficha, só com o Worker (esconde-se com o arquivo aberto direto). À direita: **Ir para** (lupa, texto e a dica `Ctrl K` no computador; só o ícone no celular), o status de salvamento, Aparência e Sobre.
- **Páginas da ficha:** no computador, abas no alto do cartão da direita (a marcada ganha fundo de acento e sublinhado; se não couberem, rolam e a marcada é trazida para a vista; setas, Home e End trocam de aba). Cada aba tem `aria-keyshortcuts` e a dica com o número da página (`1`–`9`). No celular e no tablet, a faixa de abas presa (camada 2 do cabeçalho), com Resumo e sem Rolagens (gaveta).
- **Ir para:** diálogo `dialogo--ir-para` (`#dialogo-paginas`) com um campo de busca (`type="search"`, APG Combobox com listbox: `role="combobox"`, `aria-activedescendant`, ↑ ↓ movem, Enter escolhe, Esc limpa e depois fecha). Sem busca, a lista vem em grupos: Páginas da ficha, Seções da ficha, Perícias, Ações da ficha, Dados e Dossiê (fora da ficha só os dois últimos). Com busca, uma lista por relevância, com o grupo à direita; a busca ignora acento e caixa e casa também os sinônimos fixos ("pdf", "papel", "vida", "dormir", "modo livre", "admin"…). Cada entrada mostra a tecla de atalho à direita no computador. Escolher uma página troca de página; uma seção troca de página, rola, põe o foco no título e o realça por 600 ms (sem realce em movimento reduzido); uma perícia abre Perícias e põe o foco no botão de rolar, sem rolar o dado; uma ação executa o handler que já existe. A contagem ("12 de 76 destinos") é um `role="status"` que se atualiza 500 ms depois da última tecla. Abaixo de 1024px sobe de baixo como gaveta; no computador é uma janela no alto.
- **Ações da ficha:** botão ao lado de "Regras opcionais" e "Verificações (n)" na identificação. Reúne Regras opcionais, Tema da ficha, Fontes, Termos da ficha, Verificações, Compartilhar ficha, Exportar ficha (.json), Baixar .md, Imprimir / PDF, Duplicar ficha e Excluir ficha (na ficha de um link: Salvar uma cópia e Sair; na de uma campanha: Voltar à campanha). A partir de 1024px é um menu sob o botão (APG Menu Button: `aria-haspopup="menu"`, `aria-expanded`, ↑ ↓ Home End, Esc devolve o foco ao botão); abaixo disso, a mesma lista num diálogo (`dialogo--acoes`). Os itens são os botões que já existiam ou chamam os mesmos handlers.
- **Cena:** primeira seção de Combate (`#secao-cena`): Descansar, Passar rodada, Fim da cena e Novo turno, em linha (`role="group" aria-label="Cena"`). Não vai ao papel. O Novo turno também fica no cabeçalho de Rituais e na gaveta do PE. A ordem de Combate é Cena, Ataques, Condições e estados, Cálculo da defesa.
- **Atalhos (Ajuda de teclado):** `Ctrl K` / `⌘ K` abre o Ir para em qualquer tela, inclusive em campos; `/` vai à busca do Arquivo ou, na ficha, abre o Ir para; `?` abre a Ajuda; `1`–`9` trocam de página; `[` e `]` vão à aba anterior e à próxima; `←` `→` `Home` `End` andam entre as abas; `↑` `↓` `Enter` movem e escolhem nas listas; `Esc` fecha e devolve o foco a quem abriu.
- **Abas:** segmentos de 30px; a ativa ganha fundo de acento e texto em tinta.

### Campanhas (lista, capa e cartões)
Só tokens que já existem: Ouro de Arquivo (`--latao`), Cormorant e IBM Plex, `--tinta-*`, `--papel-*`, `--linha-*`, `--raio-*`, `--sombra-2/3`, `--anel-selecao`. Nenhum hex novo.
- **Bloco de campanha** (`li.bloco-campanha`, em `.campanhas__grade`: 1 coluna até 767, 2 de 768 a 1279, 3 a partir de 1280): a mesma casca de pasta do cartão de agente (`--tinta-2`, `linha-1`, `--raio-3`, `--sombra-2`, traço de 54×2px em `--latao` e a orelha dobrada). Banner de proporção 5:2 (`object-fit: cover`, `alt=""`) com degradê para `--tinta-2` no pé; sem banner, fundo `--tinta-3` com brilho de `--latao` a 7% e o estandarte (`ic-campanha`) em `--papel-4`. Nome em Cormorant 600 de 24px, no máximo duas linhas; o link se estende sobre o bloco. Papel: selo **MESTRE** (mono, contorno `--latao`) ou "Mestre: <nome>". Sem botão "Acessar"; o hover só sobe o bloco com `hover: hover`.
- **Capa da campanha** (`.campanha__capa`): banner de 4:1 (até 300px; 2:1 em ≤767) com degradê para `--tinta-1`; o título fica **abaixo** do banner, para o contraste não depender da imagem. Sobretítulo "Campanha" com o ponto em ouro, H1 em Cormorant 500 (`--t-tela`), linha de papel e descrição (`pre-line`, até 70ch). Ações: mestre, Editar campanha; jogador, Adicionar ficha (primário) e Sair da campanha (fantasma).
- **Painel Convite** (só o mestre; `--tinta-2`, `linha-1`, `--raio-3`): campo só de leitura em mono com Copiar, o texto de aviso e Gerar link novo (confirmação). **Visibilidade:** o interruptor `.alternar-regra` "Jogadores veem as fichas uns dos outros" (mestre) ou uma frase (jogador).
- **Cartão de ficha da campanha** (`li.cartao-agente.cartao-agente--campanha`, em `#campanha-grade.campanha__grade.grade-fichas`): o cartão enxuto (veja "Cartão de ficha (enxuto)"). Na linha da classe, o selo **Sua ficha** ou o dono (ícone `ic-conta` de 14px e o nome; "Jogador:" só em texto oculto). **Tirar da campanha** é o ícone `ic-tirar` (círculo com um traço, em `--papel-3`), só para o dono e o mestre, com confirmação. Sem data "Atualizada há …" (os cartões se atualizam a cada 15 s). O traço e a borda do monograma são sempre `--latao`: o tema elemental de outra pessoa não é conhecido.
- **Ficha aberta pela campanha:** o mecanismo da ficha compartilhada, só para ler; a faixa diz "Ficha de <dono> · <campanha>. Somente visualização." e tem **Voltar à campanha** (sem "Salvar uma cópia"); o mesmo item aparece em Ações da ficha e no Ir para. A ficha do próprio jogador que está neste navegador abre editável.
- **Adicionar ficha** (`dialogo--campanha-ficha`): gaveta em ≤767 ou altura ≤500 e janela de 560px no resto; aviso de privacidade fixo no topo; cada ficha é um botão de 52px (monograma, nome, "Classe · NEX"); "Já está na campanha" com `aria-disabled`; bloqueio com **Ligar e continuar** quando "Salvar na conta" está desligado.
- **Vocabulário (A.7):** tirar uma ficha de uma campanha é **Tirar da campanha**. "Excluir" continua reservado a apagar uma coisa inteira (ficha ou campanha).

### Card de prévia dos links
`img/card.png` (1200×630, gerado por `docs/links-curtos/tools/gerar-card.mjs`): fundo `tinta-1` com moldura de 1px em `linha-2` a 24px da borda; no centro, o selo da marca (`marca__selo`) em `ouro-de-arquivo`, "Dossiê" em Cormorant 600 de 128px (`papel`), "Fichas de Ordem Paranormal" em IBM Plex Mono 500 de 24px, caixa alta (`papel-2`), um traço de 48×2px em ouro e, no pé, "Ferramenta de fã · não oficial" em mono de 15px (`papel-4`). Cores chapadas, **sem degradê nem grão**, e tudo dentro do **quadrado central de 630px** (o WhatsApp recorta o centro na miniatura). As páginas dos links curtos usam `theme-color` `#c9a45c` (a faixa do embed no Discord); a imagem própria do card é o banner da campanha ou o retrato da ficha.

### Trilho de vitais (signature)
O painel de instrumentos da ficha: vidro fumê com um halo do acento no canto. Mostra PV, SAN e PE com barra de medida, valor e botões de ±1 e os derivados. Cada vital indica o nível (ok, baixo, crítico, zero ou indefinido); zerado, a palavra "zerado" substitui a barra. No celular, vira a faixa presa no topo.

### Mostrador de atributos (signature)
Na mesa, os atributos são só números: um d20 facetado (SVG, facetas em cinco tons do acento) com o valor em Numeral e, embaixo, a sigla numa plaqueta de acento e o nome num rótulo escuro. Ficam nas pontas de um pentagrama sobre um mostrador de instrumento (anel, marcas de grau, trilho e o centro com "TESTE · ATR d20"). Base, bônus, pontos e avisos ficam na janela do lápis de "Atributos" (mesmo desenho para "Perícias"): o lápis é só um ícone de 16px em `papel-3` ao lado do título, e um número em pílula (acento; `erro` quando passou) avisa de pontos a distribuir ou a mais. A janela tem o contador de pontos e o modo livre no topo e uma linha por atributo (sigla, Base, Bônus, total); a das perícias, os contadores, o bônus de pontos e a lista com grau, Outros, Conc. e total. Fecha com Esc e devolve o foco ao lápis.

### Ajuste de vital (signature)
Tocar na sigla e no valor de um vital abre o ajuste: no desktop, uma janela; no celular, uma gaveta presa embaixo. Valor em mono de 56px na cor do vital, botões −5, −1, +1 e +5 de 48px, "Quantia" com Dano e Cura (Gastar e Recuperar em PE; Perder e Recuperar em SAN), a linha do último ajuste com Desfazer e, no rodapé, Defesa, Deslocamento e PE por turno.

### Cartão de ficha (enxuto)
Um componente só, `criarCartaoFicha` (`js/ui-fichas.js`), para o Arquivo (`--arquivo`), a Central (`--central`, e `--continuar` no "Continuar de onde parou") e a campanha (`--campanha`). Revisto em `docs/cartoes-enxutos/PLANO.md`.
- **Anatomia:** foto (retrato da biografia ou o monograma com o selo do elemento; círculo de 56px, 48px até 767) · nome em Cormorant 600 de 20px (quebra linha, nunca reticências; vazio: "Sem nome" em itálico `papel-3`) · linha mono "CLASSE · NEX n%" com os selos (Em uso, Ilegível em `--erro`, Sua ficha) e o dono · vitais em uma linha cada (sigla na cor do vital, `atual` mono 600, `/máx` em `papel-3`, barra de 3px no pé da célula; três colunas sempre, para as barras alinharem). Saíram do cartão: registro, origem e trilha, jogador, data, Defesa e tema, a orelha, os degradês e o botão "Abrir"; a busca do Arquivo continua achando por eles.
- **Moldura:** até 767, **linhas** sem fundo, separadas por um fio `linha-1`; a partir de 768, **cartões leves** (`--tinta-2` liso, borda `linha-1`, `--raio-3`, sem sombra em repouso, traço do tema de 32×2px). Hover: `--estado-hover` na linha; `linha-3` e `--sombra-2` no cartão, sem subir. Em uso: filete de ouro à esquerda (linha) ou borda de ouro a 42% (cartão). Alto contraste: borda de 2px em `--cor-borda` e fundo `--tinta-3`.
- **Ações:** ícones de 20px sem caixa (`.botao-icone.cartao-agente__acao`), `--papel-3` em repouso e Excluir em `--erro`; alvo de 32px com mouse (≥ 1024, 4px entre) e de 44px no toque e até 1023 (8px entre). Ficam na linha do nome quando cabem (consulta de contêiner na largura do cartão) e descem para um pé à direita quando não cabem (Arquivo no celular e no tablet em retrato). O cartão inteiro é o link (`::after` estendido); os ícones ficam acima dele e o vão entre eles não abre a ficha. Excluir devolve o foco ao cartão seguinte; Duplicar, ao mesmo botão.
- **Grade** (`.grade-fichas`): 1 coluna até 767, 2 até 1279, 3 até 1599 e 4 a partir de 1600. O "Continuar" da Central tem moldura de cartão em todas as larguras e vira uma faixa de uma linha (foto, nome e classe, vitais e uma seta em ouro) a partir de 40rem de largura.

### Cartões em resumo
Ataques e rituais na mesa: o nome lê como título (o campo continua editável), uma linha de resumo em mono (dano com o tipo junto e agrupado por tipo, crítico, alcance, munição; ou elemento, execução, alcance) e os botões de rolar ou conjurar. No ataque, "Rolar ataque" é o primário (já rola o dano) e "Rolar dano" é contorno na cor do PV (`button-roll-damage-outline`; fundo `pv` a 12% no hover, borda de 2px em alto contraste); o "Rolar dano" do painel de Rolagens continua cheio. O botão "Editar" (contorno de 1px, `raio-2`) vira "Concluir" com borda de acento. Remover só aparece na edição.

### Dano extra e dano por tipo
Na edição do ataque, depois de Dano, Bônus de dano, Tipo de dano e Crítico, vem o bloco "Dano extra" (rótulo mono e a ajuda "Soma ao dano; o crítico não multiplica." em `papel-3`): uma linha por dano extra com a fórmula em mono (2fr), o tipo (3fr, "Mesmo tipo" no topo da lista) e Remover (ícone `--erro`), o erro da fórmula embaixo na largura toda; com o cartão abaixo de 340px o tipo desce para a segunda linha. "+ Dano extra" é fantasma pequeno, depois da lista, e some no limite de 10. No papel o editor some e sai a linha "Dano extra 1d6, 1d4 Perfuração". No resultado, o dano de um ataque vem abaixo do teste, depois de um fio `linha-1`, com o subtítulo mono "Dano" (e "crítico, dados do dano ×2"); com 2 ou mais tipos, cada tipo é um bloco com fundo `--estado-hover`, sem borda, `raio-2`: nome do tipo em sans 600, subtotal em mono `t-grande` à direita e os dados embaixo ("extra" marca os extras); "sem tipo" em `papel-3`. O pé soma os tipos ("Balístico 27 + Perfuração 3") e o total do dano usa `t-titulo`, para o total do ataque continuar o maior.

### Faixa do inventário (signature)
Presa no topo da página Inventário (no computador gruda no topo do cartão; no celular e no tablet, logo abaixo da faixa de vitais e do "Último resultado"). Fundo sólido (`tinta-superficie`), um fio `linha-1` embaixo e nenhuma caixa: patente e carga são texto. À esquerda, o rótulo mono "Patente", o nome em sans 600 com sublinhado pontilhado (é o botão que abre a janela de patente, PP e crédito) e os PP em mono; embaixo, um traço por categoria (I a IV): algarismo mono e um quadradinho de 6×11px por item permitido (cheio em `acento` = usado, vazio de contorno = livre, `erro` além do limite). Categoria que a patente não permite e sem itens vira só um traço. À direita, a carga: rótulo, `usados/capacidade` em mono 600 com sublinhado pontilhado (abre a janela da carga) e uma barra de 3px (`ok`; `erro` e número em `erro` quando sobrecarregado). Nada nela depende só de cor: cada categoria tem `title` e texto oculto ("Categoria II: 1 item de 2", "acima do limite"). Avisos de limite e de sobrecarga ficam logo abaixo da faixa, fora dela, para ela continuar baixa.

### Cartões de item
Cada item é um cartão recolhível (`data-modo="resumo"`, `data-aberto="sim|nao"`): seta que gira, nome, natureza em mono e as etiquetas (categoria atual, espaços, quantidade, "equipada", "aviso"); a categoria que mudou por melhoria ou modificador ganha a cor do acento. Aberto é só leitura: uma linha de dados (categoria com a conta "base I + 1 das melhorias − 1 de modificadores", espaços, Defesa, penalidade, kit), o texto do livro, a descrição, as melhorias (classe, nome, "categoria +1", efeito) e os modificadores de categoria (valor em mono com sinal e a fonte), com a quantidade (− e +) e, nas proteções, "Equipar". "Editar" (o mesmo botão de contorno dos ataques) vira "Concluir" e troca a leitura pelo formulário (`data-modo="edicao"`, contorno de acento): campos, natureza, melhorias e "Modificar categoria" (valor com − e +, fonte em texto livre e remover). Item sem nome nasce em edição. No papel a leitura some e o formulário sai completo; os modificadores saem como uma linha de texto.

### Regras opcionais
Um botão pequeno ("Regras opcionais", padrão `.botao--pequeno`) na identificação, ao lado de "Verificações (n)" e "Ações da ficha" (no computador, o grupo fica no canto superior direito da faixa do agente), com "· 1 ligada" em acento quando há regra ligada. Abre um diálogo `dialogo--regras` com uma linha por regra (caixa de seleção, nome e fonte), a tabela dos números e duas listas curtas: o que a ficha faz e o que fica por conta da mesa. A regra "Jogando sem Sanidade" esconde a SAN (`body[data-sem-sanidade="sim"]`) e troca PE por PD nos textos.

### Alterações de NEX
Seção da página Agente (antes dos recursos), só com a regra "NEX e Experiência" ligada, desenhada como o bloco "Progressão da classe": um `<details>` fechado, de consulta ("remissivo"), cujo resumo diz quantas alterações estão em vigor, a próxima (NEX e elemento) e as escolhas pendentes (em `aviso`). Aberto, de cima para baixo: o resumo de nível e NEX; as escolhas (elemento, perícias com −5, atributo do PE), cada uma só quando a alteração foi alcançada; o bloco da Energia (sorteio do 1d6, efeito e ações); e os cartões das alterações, cada um um `<details>` com o texto do livro por inteiro (narrativa em itálico, regra em texto normal) e uma caixa "O que a ficha aplica". Cartão ativo: borda de acento e "ativa"; cartão ainda não alcançado: esmaecido e fechado. Perícias e testes afetados ganham o selo "alt." (mesmo desenho do selo "cond."). O NEX (exposição) não mora no bloco: com a regra ligada, a faixa do agente mostra o nível e, ao lado dele, o NEX com os botões − e + (célula `campo--nex`; no cartão estreito do celular os dois dividem uma linha própria).

### Termos da ficha
Glossário recolhido logo depois da capa: o título em rótulo mono com uma seta desenhada em CSS, e a lista em duas colunas com o termo em acento e a explicação em `papel-2`.

### Capa do dossiê (signature)
A identificação do agente: faixa com carimbo, código de registro, indicador do tema da ficha (botão que abre a Aparência, onde o tema é escolhido). Compartilhar, exportar e imprimir moram em Ações da ficha. Depois, o monograma no selo e o nome em serifa grande. É a única tela onde o carimbo aparece.

### Dica de botão de ícone, títulos e alvos (etapa 05)
- **Dica** (`data-dica`, só no computador, ponteiro fino): aparece à esquerda do botão (nunca sobre o selo dos atributos), 400 ms depois do hover e na hora no foco por teclado; fica enquanto o ponteiro estiver sobre o botão ou sobre ela; Esc a esconde sem mover o foco (`data-dica-oculta`, volta ao sair e entrar de novo). Repete o nome acessível, por isso nenhuma informação mora só nela. As ações dos cartões de ficha (Duplicar, Exportar, Excluir, Tirar da campanha) usam a mesma dica.
- **Títulos:** um só `<h1>` por tela (Central, Arquivo, nome do agente na ficha, este escondido visualmente), os blocos em `<h2>` e os subblocos em `<h3>`, sem pular nível.
- **Nome acessível** começa pelo texto visível (ex.: "PV 31 /72, ajustar"; "AGI, atributo de Acrobacia…"); o monograma do agente é desenhado por CSS e fica fora do texto visível.
- **Alvos:** o rótulo de uma caixa de marcação, os links em seta e a carga do inventário têm no mínimo 24 px de altura (WCAG 2.5.8); no toque, 44 px onde a spec pede.
- **Fechar no fundo:** `abrirDialogo` fecha o diálogo com um toque no fundo (o gesto começa e termina fora da caixa); `data-fundo="manter"` desliga (Conta, com senha).

### Cortes (breakpoints)
Variáveis CSS não entram em `@media`: os cortes são constantes documentadas, repetidas em um só lugar no JS (`LARGURA_COMPUTADOR` em `js/ui-paginas.js`; `js/ui-seletor.js:24`). Alvo do redesign (as consultas atuais do CSS mudam nas etapas 02 a 05):

| Nome | Consulta |
|---|---|
| estreito | `(max-width: 359px)` |
| celular | `(max-width: 767px)` |
| compacto (retrato baixo) | `(max-width: 767px) and (orientation: portrait) and (max-height: 591px)` |
| baixo (paisagem) | `(max-width: 1023px) and (orientation: landscape) and (max-height: 500px)` |
| baixo compacto | `(max-width: 1023px) and (orientation: landscape) and (max-height: 367px)` |
| tablet | `(min-width: 768px) and (max-width: 1023px)` |
| desktop | `(min-width: 1024px)` |
| desktop largo | `(min-width: 1280px)` |
| amplo | `(min-width: 1600px)` |
| toque / hover | `(pointer: coarse)` / `(hover: hover)` |

## Espaçamento, raio, elevação, camadas e movimento

**Espaçamento.** Base 4: `--e0-5` (2), `--e1` (4), `--e1-5` (6), `--e2` (8, espaço mínimo entre alvos de toque), `--e2-5` (10), `--e3` (12), `--e3-5` (14), `--e4` (16), `--e5` (20), `--e6` (24), `--e8` (32), `--e10` (40), `--e12` (48), `--e16` (64). Papéis: `--gutter`, `--pad-controle` (`0 --e3-5`; pequeno `0 --e2-5`), `--pad-cartao` (`--e4`), `--gap-alvos` (`--e2`), `--gap-grupo` (`--e3`), `--gap-secao` (`--e8`). Valor literal em `px` só para bordas e fios de 1 a 2px e tamanhos de ícone; o resto arredonda para o token mais próximo (empate vai para o menor). Meio passo (`calc(var(--e0-5) * -0.5)`) é o 1px exato; deslocamentos e tamanhos acima de 64px (que não têm token) são múltiplos exatos de `--e1`, escritos `calc(N * var(--e1))`. O zero é sempre `0`.

**Raio.** `--raio-1` 3px (campos, selos, chips, barras), `--raio-2` 6px (botões, abas, navegação), `--raio-3` 10px (cartões, painéis, janelas; teto), `--raio-4` 16px (só os cantos de cima da gaveta inferior), `--raio-pilula` 999px (contadores, interruptores, medidores), `--raio-circulo` 50% (monograma, selo redondo, ponto de status), `--raio-reto` 0. A forma orgânica decorativa do tema Sangue fica como literal, e o Sangue sobe `--raio-2` para 8px e `--raio-3` para 14px (cantos mais macios, de tecido).

**Sombras e foco.** `--sombra-1` (assentada: painéis e recursos), `--sombra-2` (destacada: cartão de agente, cartão sob o cursor), `--sombra-3` (flutuante: janelas, menus, avisos), `--sombra-gaveta` (`0 -18px 44px -18px`), `--filete` (`inset 2px 0 0` em `--acento`: filete lateral de testes e ataques, assinatura), `--anel-selecao` (`0 0 0 1px` em `--acento-linha`: item escolhido, nunca foco), `--sombra-continua` (degradê de `--tinta-superficie` no topo e no pé de zona que rola). Brilho em volta de marcador e de barra não existe mais: o estado vem do texto e da cor. **Foco** é sempre `outline: var(--foco-largura) solid var(--cor-foco)` com `outline-offset: 2px` (3px, 4px no alto contraste), nunca `box-shadow`, para valer em `forced-colors`. `--cor-foco`: `#e3c58a` no escuro, `#7a5a14` no claro, `#ffd84d` no alto contraste.

**Camadas.** `--z-abaixo` −1 · `--z-elevado` 1 · `--z-preso-local` 10 (sticky dentro de zona) · `--z-cabecalho` 30 (faixa de vitais, trilho) · `--z-barra` 40 · `--z-faixa` 50 · `--z-aviso` 70 · `--z-painel` 90 (painel de lista, balões). Diálogos de `showModal()` ficam na camada superior do navegador e não usam z-index.

**Movimento.** `--dur-1` 120ms (cor, borda, fundo, foco) · `--dur-2` 200ms (entradas pequenas, troca de aba) · `--dur-3` 280ms (gaveta e janela entrando, barras de medida, resultado de rolagem; teto de 300ms) · `--dur-saida` 160ms (saídas) · `--dur-4` 600ms (só troca de tema e da luz da atmosfera) · `--dur-atmosfera` (1,1 a 2,6s: fundos animados e destaques longos). Curvas: `--curva` (estados), `--curva-saida` (entradas), `--curva-recolher` (saídas). Só `transform` e `opacity` se movem. `--dur-corte` (1ms) e `--dur-zero` servem ao corte de movimento reduzido. **Movimento reduzido** (`prefers-reduced-motion` ou `data-movimento="nao"`): nada se desloca nem escala; troca de aba, tela, gaveta, janela, aviso e resultado de rolagem fazem só um fade de `--dur-1` (`reducao-fade`), os enfeites (carimbo, pulso, giro) não rodam, a atmosfera fica parada e a `view-transition` é desligada.

**Estados.** `--superficie-elevada` (gaveta, janela, menu, cartão interno), `--estado-selecionado` (acento 14%), `--estado-hover` (texto 6%), `--estado-pressionado` (texto 10%), `--opacidade-desabilitado` 0.45 (só controles).

## Do's and Don'ts

### Do:
- **Do** usar `--acento` dentro da ficha e Ouro de Arquivo fora dela, nunca os dois disputando a mesma tela.
- **Do** manter PV, PE, SAN e as cores dos elementos idênticas em todos os temas.
- **Do** escrever rótulos em mono, caixa alta e espaçados, em `papel-3`.
- **Do** dar 44px aos controles quando o ponteiro é de toque (`pointer: coarse`).
- **Do** esmaecer pela cor (`papel-3`, `papel-4`), não por opacidade, todo texto que ainda precisa ser lido, para manter o contraste AA. Opacidade (45%) fica só para controles desabilitados.
- **Do** oferecer saída para cada preferência do sistema: movimento reduzido sem animações, transparência reduzida sem vidro e mais contraste com papéis e linhas mais fortes.

### Don't:
- **Don't** pôr `backdrop-filter` em cartões de conteúdo; vidro é só estrutura.
- **Don't** animar a atmosfera continuamente; luz e grão são estáticos. A única exceção são os fundos animados dos temas elementais (hoje Conhecimento, com sigilos subindo, Morte, com espirais pretas crescendo, Energia, com descargas entre pontos de condução, e Sangue, com o pulso dos corações correndo pelas veias, todos em canvas): só com a ficha na tela, parado com movimento reduzido e escondido no alto contraste.
- **Don't** deixar o tema elemental alcançar a barra global, a Central ou o Arquivo.
- **Don't** usar raio maior que 10px em cartões nem a pílula fora de medidores, contadores e interruptores.
- **Don't** usar branco puro para texto; o tom mais claro é `papel`.
- **Don't** fazer um controle brilhar em repouso; o brilho parado é só de leitura de instrumento e identidade.
- **Don't** usar texto menor que 12px nem tracking acima de 0.12em; campo menor que 16px.
