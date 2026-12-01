VEREDITO: APROVADO
TENTATIVA: 2 de 3
DEFEITOS:
1. [menor] B.9.11 (Estados) e DECISOES.md (linha da faixa de avisos, `MAXIMO_AVISOS` 3 → 1): a mudança é nova nesta tentativa e reduz o Desfazer simultâneo. | evidência: 02-arquitetura.md:574 diz que um aviso com ação "só é substituído por outro com ação". Hoje até 3 avisos ficam na tela (js/ui-app.js:26, :330), cada um com o seu Desfazer em closure própria (js/ui.js:1347-1366, js/ui-fichas.js:728). Se o jogador remove dois itens ou exclui duas fichas em seguida, o Desfazer da primeira remoção some antes do prazo. A função continua existindo para a última remoção. | correção esperada: manter acessível o Desfazer do aviso substituído (por exemplo, fila de avisos com ação, mostrada ao fim do atual, ou contador "Desfazer (2)"), ou registrar em DECISOES.md, com justificativa, que só a última remoção pode ser desfeita.
2. [menor] A anatomia da faixa de avisos no celular não fecha em 320 px. | evidência: os wireframes C.6.3 (02-arquitetura.md:827-828) e C.6.5 (:931-932) põem [Histórico] numa segunda linha, mas a faixa tem 44 px e o botão também tem 44 px (:573). Em 320 px a largura útil é ≈288 px. Total, selo "20 NATURAL" (≈80), Histórico (≈88), status em duas linhas (≈44) e os intervalos deixam ≈16 px para o nome do teste. | correção esperada: declarar a faixa numa linha só, com a ordem de corte em 320 (o nome corta primeiro, depois o selo é abreviado) e medida em 320×568. Ajustar os dois wireframes.
3. [menor] O wireframe do Arquivo no desktop contradiz a regra do aviso. | evidência: 02-arquitetura.md:798 mostra "Salvo às 12:00" ao lado do aviso na faixa de 36 px. A regra em :573 diz que o aviso "ocupa a faixa inteira". | correção esperada: unificar. Ou o status fica à esquerda durante o aviso no desktop, e a regra diz isso, ou o wireframe tira o status.

Conferência dos 13 defeitos da t1 (todos resolvidos):
- 1 resolvido. A faixa de avisos tem altura constante e faz parte do quadro (B.9.11, :572). Ela entra no C.4 (regra 4, coluna Base) e está definida em paisagem, no pé do conteúdo ao lado do trilho (:572, :721). No desktop fica no pé da janela, e a ficha ocupa 100dvh menos a barra e a faixa. O aceite mensurável "nenhum controle interativo sob um aviso visível" usa elementFromPoint no topo, no meio e no fim (:576).
- 2 resolvido. Os cortes saem da regra do PROMPT: 148/0,25 = 592 em retrato e 92/0,25 = 368 em paisagem (B.8, :455). O teto de 30% saiu, com justificativa, e entrou o piso de conteúdo livre ≥55% (:713). As viewports com barras estão em C.1 e C.4. DECISOES.md e a linha 1 de Jogo na A.10 (:223) foram ajustados. Em 390×664 os −/+ ficam: 148/664 = 22,3%.
- 3 resolvido. B.9.6 tem estados comuns e tabela uso · anatomia · estados · a11y por componente. B.9.9, B.9.10 (por indicador, com o nome acessível do contador) e B.9.12 (semântica, contagem em role=status, foco) estão completos. B.9.14 (dica e balão, WCAG 1.4.13) é novo.
- 4 resolvido. A regra "Teclado aberto" fixa o gatilho, o que sai (a base e as duas camadas), quem consome `--vv-altura` e `--vv-topo`, e o aceite em 320×568 e 390×844. A conta 568 − 253 = 315 confere (:682-688).
- 5 resolvido. Barra de 3 px no compacto e nas duas paisagens (B.8 :461-463, B.9.10 :563, C.5, C.6.7). O screenshot ficha-combatente-resumo__844x390 confirma que hoje não há barra.
- 6 resolvido. A regra 3 restringe os 25% a ≤1023. O desktop é medido pelo método único na coluna B: 268 + 36 = 304 = 39,6%; com toque, 336 = 43,8%.
- 7 resolvido. Compacto com 52 px em B.8, C.3, C.4 e C.6.3. Navegação do tablet com 56 px. Largura útil em paisagem: 844 − 72 − 47 − 47 = 678.
- 8 resolvido. Arquivo no desktop com ações sempre rotuladas (:662).
- 9 resolvido. Morrendo fica em Condições e estados (A.5 :129, A.10 Jogo 12, DECISOES.md), coerente com a regra de impressão (:1242).
- 10 resolvido. Sinônimos "modo livre, livre" e "admin, administração" (:159, A.10 raras 17 e 19).
- 11 resolvido. C.6.8 traz Ir para no desktop, janela do vital no desktop, Central vazia e ficha compartilhada.
- 12 resolvido. DECISOES.md tem as três linhas: Último resultado, Rolagens por faixa e Perícias como aba em 1024–1279.
- 13 resolvido. Aviso legal declarado por tela (A.5 :144) e presente nos wireframes C.6.1, C.6.2 e C.6.8.

Contas do C.4, refeitas:
| Viewport | Cabeçalho | Total preso | Conteúdo livre |
|---|---|---|---|
| 390×664 | 148/664 = 22,3% | 248 = 37,3% | 62,7% |
| 375×548 (compacto) | 96/548 = 17,5% | 196 = 35,8% | 64,2% |
| 844×340 (uma camada) | 52/340 = 15,3% | 96 = 28,2% | 71,8% |
| 320×460 | 96/460 = 20,9% | 196 = 42,6% | 57,4% |
| 320×568 | 16,9% | 34,5% | — |
| 390×844 | 17,5% | 33,4% | — |
| 844×390 | 23,6% | 34,9% | — |
| 768×1024 | 9,8% | 19,5% | — |

- Todos os cabeçalhos ficam ≤25% e ≤2 camadas; a faixa de avisos entra na Base em todas as linhas.
- Os números de hoje (304 e 208) e o piso ≥55%, cujo mínimo é 56,3%, conferem.
- As consultas de B.8 batem com as formas da tabela: 320×460 em retrato não cai em "baixo" por causa do `orientation: landscape`.

REGRESSÕES:
- A.10: ok, 66/66 dentro da meta e 21/21 raras no Ir para. A linha 23 passou a "faixa de avisos (0)", coerente com o status de salvamento fora da barra.
- Destinos dos P: ok. P-02, P-09 e P-15 foram atualizados (§4).
- Cobertura A/B/C: ok.
- Coerência entre §0, A.10, §4 e C.4: ok. Os cortes 592, 368 e ≤500 e a faixa de 44/36 px aparecem iguais nas quatro seções.
- Dados: ok. Nenhuma chave nova em `op_prefs`; `VERSAO_MODELO` não muda.
- Funções: ok, nenhuma removida. A ressalva é o Desfazer simultâneo, no defeito menor 1.
- Stack: ok. A meta viewport com `interactive-widget` não é dependência nova.
- Identidade: ok. Nenhuma cor nova e as superfícies da faixa usam tokens existentes.
- Integridade: `git status --porcelain -- . ':!docs/redesign'` vazio. O diff a67a7f3..HEAD toca só docs/redesign/02-arquitetura.md, DECISOES.md e referencias-ui.md.
- O `/web-design-guidelines` não existe nesta sessão (registrado em DECISOES.md) e os arquivos alterados são só documentação.

ALERTA DE PARADA: nenhum.
