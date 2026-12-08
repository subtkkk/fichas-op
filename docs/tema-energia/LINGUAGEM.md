# Tema Energia: caos, eletricidade e combustão

A linguagem visual do tema Energia. Vale para tudo que pertence ao tema: o fundo animado, os detalhes da ficha, o ícone do elemento e qualquer efeito novo. Uma manifestação nova precisa parecer parte da mesma força. Se ela não usa as regras abaixo, ela pertence a outro elemento.

A ideia central: uma força sobrenatural que não consegue ficar estável. Ela se acumula, se desloca, entra em colapso e se manifesta de um jeito imprevisível. A eletricidade é a protagonista; o fogo é consequência rara.

## Paleta

| Papel | Token | Escuro | Claro | Alto contraste | Uso |
|---|---|---|---|---|---|
| Roxo profundo | `--tema-energia-3` → `--acento-3` | `#3a0f6e` | `#2e0a57` | `#d8b0ff` | Base, sombras, halos largos, borda da atmosfera, início do gradiente dos botões |
| Violeta elétrico | `--tema-energia` → `--acento` | `#b571ff` | `#6a2fb8` | `#d8b0ff` | Cor predominante: tronco dos raios, acento da ficha |
| Magenta vibrante | `--tema-energia-2` → `--acento-2` | `#ff3fcf` | `#a8157f` | `#ff9be8` | Picos de intensidade, ramos, explosões, plasma |
| Lilás luminoso | `--tema-energia-claro` → `--acento-claro` | `#dcb6ff` | `#8c52d9` | `#ecd2ff` | Bordas, filamentos, núcleo dos raios comuns |
| Branco quase puro | `--tema-energia-nucleo` → `--energia-nucleo` | `#fbf3ff` | `#2e0a57` | `#ffffff` | Núcleo dos raios intensos e pontos de saturação. No claro vira tinta (roxo profundo) |

Sem ciano e sem azul. A paleta antiga tinha ciano como segundo acento; ele saiu porque puxava o tema para a eletricidade tecnológica.

A ordem de luminosidade é sempre a mesma, de fora para dentro: halo roxo profundo → corpo violeta (ou magenta nos ramos) → núcleo lilás (comum) ou branco (intenso). No escuro a luz soma (`globalCompositeOperation: 'lighter'`); no claro é tinta sobre o papel, e o núcleo passa a ser o tom mais escuro.

## O raio

O raio é o elemento principal. Não é um zigue-zague regular.

- **Trajetória:** uma curva larga (até três ondas de frequência baixa) somada a uma aspereza fractal (deslocamento do ponto médio). A curva dá o arco voltaico que "procura caminho"; a aspereza dá a textura elétrica.
- **Espessura:** varia ao longo do caminho, em trechos de 3 a 9 pontos que alternam filamento fino e descarga grossa. Pontas soltas afinam.
- **Ramos:** saem do tronco num ângulo de 17° a 60°, magenta, mais finos (55% do tronco; ramo de ramo, 60% do ramo). Cerca de um em cada cinco ramos volta a se ligar ao tronco mais adiante, formando um laço.
- **Origem e destino:** pontos de condução que derivam pela tela e acumulam carga. Uma descarga liga dois pontos (conexão), procura caminho no vazio (ponta livre, mais ramificada) ou mira um raio ainda aceso (colisão).
- **Personalidades:**
  - *agressivo*: curto (0,2 a 0,45 s), áspero, pisca fundo e muda de caminho com frequência;
  - *sinuoso*: longo (0,7 a 1,6 s), curva larga, pouca aspereza, se contorce com o tempo;
  - *ramificado*: muitos ramos, vida média.

## Níveis

| Nível | Frequência | Visual |
|---|---|---|
| Comum | cerca de 80% | Fino, núcleo lilás, poucas faíscas, onda fraca às vezes |
| Intenso | cerca de 15% | Mais grosso, núcleo branco, onda nos dois pontos, clarão, pulsos percorrendo o tronco |
| Excepcional (sobrecarga) | cerca de 4% | O mais grosso, clarão grande, onda larga, falha de sinal e, em quase metade das vezes, combustão |

Na interface, a mesma escala: o número de um teste comum ganha o halo violeta e magenta; o crítico é a manifestação excepcional, com núcleo branco e halo maior.

## Efeitos secundários

Complementam o raio, nunca competem com ele: são sempre mais finos, mais curtos ou mais transparentes que o tronco.

- **Pulsos:** um trecho de núcleo branco que percorre o tronco da origem ao destino.
- **Faíscas:** riscos curtos (lilás, magenta ou núcleo) que saem nas pontas, nos picos de intensidade e no curto-circuito; caem um pouco e somem.
- **Ondas:** anéis que se abrem a partir dos pontos de ligação, com a borda ondulada (o espaço em volta se distorce).
- **Filamentos suspensos:** fiapos lilás que tremem perto dos pontos carregados ou ficam no ar onde a descarga passou.
- **Rastro:** quando o raio apaga, o caminho dele fica um instante marcado em violeta, como uma marca no espaço.
- **Falha de sinal:** faixas horizontais da tela duplicadas com deslocamento, por um instante. Raras, quase sempre junto de uma sobrecarga.

## Eventos raros

- **Curto-circuito** (cerca de 1 em 10 conexões): o tronco se abre no meio, solta faíscas nas duas bordas do vão e apaga de repente.
- **Colisão:** a descarga que mira outro raio explode no ponto de encontro (clarão, faíscas, onda).
- **Combustão violeta** (cerca de 7% das descargas, nunca sozinha): línguas de plasma que sobem de um ponto de colapso, com a base clara, o meio magenta e a ponta violeta que some. Elas ondulam mais na ponta e duram menos de um segundo e meio. Só nascem de uma sobrecarga, de uma colisão ou de um curto. Nunca há fogo laranja ou amarelo.

## Movimento

Nada é cíclico. A carga dos pontos sobe num ritmo sorteado, multiplicado por uma "tempestade" feita de senos de períodos incomensuráveis e rajadas aleatórias: há momentos calmos e surtos. A intensidade de cada raio salta para um valor novo a intervalos de 18 a 75 ms e às vezes quase apaga e volta. Um raio pode mudar de caminho no meio da vida (reacender).

Na interface, o movimento é curto e só acontece em resposta a um gesto:

- botão de rolar, no hover: `energia-tremor`, um tremor irregular de 380 ms (opacidade e deslocamento de meio pixel);
- total de uma rolagem, ao aparecer: `energia-acender`, que pisca, falha e firma em 560 ms.

Com movimento reduzido (sistema ou "Animações: Não") nenhum dos dois roda, e o fundo fica num quadro parado que já tem dois raios no ar. No alto contraste o fundo some.

## Onde está no código

| Peça | Arquivo |
|---|---|
| Paleta (`--tema-energia*`) | `css/style.css`, paletas do escuro, claro, automático e alto contraste |
| Tokens do tema (`[data-elemento="energia"]`) | `css/style.css`, bloco "Energia: caos, eletricidade e combustão" |
| Detalhes da ficha (botões, fio da seção, marca-d'água do dossiê, números, marcas dos painéis) | `css/style.css`, "Energia: descargas, ramos e curto-circuito na própria ficha" |
| Fundo animado | `js/atmosfera-energia.js` (simulação `criarDescargas`, testável sem DOM) |
| Testes | `js/tests-atmosfera.js` (os que começam com "Energia ·") |
| Ícone do elemento | `index.html`, `<symbol id="ic-energia">`: raio irregular com uma bifurcação |

## Para criar um efeito novo do tema

1. Use só as cinco cores acima, na ordem halo → corpo → núcleo.
2. Se tem traço, ele é tortuoso e de espessura variável; ramos são magenta e mais finos.
3. Decida o nível (comum, intenso ou excepcional) e siga a tabela.
4. O movimento é irregular, nunca um loop; respeite o movimento reduzido.
5. Fogo só como consequência de um colapso.
6. Não cubra texto: o efeito fica atrás do conteúdo ou numa área sem leitura.
