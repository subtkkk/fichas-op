# Cartões de ficha enxutos: relatório

Branch `claude/cartoes-enxutos`. Plano em `PLANO.md`. Evidências em `evidencias/` (capturas do `capturar.mjs`, `checks.json`, `medidas.json`; campanha em `evidencias/campanha/`; confirmação em `evidencias/confirmar/`).

## O que mudou

- **Um construtor só**, `criarCartaoFicha` (`js/ui-fichas.js`), com as variações `arquivo`, `central` (+ `continuar`) e `campanha`. Saíram `criarCartao`, `criarDestaque`, `criarLinhaRecente`, `criarTempo` e `textoOrigemTrilha` (ui-fichas) e `atualizarTempos` (ui-campanhas). `resumir()` passa a manter o retrato: a foto aparece no Arquivo e na Central.
- **Anatomia:** foto ou monograma (56px; 48 até 767), nome (Cormorant 20, quebra sem cortar), "CLASSE · NEX" mono com os selos e o dono, vitais em uma linha cada com barra de 3px. Saíram registro, origem e trilha, jogador, data, Defesa, tema, orelha, degradês e "Abrir".
- **Ações como ícones sem caixa** (Duplicar, Exportar, Excluir em `--erro`; Tirar da campanha com o ícone novo `#ic-tirar`), com dica `data-dica` e nome acessível que começa pela dica. Alvo de 32px com mouse em ≥ 1024 e 44px no resto.
- **Moldura:** linhas com fio até 767; cartões leves (`--tinta-2` liso, borda `linha-1`, sem sombra em repouso) a partir de 768. O "Continuar" da Central tem moldura sempre e vira faixa de uma linha.
- **Grade `.grade-fichas`** nas três listas: 1, 2, 3 e 4 colunas (767 / 1279 / 1599); o Arquivo alarga para `--largura-ficha` em ≥ 1600. A Central virou uma coluna; "Última atualização" voltou ao rodapé.
- **Foco:** depois de Excluir, no link do cartão seguinte (ou o título); depois de Duplicar, no mesmo botão.
- CSS novo na seção 35 do fim de `css/style.css`; código morto removido (`.destaque*`, `.recente*`, `.cartao-campanha__*`, bloco "Arquivo ≥ 1024", `.monograma--grande`, `.carimbo-tempo`, grade de áreas da Central).
- Auditores (`ui-auditoria.js`, `capturar.mjs`) medem o link estendido pelo cartão. 10 testes novos (`js/tests-cartoes.js`). README (678), DESIGN.md, notas em `02-arquitetura.md` e `campanhas/PLANO.md`. Roteiro das campanhas sem "Atualizada" e com o dono por `textContent`; ganhou capturas só da seção Fichas.
- Ferramentas novas: `tools/medir.mjs` (alturas, colunas, alvos, overflow; `--longo` testa nome e classe longos) e `tools/comportamento.mjs` (§9.5).

## Medições (antes = 5f644ba → depois)

Tema escuro; alturas em px (mín–máx da lista). Os outros temas dão o mesmo ±2 px (borda de 2px no alto contraste). Detalhe em `evidencias/medidas.json` e `medidas-antes-5f644ba.json`.

| Viewport | Arquivo | Central "Continuar" | Central recentes | Colunas (Arquivo · recentes) | Ações do Arquivo |
|---|---|---|---|---|---|
| 320×568 | 349–380 → 145–161 | 434 → 118 | 62–77 → 101–105 | 1 · 1 → 1 · 1 | pé, 44×44, 8 entre |
| 390×844 | 326–380 → 138–144 | 434 → 101 | 62 → 94–98 | 1 · 1 → 1 · 1 | pé, 44×44, 8 |
| 430×932 | — → 97–117 | — → 101 | — → 94–98 | 1 · 1 | linha, 44×44, 8 |
| 768×1024 | 350–380 → 143–145 | 348 → 86 | 62 → 95–99 | 2 · 1 → 2 · 2 | pé, 44×44, 8 |
| 844×390 | — → 143–145 | — → 86 | — → 95–99 | 2 · 2 | pé, 44×44, 8 |
| 1024×768 | 339–345 → 99–101 | 343 → 82 | 62 → 95–99 | 2 · 1 → 2 · 2 | linha, 32×32, 4 |
| 1280×800 | 314–365 → 95–118 | 350 → 82 | 62 → 99 | 3 · 1 → 3 · 3 | linha, 32×32, 4 |
| 1440×900 | 314–345 → 95–101 | 352 → 82 | 62 → 99 | 3 · 1 → 3 · 3 | linha, 32×32, 4 |
| 1920×1080 | 314–345 → 118 | 352 → 82 | 62 → 99 | 3 · 1 → 4 · 4 | linha, 32×32, 4 |
| 2560×1440 | 314–345 → 118 | 352 → 82 | 62 → 99 | 3 · 1 → 4 · 4 | linha, 32×32, 4 |

Campanha (das capturas do roteiro): ≈ 260 → ≈ 98 (1440, 3 colunas, cartão com dono) e ≈ 100–117 (390; 117 quando "Sua ficha" quebra linha).

| Aceite | Resultado |
|---|---|
| §9.1 alturas | Dentro da tabela §5.2, exceto quando o selo "Em uso" quebra linha (ver desvios): 1280–2560 (118), 320 (161), Central 320/360 (118) |
| §9.2 colunas | 1/1/1 em 320–430; 2 em 768 e 1024; 3 em 1280 e 1440; 4 em 1920 e 2560 (Arquivo, recentes; campanha usa a mesma classe) |
| §9.3 ações | mouse ≥ 1024: sempre na linha do nome; ≤ 767 e tablet: pé (430 já cabe na linha); 32×32 com 4 entre / 44×44 com 8 entre; `auditarAlvosToque()` = 0 em 390/768 (Arquivo e Central); `capturar`: `menor24` = 0 em todas, `menor44` = 0 em ≤ 768 |
| §9.4 overflow | `scrollWidth ≤ innerWidth` de 320 a 2560; `corpo.scrollWidth ≤ clientWidth` em todos os cartões; nome de 39 letras e "Ocultista · Nível 11 · NEX 55%" quebram sem cortar |
| §9.5 comportamento | `tools/comportamento.mjs` sem falhas (1440 e 390): ícone e vão não mudam o hash; pé do cartão abre `#/ficha/…`; Excluir confirma, Desfazer no aviso e foco no seguinte; Duplicar devolve o foco; Esc esconde a dica sem mover o foco. Tirar: roteiro ("o foco foi para o cartão seguinte") |
| §9.6 acessibilidade | `auditarTitulos()` e `auditarAcessibilidade()` = 0 (390, 768, 1440; Arquivo e Central; campanha pelo roteiro); axe sem graves nem críticos (63 capturas); textos < 12px = 0; nomes começam pela dica (teste 2 e 8) |
| §9.7 | `contar-literais`: 0 fora em todas as categorias. `OP.runTests()`: 678/678. `comparar` contra 5f644ba: só `central-fichas`/`arquivo` (alvos<44 9→8 no desktop, CLS 0,025→0 no 768, LCP com ruído). `ida-e-volta` e `impressao` contra 5f644ba: 0 diferenças (contra a baseline antiga 0520742 a impressão já diferia antes desta mudança: `secao-cena`, títulos). Roteiro: 72/72 em 390, 768 e 1440 |
| §9.8 | 42 capturas (central-fichas, arquivo × 7 viewports × 3 temas) + 21 de `modal-confirmar` + 6 da campanha |

## Desvios do plano

1. **Limites da consulta de contêiner:** 23.25rem (toque) e 20.5rem (mouse), não 25rem e 22.5rem. A consulta mede a caixa de conteúdo do `li`, sem o padding de 28px que a conta do plano somava; com 22.5rem o Arquivo em 1600–1919 desceria as ações para o pé.
2. **Recuo do grupo de ícones:** a margem negativa vai no `__corpo` (quando há ações), e os vitais devolvem a margem; com a margem no `__acoes`, o corpo transbordava (`scrollWidth > clientWidth`, §9.4).
3. **Selo na Central:** a Central também mostra "Ilegível" quando a ficha não abre (o plano só citava Em uso); o aviso dos vitais vem junto.
4. **Seção CSS** numerada 35 ("33" e "34" já existiam no arquivo).
5. **"Continuar" em ≤ 767:** usa a foto de 48px, como as linhas.
6. **Roteiro:** ganhou `fotoFichas` (captura só da seção Fichas), porque no computador a página rola por dentro e a captura inteira não chega aos cartões.
7. **Altura com "Em uso":** em cartões estreitos (4 colunas no Arquivo, 1280, 320) o selo desce para a segunda linha da meta e a linha da grade inteira cresce (cartões esticam para a mesma altura): 118 em vez de ≤ 104. Não cortei nada para caber.
8. A skill `web-design-guidelines` não está disponível nesta sessão; a revisão foi pelas auditorias do projeto e axe.

## Pendências

- `auditarAlvosToque()` não foi rodado na tela da campanha em ≤ 1023 (o roteiro confere overflow, títulos e acessibilidade).
- A quebra da classe com a regra NEX e Nível pode deixar o "·" no fim da linha ("NÍVEL 11 ·" / "NEX 55%").
- Decisões do plano que o usuário pode querer revisar continuam valendo (pé de três ícones no celular, 4 colunas em ≥ 1600, ícone `ic-tirar`).
