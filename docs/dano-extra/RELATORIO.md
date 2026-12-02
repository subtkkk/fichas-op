# Danos extras, ataque com dano e aba Combate: relatório

Implementação de `docs/dano-extra/PLANO.md` na branch `claude/dano-extra`, a partir de e5e5fb2. Um commit por passo da §9, sem push e sem deploy. `VERSAO_MODELO` continua 14. Nenhuma dependência nova.

## O que mudou

| Passo | Arquivos | Conteúdo |
|---|---|---|
| 1. Modelo | `js/state.js`, `js/tests.js` | `ataque.danosExtras: [{ id, formula, tipoDano }]` (até 10, `MAX_DANOS_EXTRAS`), `danoExtraPadrao`, `novoDanoExtra`, `migrarAtaque` (o `danoExtra` de texto vira o 1º item, sem tipo) em `migrar` e em `novoAtaque`; limites de lista e de texto; molde para `sanitizar`. Saem os 6 testes e os 2 fixtures de a9734e6; entram os testes 1 a 7 e 9. |
| 2. Cálculo | `js/calc.js`, `js/tests.js` | `estadoAtaques` devolve `danosExtras[{ valido, erro }]` e `danosExtrasValidos`; `correcoesAtaques` zera tipo desconhecido num dano extra. Testes 8 e 10. |
| 3. Rolagens | `js/rolagens.js`, `js/tests.js`, `js/tests-etapa11.js` | `rolarDano` agrupa por tipo (`grupos`, `idAtaque`), o crítico multiplica só os dados do principal; `rolarAtaqueComDano` (teste e dano numa ação; `danoPulado`: `sem-dano`, `errou`, `preparado`, `erro`). Testes 11 a 23 e E1 a E4. |
| 4. Formulário | `js/ui.js`, `css/style.css`, `css/print.css`, `js/tests-etapa10.js` | Tipo de dano logo depois do Bônus de dano (A3); bloco "Dano extra" com linhas (fórmula, tipo com "Mesmo tipo", remover com Desfazer), "+ Dano extra" que some no limite; foco no campo novo e, ao remover, na linha vizinha ou no "+"; validação por linha; resumo do cartão com o dano por tipo (A2); linha "Dano extra" no papel. E21a e E21b. |
| 5. Resultado | `js/ui.js`, `css/style.css` | "Rolar ataque" usa `rolarAtaqueComDano`; bloco do dano dentro do resultado do ataque, com grupos por tipo; avisos de dano não rolado; botão do painel só quando o dano não rolou (com "(crítico)"); caixa Crítico só se marca quando o teste foi crítico e o dano não rolou; faixa "Último resultado" com o dano no texto; histórico em duas linhas; frase do leitor de tela. |
| 6. Combate | `css/style.css`, `index.html` | A1 "Rolar dano" do cartão em contorno na cor do PV; A4 nota da condição na linha toda com o cartão estreito; A5 comentários do HTML no lugar certo. |
| 7. Documentação | `README.md`, `DESIGN.md`, `docs/redesign/02-arquitetura.md` | Três bullets no README e total 709; DESIGN.md com A6 ("Concluir"), Cartões em resumo, seção "Dano extra e dano por tipo" e `button-roll-damage-outline`; nota em B.9.1. |

## Aceite (§10)

| Item | Resultado |
|---|---|
| `OP.runTests()` 709/709 em 1440×900 e 390×844 | Passou: `{ total: 709, aprovados: 709, falhas: 0 }` nos dois. |
| `contar-literais`: 0 fora | Passou: 0 em espaço, fonte, raio, sombra, camada, duração e cor. |
| `impressao.mjs --comparar antes` | Passou: 0 diferenças (rodada "antes" feita no HEAD e5e5fb2). |
| `ida-e-volta.mjs` | Passou: `identico: true` nas 4 fixtures e no backup; `nova` com o mesmo hash (b670646669a16edf). Combatente, especialista, ocultista e backup mudam de hash; a diferença, conferida exportando as fichas nos dois servidores, é só `danoExtra: ""` → `danosExtras: []` em cada ataque. |
| Capturas 390, 768, 1440 (`capturar.mjs`) | Passou: overflow 0, axe grave/crítico 0, alvos <44 em 390 e 768 = 0 (antes 0), console só o 404 de `/api/eu`. Em 320 e 360 o tipo do extra fica na 2ª linha, sem overflow. |
| Roteiro do §8 | Passou, 38 de 38 conferências: resumo "Dano 2d10+1d6 Balístico + 1d4 Perfuração · crítico 19/x2 · Longo · munição 24"; crítico 24 / "Dano 30 (crítico) · Balístico 27 + Perfuração 3"; munição 24→23→22→21; histórico "Dano: Fuzil de assalto · CRÍTICO = 30" sobre "Ataque … · CRÍTICO = 24"; 2 grupos (27 e 3) e nenhum botão no painel; erro com "Erra (Defesa 99)", "· dano não rolado" e "Rolar dano"; crítico que erra com "Rolar dano (crítico)" e a caixa marcada, depois 30 pelo painel e a caixa desmarcada; só o dano pelo cartão "Balístico 13 + Perfuração 1" = 14; "Dano extra removido: 1d4.", foco na fórmula 1 e Desfazer na posição 2; 10 linhas e o "+" some; recarregar e exportar com `danosExtras` e sem `danoExtra`; conversão e resumo do Soco "Dano 1d4+4+1d6 · crítico 20/x2"; impressão com o editor oculto, "1d6, 1d4 Perfuração" no Fuzil, Soco vazio e "1d4 Perfuração" no PDF. |
| Nota da condição ≥ 200 px em 768×1024 e 1280×800 | Passou: 325 px e 404 px (antes 50 e 129). 390×844 igual a antes (328). |
| `danoExtra: '1d6'` abre convertida, sem aviso | Passou (roteiro passo 9 e teste 6). |
| Textos novos | Só os listados no plano, mais os avisos do §4.2. Nada do livro. |

Também conferido: ordem do Tab em edição (Dano → Bônus de dano → Tipo de dano → margem → multiplicador → fórmula 1 → tipo 1 → remover 1 → fórmula 2 → tipo 2 → remover 2 → + Dano extra → Crítico → Rolar dano → Alcance); `auditarContraste` (escuro, claro, contraste), `auditarAcessibilidade`, `auditarTitulos` e `auditarLayout` com 0 antes e depois; `auditarAlvosToque` igual a antes em 390 e 768 (0).

## Desvios

1. Histórico: a linha do dano crítico aparece como "Dano: Fuzil de assalto · CRÍTICO". O plano dizia "Dano: Fuzil de assalto", mas o próprio §4.2 manda `critico: resultado.dano.critico` na entrada, e o histórico acrescenta " · CRÍTICO" a toda entrada crítica. Mantive o código do plano.
2. `comparar.mjs`: além da altura de `#secao-condicoes` em 768 (esperada), a mesma seção cresceu em 1440×900 (533×832 → 533×966) e `#secao-defesa` desceu junto. É o A4 agindo na coluna do computador, como o plano pretende ("coluna do computador"; §8.12 em 1280). O CLS de 0,068 trocou de tela entre as duas rodadas (ruído).
3. `auditarAlvosToque` em 1440×900 com o Fuzil em edição: 146 contra 140 antes (+6 = 3 controles × 2 linhas de dano extra). No mouse os controles têm 34 a 36 px, como os demais do formulário; a regra de 44 px vale até 1023 px, onde não há aumento.
4. A rodada "antes" das ferramentas foi feita num worktree temporário de e5e5fb2 servido em outra porta, e as capturas "antes" de Combate foram refeitas (a pasta `combate-atual` do plano era de outra sessão).
5. A skill `web-design-guidelines` não está disponível nesta sessão; a revisão visual foi feita olhando as capturas.

## Pendências

- No resultado, o 1º dado de um extra dentro de um grupo aparece como "extra +1d6" quando não é o primeiro termo do grupo (o "+" de `criarTermo`, que o plano manteve).
- Fora do escopo, como no plano: estado vazio tracejado igual ao "+ Adicionar ataque"; "1d20 maior" com um dado só; fixtures com `'balístico'` e `'corte'` (sugestão de commit separado em `tools/gerar-fixtures.mjs`).
- Push e PR ficam com o usuário.

## Evidências

`docs/dano-extra/evidencias/`, em 390×844, 768×1024 e 1440×900, temas escuro, claro e contraste:
- `combate__<vp>__<tema>.png`: aba Combate (ataques em resumo, "Rolar dano" em contorno);
- `formulario-2-extras__<vp>__<tema>.png`: Fuzil em edição com 2 danos extras (Mesmo tipo e Perfuração);
- `resultado-critico-2-tipos__<vp>__<tema>.png`: ataque crítico 24 com dano 30 (Balístico 27 + Perfuração 3);
- `resultado-normal-2-tipos__<vp>__<tema>.png`: ataque 17 com dano 23 (Balístico 20 + Perfuração 3);
- `faixa-ultimo__<vp>__<tema>.png`: faixa "Último resultado" depois do crítico.
