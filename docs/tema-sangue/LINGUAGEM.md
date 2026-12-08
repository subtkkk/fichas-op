# Tema Sangue: o pulso sob a pele

> Sangue não é só o que escorre de uma ferida. É o que pulsa dentro dela.

O tema não mostra sangue. Mostra o que o sangue faz: um tecido vivo que respira nas bordas da tela, veias que levam calor a cada batida e cicatrizes que lembram o que já custou. O conteúdo fica no centro, num respiro mais escuro e calmo. A vida está em volta dele.

## A proposta, em uma linha por ideia

| Ideia do elemento | Como aparece | Por quê |
|---|---|---|
| Vitalidade | Corações escondidos fora do centro, batendo em tum-tum | O pulso é o sinal mais direto de vida, e não precisa de líquido nenhum |
| Paixão | Calor que sobe do pé dos cartões e das veias na batida | Calor no lugar de brilho: aquece sem gritar |
| Coragem e sacrifício | Cicatrizes suturadas nas margens e na linha das seções | A cicatriz é o sacrifício que fechou; tem pontos, não ferida aberta |
| Instinto e brutalidade | Surtos raros em que o coração dispara (96 a 118 bpm) por alguns segundos | A brutalidade vem como exceção, para não cansar |
| Dor e resistência | Batidas que às vezes falham e frequência que deriva | Um corpo que aguenta não é um metrônomo |
| Vínculo e pertencimento | Veias que se ramificam de vários corações e se cruzam; o selo de pacto no dossiê (duas formas que se sobrepõem, unidas por uma veia) | O sangue liga; o pacto é a forma visual do vínculo |
| Horror orgânico | Membrana celular nas bordas, corpúsculos correndo nas veias, o tecido inchando de leve a cada batida | O incômodo vem do vivo, não do nojento |

## Paleta

O vermelho puro fica de fora. A hierarquia vai do quase-negro (fundo) ao rosa queimado (pico), e cada tom tem uma função só.

| Token | Escuro | Claro | Alto contraste | Função |
|---|---|---|---|---|
| `--tema-sangue` (Carmesim) | `#ff4a6a` | `#9c0f33` | `#ff8a99` | Acento: texto de destaque, foco, bordas ativas, onda da batida |
| `--tema-sangue-claro` (Rosa Queimado) | `#ff9aa6` | `#c8243f` | `#ffc0c8` | Só o pico: frente da onda, crítico, realce da membrana |
| `--tema-sangue-2` (Vinho) | `#6e0d1f` | `#6e0d1f` | `#ff8a99` | Corpo: superfícies tingidas, preenchimento dos botões, paredes das veias |
| `--tema-sangue-3` (Oxidado) | `#a3301f` | `#8a2a14` | `#ff8a99` | Fim de gradiente, cicatrizes, sangue velho |
| `--tema-sangue-fundo` (Quase-negro) | `#120306` | `#2a060c` | `#000000` | A carne escura do fundo e o lúmen das veias |
| `--tema-sangue-purpura` (Púrpura) | `#4b0f2e` | `#5a1238` | `#ff8a99` | Sombra fria nas bordas e na luz de cima |

Hierarquia na interface:

- **Fundo:** quase-negro com luz vinho embaixo e púrpura em cima à esquerda; o centro é mais escuro (respiro).
- **Superfícies:** grafite tingido de vinho, 91% opacas, com um calor radial que sobe do pé.
- **Texto:** o papel ganha 6 a 8% de rosa (oklab), sem perder contraste. O acento só é texto onde há ação ou estado.
- **Destaques:** carmesim. O rosa queimado fica para o que é intenso (crítico, pico da batida).
- **Interação:** botões e abas em vinho-carmesim com texto branco (contraste ≥ 4,5:1 nos dois temas), anel e calor no hover.
- **Brilho:** pouco, quente e curto. Halo denso só nos números e no crítico.

O carmesim (matiz 349°) foi escolhido para não se confundir com o vermelho-alaranjado do PV (`#e65a50`). O acento antigo (`#ec4636`) quase coincidia com ele.

## O fundo (wallpaper)

Feito em canvas (`atmosfera-sangue.js`), em duas camadas:

1. **Base pré-desenhada** (uma vez por tamanho de tela e por tema, num canvas próprio, `#atmosfera-tecido-base`): membrana celular (células em gradiente com paredes finas, que somem perto do centro), fibras em volta de cada coração, veias em repouso (parede vinho, lúmen escuro, fio de luz) e cicatrizes (tecido levantado, costura de espessura variável, pontos curvos e furos de agulha).
2. **Quadro a quadro** (no `#atmosfera-tecido`, por cima): a base escala de leve com o batimento (o tecido incha 0,7%, por `transform`, sem repintar), o calor do coração acende, a onda da batida corre pela veia e os corpúsculos correm atrás dela.

As veias nascem de 2 a 4 corações perto das bordas, com 3 ou 4 troncos cada um, curvam devagar, se ramificam até seis níveis e afinam sempre (no caminho e de pai para ramo). Quando chegam perto do respiro (a elipse central do conteúdo), desviam e param. No celular o respiro é maior, as veias são mais finas, o fundo é mais apagado e some no topo (140 px) para não cruzar o cabeçalho.

## Movimento: o tum-tum

Tudo que se move no tema segue o batimento:

- **Ritmo:** cada coração bate em pares, o primeiro forte e o segundo a 55% da força, logo depois (26 a 32% do período); a pausa é longa. A frequência deriva entre 48 e 80 bpm.
- **Irregularidade:** 4% das vezes falta o segundo tum; 3% das vezes a pausa cai pela metade; os intervalos variam a cada batida.
- **Surto (raro):** o coração dispara a 96 a 118 bpm por 4 a 8 segundos, com onda 30% mais forte, e volta ao normal.
- **A onda:** frente estreita (22 px) e cauda curta (64 px), a 300 px/s; enfraquece com a distância. Entre as batidas as veias voltam ao repouso, e é isso que faz o pulso ser lido.
- **Na interface:** o batimento aparece no hover dos botões de rolagem (tum-tum, o segundo mais fraco) e no total do resultado de uma rolagem (`sangue-batida`, 760 ms). Os botões afundam um pouco ao toque (`scale(.965)`). Nada pulsa parado.

Com "Animações: Não" ou movimento reduzido do sistema, o fundo fica num quadro parado logo depois de uma batida, e os batimentos da interface não rodam. No alto contraste o fundo some.

## Componentes

- **Cartões e painéis:** raio 14 px (e 8 px nos botões e abas), sombra quente, calor radial do pé, borda que esquenta no hover. O `::before` dos ataques é uma veia de 3 px.
- **Dossiê:** cantos assimétricos (18, 10, 20 e 12 px) e, ao fundo, a marca d'água do selo de pacto.
- **Linha das seções:** uma cicatriz suturada (máscara SVG) do rosa ao vinho, com pontos na primeira metade.
- **Botões primários e abas ativas:** gradiente vinho-carmesim, brilho de membrana por dentro e sombra de profundidade.
- **Campos:** foco com anel carmesim de 3 px a 16%.
- **Números e crítico:** sombra vinho densa; o crítico usa o rosa queimado com halo carmesim e vinho.
- **Ícone:** `ic-sangue`, uma forma orgânica com uma veia ramificada por dentro (não é gota).

## O que ficou do tema antigo

- As formas orgânicas (cantos irregulares do dossiê).
- O batimento como linguagem de movimento, agora em tum-tum de verdade.
- O papel avermelhado no tema claro (`--papel-tom: #b8261f`, 10%).

## O que o tema evita

Escorridos, gotas soltas, respingos, carne explícita, vermelho puro em tudo, brilho em excesso, animação agressiva constante e cara de Halloween. Se um efeito novo precisar de líquido para ser entendido, ele está no tema errado.

## Onde está no código

| O quê | Onde |
|---|---|
| Simulação e desenho do tecido | `js/atmosfera-sangue.js` (`criarTecido` é pura e testável; `criar` desenha) |
| Canvas | `index.html`, `#atmosfera-tecido-base` (parte parada) e `#atmosfera-tecido` (o que se move) |
| Paleta | `css/style.css`, `--tema-sangue*` em `:root`, no tema claro (duas vezes) e no alto contraste |
| Mapeamento do tema | `css/style.css`, `[data-elemento="sangue"]` |
| Luz do fundo | `css/style.css`, `.atmosfera[data-elemento="sangue"] .atmosfera__detalhe` |
| Componentes | `css/style.css`, bloco "o pulso sob a pele" |
| Testes | `js/tests-atmosfera.js`, testes "Sangue · …" |

Custo: a simulação gasta até 0,63 ms por quadro a 1440×900. Separar a parte parada num canvas próprio cortou o trabalho de pintura pela metade (a cópia da base a cada quadro era o que mais pesava). A onda é desenhada em traços agrupados por espessura, e o núcleo rosa só aparece no nível mais alto.

## Para criar um efeito novo do tema

1. Ele precisa seguir o batimento (acontecer na batida ou entre elas), não um relógio próprio.
2. Use o vinho para o corpo e o carmesim para o destaque; o rosa queimado só no pico.
3. Mantenha o centro livre: nada vivo dentro do respiro.
4. Teste com movimento reduzido (quadro parado) e no alto contraste (sem fundo).
