# Etapa 01, tentativa 2: efeitos previstos (o que mudou de tamanho e por quê)

Substitui o da t1. Medidas de `evidencias/etapa-01/t2-implementador/` (conjunto essencial) contra `evidencias/baseline`: 162 capturas comuns, `comparar.mjs` acusa 162 seções com posição > 4 px (61 telas) e 101 com tamanho > 8 px (52 telas). Todas vêm dos efeitos 1 a 13; o que mudou de linha (grupos `flex-wrap`) está em 14.

1. **Piso de 12 px:** texto de 11 e 11,5 px sobe para 12; `<small>` ganha `--t-micro`. Textos < 12 px: 0.
2. **Campos a 16 px:** `.controle`, `.campo input|select`, `.campo-busca input`, `.passo__valor` e `textarea` usam `--t-campo` em todas as larguras. Campos < 16 px: 0. Campos e textos de Biografia, Agente e Combate ficam 1 a 3 px mais altos.
3. **Escala tipográfica (B.2):** 45 tamanhos viraram 16 tokens por arredondamento ao mais próximo (empate para o menor); `clamp()` viraram `--t-display`, `--t-nome`, `--t-tela`, `--t-titulo`.
4. **Espaçamento (B.3):** 984 literais viraram `--e*` (1 px = meio passo; acima de 64 px, múltiplos exatos de `--e1`; zero é `0`). Soma de 1 a 4 px por bloco, que acumula nas páginas longas.
5. **Diálogo das regras opcionais (390 px) e `fixos.topoPct` 0 → 13,4:** o retângulo do diálogo não mudou (x 18, y 24, 796 de altura, em t1 e t2). O que muda entre capturas é a rolagem do documento por baixo dele: na baseline o `#trilho-vitais` (sticky) fica em top 57, sem estar preso; na captura da t2 ele está em top 0, preso, porque o documento estava rolado. Isso faz a métrica de fixos contar o trilho (113 px = 13,4%) e passar de 0 a 13,4. Não é efeito do CSS: três capturas seguidas de modal-regras-opcionais@390 dão topoPct 0 e trilho em 57, igual à baseline. A posição da seção interna (y 24 → 110) é o mesmo deslocamento do documento.
6. **Sombras (B.5):** 71 `box-shadow` literais viraram `--sombra-*`, `--filete` (agora também nos 4 usos que faltavam: progressão, teste, ataque e o de css:9463), `--anel-selecao` ou saíram. Foco de campo passou de `box-shadow` para `outline`.
7. **Camadas (B.6):** 30 `z-index` mapeados.
8. **Movimento (B.7):** 420/520/700/900 ms viram `--dur-3` (inclusive o atraso de 520 ms de `acender`, que era `calc(var(--dur-1) * 13 / 3)`); atrasos de `.dado` agora em múltiplos exatos de `--dur-1` (120/240/360/480 ms em vez de 40/80/120/160: a queda dos dados fica um pouco mais escalonada); `calc(0 * var(--e1))` virou `0`.
9. **Raio (B.4):** 4 px→3, 8 px→6, 50%→`--raio-circulo`.
10. **Tracking:** acima de 0,12em vira 0,12em.
11. **Cor de foco:** claro `#7a5a14`; contraste `#ffd84d`; `outline-offset` do alto contraste agora 2 px, como a B.5.
12. **Overflow ocultista 320x568:** `.vital__valor` com `flex-wrap`; overflow 0. Rede de segurança de `flex-wrap` nos rodapés e ações de cartões.
13. **Alvos < 44 px:** a t1 acusou 121→124 e 123→126 em 1280x800 (agente). Eram `#rec-pv-atual`, `#rec-pe-atual` e `#rec-san-atual` (campo de recurso, `--t-nome` fluido 38,4 px a 1280 x 1,08 + 2 px de borda = 43,5 px; antes 45 px). Agora `.recurso__atual` tem `min-height: 44px`: 121 e 123, iguais à baseline (verificado com a lista dos elementos antes e depois, 135 e 135 no recorte de agente).
14. **Grupos `flex-wrap` que mudaram de linha** (conferidos em 1280x800 e 1440x900, 4 fixtures x 9 páginas + Central + Arquivo; contagem de linhas por sobreposição vertical dos filhos, CSS da baseline contra o atual):

| Grupo | Onde | Largura | Mudança | Causa |
|---|---|---|---|---|
| `#secao-condicoes .secao__cabecalho` (título + Descansar, Passar rodada, Fim da cena) | página Combate | de cerca de 1410 px (entre 1400 e 1420) até 1599 px; a 1600 px ou mais já cabia nos dois; a 1280 e 1440 só aparece em 1440 | 2 linhas → 1 (−45 px na altura do cabeçalho: 79 → 34) | `.botao--pequeno` foi de 12,5 para 12 px de fonte e de 11 para 10 de padding, e o grupo (cerca de 494 px a 1440) passou a caber ao lado do título. Aceito: a etapa 02 move esses botões para a barra Cena e esse cabeçalho deixa de existir. |
| `.identidade__habilidade` em `#conteudo-origem` (painel da origem) | página Agente, fixture especialista | só em 1440 (460 px) | 2 linhas → 1 | a escala B.2 reduziu o texto em até 1 px e o par passa a caber na linha. Só altura. |
| `.habilidade__textos` em `.habilidade__alternar` | página Habilidades, fixture ocultista | só em 1440 (355 px) | 1 → 2 linhas | a escala B.2 (arredondamentos e piso de 12 px) deixou um dos três textos mais largo e ele quebra. Só altura. |

Nenhum outro grupo `flex-wrap` mudou de linha em 1280 nem em 1440 (em 1280 nenhum mudou). A varredura cobre as páginas; não a repeti dentro dos diálogos.

15. **CLS de `modal-confirmar@768x1024` (0 → 0,024):** não vem do CSS. O deslocamento é o rodapé do site (965 px, altura 59) saindo da página durante o carregamento do `#/arquivo` (t ≈ 190 a 230 ms). Medi com `PerformanceObserver` a mesma tela com o CSS da baseline e com o atual: os dois dão 0,0244 e 0,0238 no mesmo ponto. A baseline registrou 0 por diferença de tempo da captura. No mesmo relatório CLS caiu em 0,021→0 (esquiva, regras, tema, índice) e 0,031→0,009 (sobre), o que mostra a oscilação.
16. **Contagens:** `contar-literais` espaço 984→0, fonte 393→0, raio 65→0, sombra 71→0 (10 fios de exceção, os que sobraram depois de trocar 4 por `--filete`), camada 30→0, duração 48→0, cor 2→0. Regra dos múltiplos acima de 64 px e do 1 px registrada em DESIGN.md (Espaçamento).
