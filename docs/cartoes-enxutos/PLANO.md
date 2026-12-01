# Cartões de ficha enxutos: plano de implementação

Branch `claude/cartoes-enxutos`, que sai de `claude/campanhas`. Este documento é para salvar em `docs/cartoes-enxutos/PLANO.md`.
Pedido do usuário: cartões mais finos, com **foto, nome, classe, NEX e vitais**. As ações viram **ícones clicáveis**, sem a "caixa imensa" em volta. Celular e PC têm soluções diferentes, e o PC ganha **2 ou mais colunas**. Vale para o **Arquivo**, a **Central** (ficha atual e recentes) e as **Fichas da campanha**.

---

## 0. Resumo das decisões

1. **Um componente só**: `criarCartaoFicha(resumo, opcoes)` em `js/ui-fichas.js` (exportado em `OP.uiFichas.pecas`). Ele substitui `criarCartao` (Arquivo), `criarDestaque` e `criarLinhaRecente` (Central) e o corpo de `criarCartaoDeFicha` (campanha). Há 4 variações: `arquivo`, `central`, `continuar` e `campanha`. As classes atuais (`.cartao-agente`, `.cartao-agente__link`, `.cartao-agente__classe`, `.mini-vital*`, `.retrato-mini`, `[data-ficha-acao]`, `[data-tirar]`, `[data-ref]`, `[data-ficha]`) continuam, porque código, roteiro e capturas dependem delas.
2. **Anatomia.** Foto de 56 px (48 no celular) à esquerda. À direita: o nome (Cormorant 20), a linha "CLASSE · NEX n%" (mono 12) com os selos de estado e os vitais em uma linha (sigla, `atual/máx`, barra de 3 px). **Saem do cartão**: registro, origem e trilha, jogador do Arquivo, data "Atualizada…", Defesa e tema da Central, a orelha de pasta e o botão "Abrir".
3. **Ações viram ícones sem caixa** (`.botao-icone.cartao-agente__acao`): glifo de 20 px, sem borda nem fundo em repouso. O alvo tem 32 px com mouse e 44 px no toque e em ≤ 1023. Cada ícone tem nome acessível e dica (B.9.14). Excluir fica em `--erro`. "Tirar da campanha" ganha um glifo novo no sprite, `#ic-tirar` (círculo com um traço). O cartão inteiro continua sendo o link; os ícones ficam acima dele.
4. **Sem caixa:**
   - **≤ 767:** lista de **linhas**, sem fundo, sem borda e sem raio, separadas por um fio `linha-1`.
   - **≥ 768:** **cartões leves**: `--tinta-2` liso (sem degradês), borda `linha-1`, `--raio-3`, sem sombra em repouso, padding `--e3 --e3-5`.
   - Altura: cerca de **100 px**, contra cerca de 345 hoje. O Arquivo no toque estreito fica em cerca de **145 px**, porque as três ações descem para um pé.
5. **Colunas** (classe nova `.grade-fichas`, usada pelas três listas):
   - 1 coluna até 767;
   - 2 colunas de 768 a 1279;
   - 3 colunas de 1280 a 1599;
   - 4 colunas a partir de 1600. Nessa faixa o Arquivo passa a usar `--largura-ficha` (1760 px).
6. **Onde ficam as ações do Arquivo:** na linha do nome quando cabem, decidido por *container query* na largura do cartão. Quando não cabem, vão para um pé próprio, alinhado à direita (celular e tablet em retrato).
7. **Central em uma coluna** em todas as faixas:
   - "Continuar de onde parou" é um cartão só. A partir de 640 px de largura do cartão ele vira uma faixa de uma linha: foto, nome e classe, vitais e uma seta em ouro.
   - "Atualizadas recentemente" usa a mesma grade de cartões do Arquivo.
   - O rodapé "Situação do arquivo" volta a mostrar "Última atualização", que hoje fica escondida porque "já está em cada cartão".
8. **Campanha:** o dono continua visível, de forma compacta, na linha da classe (ícone `ic-conta` + "Marina", com "Jogador:" em texto oculto). "Sua ficha" continua como selo. "Atualizada há…" sai, e com ela `atualizarTempos`.
9. **Nada novo de função.** Muda só a apresentação, mais o foco depois de Excluir e de Duplicar, para o foco não cair no `body` quando a lista é redesenhada.

---

## 1. O que existe hoje (medido nas capturas)

| Lugar | Construtor | Altura do cartão | O que mostra |
|---|---|---|---|
| Arquivo, 1440 (3 colunas) | `criarCartao` (`js/ui-fichas.js:515`) | ≈ 345 px | REG., Em uso, monograma 52, nome 24 px, classe, Origem · trilha, Jogador, vitais em 2 linhas, data, [Abrir] (pseudo-elemento) [Duplicar] [Exportar] [Excluir] rotulados |
| Arquivo, 390 | o mesmo | ≈ 330 px | idem, com as 3 ações em caixas de 44 px numa linha |
| Central, destaque | `criarDestaque` (`:370`) | ≈ 350 px | Registro, tema, monograma 92, nome `--t-nome`, origem, jogador, vitais grandes, Defesa, data, [Continuar na ficha] |
| Central, recentes | `criarLinhaRecente` (`:418`) | 62 px | monograma 38, nome, classe, hora, seta |
| Campanha, 390 | `criarCartaoDeFicha` (`js/ui-campanhas.js:432`) | ≈ 260 px | "Jogador: X", SUA FICHA, retrato 64, nome, classe, vitais, "Atualizada…", [Tirar da campanha] |

O retrato não aparece no Arquivo: `resumir()` faz `delete dados.retrato` (`js/ui-fichas.js:260`).

---

## 2. Anatomia do cartão enxuto

### 2.1 O que fica

| Peça | Desenho | Tokens |
|---|---|---|
| **Foto** | `img.retrato-mini.cartao-agente__foto` (`alt=""`, `decoding="async"`, `src` só por `OP.calc.retratoValido`). Sem retrato, usa o `.monograma` com as iniciais e o selo do elemento. É um círculo de **56 px** (≥ 768) ou **48 px** (≤ 767), centrado na altura do texto. | `--cartao-foto` (propriedade do componente; px literal de tamanho é permitido), `--raio-circulo`, borda `color-mix(in oklab, var(--cor-tema) 55%, transparent)`, `--anel-selecao` |
| **Nome** | `h3.cartao-agente__nome > a.cartao-agente__link`. Quebra linha (sem reticência; "sem cortar"). Nome vazio fica "Sem nome" em itálico `papel-3`. | `font: 600 var(--t-grande)/1.15 var(--fonte-display)` (20 px; hoje 24), `--papel`, `overflow-wrap: anywhere` |
| **Classe · NEX** | `p.cartao-agente__meta` com `span.cartao-agente__classe` ("Ocultista · NEX 35%", "Sobrevivente · Estágio 2", "Ocultista · Nível 3 · NEX 15%"). Os selos e o dono vão na mesma linha (flex com quebra). | `font: 500 var(--t-rotulo)/1.3 var(--fonte-mono)`, `letter-spacing: var(--tr-rotulo)`, caixa alta, `--papel-2`; `margin-top: var(--e0-5)`; `gap: var(--e0-5) var(--e2)` |
| **Selos** | **Em uso** (ouro), **Ilegível** (`--erro`), **Sua ficha** (ouro). É o `.cartao-agente__selo` de hoje, só que dentro de `.cartao-agente__meta`, com `padding: 0 var(--e1-5)` e `line-height: 1.3`. O selo MESTRE da lista de campanhas não muda. | `--latao`, `--erro`, `--raio-1` |
| **Dono (campanha)** | `span.cartao-agente__dono`: ícone `ic-conta` de 14 px (`aria-hidden`), `span.visualmente-oculto` "Jogador: " e o nome. | `font: 500 var(--t-micro)/1.3 var(--fonte-ui)`, `--papel-3`, `gap: var(--e1)` |
| **Vitais** | O `dl.mini-vitais` atual, redesenhado em **uma linha por vital**: sigla na cor do vital, `atual` (mono 600 `--t-numeral`, `tabular-nums`) e `/máx` (mono `--t-rotulo`, `papel-3`). A barra de **3 px** fica presa ao pé da célula (`position: absolute; inset: auto 0 0; height: 3px`). A célula tem `padding-bottom: var(--e2)`, o que dá 24 px de altura. Usa `repeat(3, minmax(0,1fr))` com `gap: var(--e3)`; com PV e PD a terceira coluna fica vazia, para alinhar as barras na lista. Mantém o "zerado" (`.mini-vital__estado`). | `--pv`, `--pe`, `--san`, `--cor-texto` 7% no trilho |
| **Sem vitais** | `p.mini-vitais.mini-vitais--vazio` no mesmo lugar, com o texto de cada caso: "Vitais calculados após escolher a classe." (sem classe), "Não foi possível ler esta ficha." (ilegível, ou erro na campanha), "Carregando vitais…" (campanha). | `--t-pequeno`, `--papel-3` |

### 2.2 O que sai, e para onde vai

| Sai | Onde estava | Para onde vai |
|---|---|---|
| Código de registro ("REG. FXCO-MBAT") | topo do cartão do Arquivo e do destaque | Continua na capa da ficha (Agente) e na busca do Arquivo (`casaFiltros` segue usando `codigo`) |
| Origem · trilha | `dl.cartao-agente__detalhes` e destaque | Página Agente da ficha; continua na busca (o placeholder "Buscar por nome, jogador, origem, trilha…" não muda) |
| Jogador (campo da ficha) | detalhes do Arquivo e destaque | Página Agente; continua na busca |
| "Atualizada …" | rodapé do Arquivo, destaque, recentes e campanha | A **ordem** da lista ("Atualizadas recentemente" é a ordenação padrão do Arquivo e a da Central) e a linha "Última atualização" da Central, que volta a aparecer em ≥ 1024. Na campanha, sai de vez (os cartões já se atualizam a cada 15 s) |
| Defesa e tema ("NEUTRO") | destaque da Central | Ficha. O tema ainda aparece no selo do elemento do monograma e no traço do cartão |
| Botão "Continuar na ficha" | destaque | O cartão inteiro é o link, com nome acessível "…, continuar na ficha" e uma seta decorativa em ouro (`ic-seta`) |
| "Abrir" (`.cartao-agente__acoes::before`) | Arquivo ≥ 1024 | O cartão inteiro, como hoje |
| Orelha dobrada (`::after`), degradês e `--sombra-2` em repouso | `.cartao-agente` | Somem |
| Traço do tema (54×2) | topo do cartão | Fica menor, **32×2**, só no modo cartão (≥ 768). No modo linha some |
| `title` nos botões e nos vitais | ações e `.mini-vital` | Os botões passam a usar a dica `data-dica` (B.9.14). Os vitais ficam sem `title` (o link estendido os cobre, então ele nunca aparecia) |

### 2.3 Variações (diferenças mínimas)

| Variação | Elemento | Ações | Extras |
|---|---|---|---|
| `cartao-agente--arquivo` | `li` em `#lista-fichas` | Duplicar, Exportar, Excluir | selo Em uso / Ilegível; `data-ficha`, `data-abrir-ficha`, `aria-busy` ao abrir; `--cor-tema` do tema da ficha (`aplicarCorTema`) |
| `cartao-agente--central` | `li` em `#central-recentes` | nenhuma | `--cor-tema` do tema |
| `cartao-agente--central cartao-agente--continuar` | `article` em `#central-continuar` | nenhuma | seta `ic-seta` decorativa na área de ações; moldura de cartão em todas as larguras (até no celular); selo Em uso; vira faixa de uma linha quando o cartão tem ≥ 40rem |
| `cartao-agente--campanha` | `li` em `#campanha-grade` | Tirar da campanha (só para o dono e o mestre) | dono ou selo "Sua ficha"; `data-ref`; `--cor-tema` fica `--latao` (o tema de outra pessoa não é conhecido) |

### 2.4 DOM (único, gerado por `criarCartaoFicha`)

```html
<li class="cartao-agente cartao-agente--arquivo [cartao-agente--aberta] [cartao-agente--corrompida]"
    data-ficha="ID" data-tema-cartao="neutro" style="--cor-tema: …">
  <div class="cartao-agente__corpo">
    <img class="retrato-mini cartao-agente__foto" alt="" decoding="async" src="data:image/…">
    <!-- ou: <span class="monograma cartao-agente__foto" aria-hidden="true">…</span> -->
    <div class="cartao-agente__textos">
      <h3 class="cartao-agente__nome">
        <a class="cartao-agente__link" href="#/ficha/ID" data-abrir-ficha="ID"
           aria-label="Marcos Valente · Combatente · NEX 40%, em uso, abrir">Marcos Valente</a>
      </h3>
      <p class="cartao-agente__meta">
        <span class="cartao-agente__classe">Combatente · NEX 40%</span>
        <span class="cartao-agente__selo">Em uso</span>
        <!-- campanha: <span class="cartao-agente__dono"><svg…ic-conta/><span class="visualmente-oculto">Jogador: </span>Marina</span> -->
      </p>
    </div>
    <dl class="mini-vitais">…</dl>
    <div class="cartao-agente__acoes">
      <button type="button" class="botao-icone cartao-agente__acao" data-ficha-acao="duplicar" data-ficha-id="ID"
              aria-label="Duplicar a ficha Marcos Valente" data-dica="Duplicar"><svg class="icone-ui" aria-hidden="true" focusable="false"><use href="#ic-duplicar"/></svg></button>
      …
    </div>
    <!-- continuar: <svg class="icone-ui cartao-agente__seta" aria-hidden="true"><use href="#ic-seta"/></svg> -->
  </div>
</li>
```

O `div.cartao-agente__corpo` é necessário porque o `li` é o *container* das consultas (`container: cartao / inline-size`), e um container não consulta a si mesmo. A ordem no DOM é foto, textos, vitais, ações. As ações vêm depois do link, então ficam por cima do `::after` estendido (mesmo `z-index`, ordem posterior).

### 2.5 Nomes acessíveis (começam pelo texto visível, A.7)

- **Link do Arquivo:** `nome · classeTexto[, em uso][, ilegível], abrir`. É novo: hoje o link só tem o nome.
- **Link da Central:**
  - "Continuar": `nome · classeTexto, continuar na ficha` (quando é a ficha aberta) ou `…, abrir`;
  - recentes: `nome · classeTexto, abrir`.
- **Link da campanha:** o de hoje (`js/ui-campanhas.js:469`): `nome · classe, sua ficha, abrir [só para ler]` ou `nome · classe, de <dono>, abrir só para ler`.
- **Ações:**

  | Ação | Nome acessível | Dica |
  |---|---|---|
  | Duplicar | "Duplicar a ficha X" | "Duplicar" |
  | Exportar | "Exportar a ficha X (.json)" | "Exportar" |
  | Excluir | "Excluir a ficha X" | "Excluir" |
  | Tirar | "Tirar X da campanha" | "Tirar da campanha" |

  A dica sempre repete o começo do nome acessível, então nenhuma informação mora só nela.

---

## 3. Ações como ícones clicáveis

| Ação | Onde | Ícone (sprite `index.html:44-76`, traço de 1,5 na grade de 24) | Cor em repouso | Confirmação e retorno |
|---|---|---|---|---|
| Duplicar | Arquivo | `#ic-duplicar` | `--papel-3` | Nenhuma. Aviso "Cópia criada" com [Abrir] e destaque do cartão novo (`destacarCartao`), como hoje |
| Exportar | Arquivo | `#ic-exportar` | `--papel-3` | Nenhuma. Aviso "Ficha exportada", como hoje |
| Excluir | Arquivo | `#ic-lixeira` | **`--erro`** (B.9.2 e B.9.9: em `--erro` também em repouso) | `OP.ui.confirmar` com perigo e aviso com **Desfazer** por 10 s (`excluirFicha` e `restaurarFicha`, sem mudança) |
| Tirar da campanha | campanha | **`#ic-tirar` (novo)**: `<symbol id="ic-tirar" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M8.5 12h7"/></symbol>`, logo depois de `ic-lixeira` | `--papel-3` (não é exclusão: A.7 reserva "Excluir") | `OP.ui.confirmar` ("Tirar … da campanha?"), sem mudança (`tirarDoCartao`) |

**Tamanho visual × alvo:**
- glifo de **20 px** em todas as faixas (`.cartao-agente__acao svg { width: 20px; height: 20px; stroke-width: 1.6 }`);
- alvo de **32×32** com mouse em ≥ 1024 (WCAG 2.5.8 ≥ 24, B.9.1 "pequeno 32");
- alvo de **44×44** em ≤ 1023 ou com `pointer: coarse` (`--cel-alvo`).

Uma propriedade do componente controla isso:

```css
.cartao-agente { --cartao-alvo: var(--cel-alvo); --cartao-recuo: calc(-1 * var(--e3)); --cartao-entre: var(--gap-alvos); }
@media (min-width: 1024px) and (pointer: fine) {
  .cartao-agente { --cartao-alvo: 32px; --cartao-recuo: calc(-1 * var(--e1-5)); --cartao-entre: var(--e1); }
}
.cartao-agente__acao { width: var(--cartao-alvo); height: var(--cartao-alvo); }
.cartao-agente__acoes { gap: var(--cartao-entre); margin-inline-end: var(--cartao-recuo); }
```

O espaço entre alvos é de **8 px** no toque (`--gap-alvos`, C.3) e de 4 px com mouse. `--cartao-recuo` puxa o grupo para a direita pela folga do alvo (12 ou 6 px), para que o glifo alinhe com a borda do texto.

**Sem caixa:** sobrescreve o `.botao-icone` base: `background: transparent; border-color: transparent` (a borda continua com 1 px transparente, para não deslocar nada) e `border-radius: var(--raio-2)`.

| Estado | Desenho |
|---|---|
| hover (só `hover: hover`) | `color: var(--papel)` e `background: var(--estado-hover)`; Excluir com `background: var(--erro-fundo)` |
| pressionado | `--estado-pressionado` |
| foco | o anel global `:focus-visible` (`--foco-largura`, `--cor-foco`) |
| desabilitado (Duplicar e Exportar de ficha ilegível) | `disabled`, `opacity: var(--opacidade-desabilitado)` |

**Alto contraste:** a regra `:root[data-tema="contraste"] .botao-icone { border: 2px solid var(--cor-borda) }` continua valendo. No alto contraste o ícone mostra o contorno do controle, de propósito.

**Posição:** a área `acoes` da grade (§5.1).
- Na **linha do nome** (à direita, `align-self: start`) sempre que cabe.
- No **pé**, à direita (`justify-self: end`), no Arquivo de cartão estreito.
- A campanha (0 ou 1 ícone) e a Central (nenhum) nunca usam o pé.

**Dica (B.9.14):** usa o mecanismo que já existe: `[data-dica]::after`, só em ≥ 1024, à esquerda do botão, 400 ms depois do hover, na hora no foco por teclado e escondida com Esc (`montarDicas` em `js/ui-app.js:638`). O botão precisa de `position: relative`. Remover `.cartao-agente__acoes .botao-icone::after { content: attr(title) }` (`css/style.css:17280`).

**Não disparar a abertura.** Os botões não ficam dentro do `<a>`. O `div.cartao-agente__acoes` tem `position: relative; z-index: var(--z-elevado)` e vem depois do link, então fica sobre o `::after`. O vão entre os ícones é do contêiner: tocar ali não abre a ficha. A seta da Central (`.cartao-agente__seta`) **não** é posicionada, então clicar nela abre a ficha. `aoClicarArquivo` já trata `[data-ficha-acao]` antes e retorna (`js/ui-fichas.js:1043`).

**Foco depois da ação** (os ícones somem no redesenho):
- **Excluir no Arquivo:** antes de `OP.fichas.excluir`, guardar o id do cartão seguinte na ordem visível (o anterior, se era o último). Depois de `atualizarListas()`, focar o link desse cartão ou, com a lista vazia, `#arquivo-titulo` (B.9.12; igual ao "Tirar" da campanha). Só quando `vistaAtual() === 'arquivo'`, porque `excluirFicha` também é chamada por Ações da ficha.
- **Duplicar no Arquivo:** depois do redesenho, devolver o foco ao mesmo botão (`[data-ficha-id="ID"][data-ficha-acao="duplicar"]`).
- **Tirar na campanha:** já está feito (`fx.foco`).

---

## 4. Sem "caixa imensa": moldura, números e estados

### 4.1 Moldura por faixa

| | ≤ 767: **linhas** | ≥ 768: **cartões leves** |
|---|---|---|
| Lista (`.grade-fichas`) | `gap: 0`, `border-top: 1px solid var(--linha-1)` | `gap: var(--e3)` (hoje `--e4`), sem borda |
| Fundo | nenhum | `--tinta-2` liso (saem o `radial-gradient` do tema e o `linear-gradient`) |
| Borda | só `border-bottom: 1px solid var(--linha-1)` | `1px solid var(--linha-1)` |
| Raio | 0 | `--raio-3` |
| Sombra em repouso | nenhuma | nenhuma (hoje `--sombra-2`) |
| Padding | `var(--e3) var(--e2)` | `var(--e3) var(--e3-5)` |
| Traço do tema | não | `::before` 32×2 em `--cor-tema`, `top: calc(var(--e0-5) * -0.5); left: var(--e3-5)` |
| Orelha (`::after` do `li`) | não | não (removida) |

O "Continuar" da Central usa a moldura de cartão em todas as larguras (`.cartao-agente--continuar`), porque está sozinho e precisa se destacar.

### 4.2 Estados

| Estado | Linhas (≤ 767) | Cartões (≥ 768) |
|---|---|---|
| Hover (só `hover: hover`) | `background: var(--estado-hover)` | `border-color: var(--linha-3); box-shadow: var(--sombra-2)`. **Sem** `translateY` (sai o `-3px`) |
| Foco no link (teclado) | `.cartao-agente:has(.cartao-agente__link:focus-visible)` com `outline: var(--foco-largura) solid var(--cor-foco); outline-offset: 2px` (regra que já existe, `:11927`; `.cartao-agente__link:focus-visible { outline: none }` continua) | igual |
| **Em uso** (ficha aberta, `--aberta`) | selo "Em uso" + `box-shadow: var(--filete)` (filete de 2 px em ouro à esquerda; fora da ficha, `--acento` é o ouro) | selo "Em uso" + `border-color: color-mix(in srgb, var(--latao) 42%, transparent)` |
| Ilegível (`--corrompida`) | selo "Ilegível" em `--erro`; Duplicar e Exportar desabilitados; vitais "Não foi possível ler esta ficha." | igual |
| Abrindo (`aria-busy="true"`) | `opacity: .6` (já existe) | igual |
| Novo (`--novo`, depois de Duplicar, Importar ou Desfazer) | animação `cartao-novo` atual (já cortada em movimento reduzido) | igual |
| Hover da seta (Continuar) | `transform: translateX(3px)` com `--dur-2` (cortado pelo movimento reduzido global) | igual |

- **Tema claro:** só tokens, nada a mudar.
- **Alto contraste:** cartões com `border: 2px solid var(--cor-borda)` e linhas com `border-bottom-width: 2px`; fundo `--tinta-3` (acrescentar `.cartao-agente` à lista "Superfícies sem transparência", `:11412`).
- **Mais contraste e transparência reduzida:** nada específico (não há vidro).

---

## 5. Layout por faixa

### 5.1 Grade interna (`.cartao-agente__corpo`)

```css
.cartao-agente__corpo {
  display: grid;
  grid-template-columns: var(--cartao-foto) minmax(0, 1fr) auto;
  grid-template-areas: "foto textos acoes" "foto vitais vitais";
  align-items: center;
  gap: var(--e2) var(--e3);
}
/* Arquivo: por padrão as 3 ações descem para o pé */
.cartao-agente--arquivo > .cartao-agente__corpo {
  grid-template-columns: var(--cartao-foto) minmax(0, 1fr);
  grid-template-areas: "foto textos" "foto vitais" "acoes acoes";
}
/* … e sobem para a linha do nome quando cabem: alvo 44 → cartão ≥ 25rem; alvo 32 (mouse, ≥ 1024) → ≥ 22.5rem */
@container cartao (min-width: 25rem) { .cartao-agente--arquivo > .cartao-agente__corpo { /* áreas do padrão geral */ } }
@media (min-width: 1024px) and (pointer: fine) {
  @container cartao (min-width: 22.5rem) { .cartao-agente--arquivo > .cartao-agente__corpo { /* idem */ } }
}
/* Faixa de uma linha (Continuar da Central; recentes e campanha numa coluna larga) */
@container cartao (min-width: 40rem) {
  .cartao-agente:not(.cartao-agente--arquivo) > .cartao-agente__corpo {
    grid-template-columns: var(--cartao-foto) minmax(12rem, 1fr) minmax(0, 28rem) auto;
    grid-template-areas: "foto textos vitais acoes";
  }
}
/* Estreito (≤ 359): os vitais passam por baixo da foto para "SAN 22/33" caber */
@media (max-width: 359px) { … grid-template-areas: "foto textos acoes" "vitais vitais vitais" (Arquivo: + "acoes acoes") }
```

**Conta dos limites.**
- Com toque: padding 28 + foto 56 + vãos 24 + 3 alvos de 44 com 2×8 (148) + nome mínimo de 9rem (144) = 400 px, ou seja **25rem**.
- Com mouse: 3×32 + 2×4 = 104, então **22.5rem**.

**Atenção:**
- `container-type` traz *layout containment*, o que torna o `li` um contexto de empilhamento. A dica fica dentro do próprio cartão, à esquerda do ícone, então nada é cortado.
- Pôr o CSS novo numa **seção nova no fim de `css/style.css`** ("33. CARTÕES DE FICHA ENXUTOS"), para vencer `.botao-icone { width/height }` de `:10753` e `:11627` com a mesma especificidade.

### 5.2 Tabela por faixa

Ações do Arquivo: "linha" = na linha do nome; "pé" = linha própria embaixo.

| Faixa | Viewports de teste | Modo | Colunas (Arquivo · recentes · campanha) | Largura do cartão | Ações do Arquivo | Altura alvo (nome e meta em 1 linha) |
|---|---|---|---|---|---|---|
| estreito ≤ 359 | 320×568 | linhas | 1 · 1 · 1 | 288 | pé | Arquivo ≤ 150; outros ≤ 106 |
| celular 360–767 | 360×740, 390×844, 430×932 | linhas | 1 · 1 · 1 | 328–398 (744 do iPad mini: 696) | pé (linha a partir de 25rem) | Arquivo ≤ 150; outros ≤ 106 (Central ≈ 100, campanha ≈ 101) |
| tablet 768–1023 e paisagem baixa | 768×1024, 844×390 | cartões | 2 · 2 · 2 | ≈ 309–481 | pé até 25rem; linha acima | pé ≤ 150; linha ≤ 108 |
| desktop 1024–1279 | 1024×768 | cartões | 2 · 2 · 2 | 466–594 | linha (32; 44 com toque) | ≤ 104 (≤ 108 com toque) |
| desktop largo 1280–1599 | 1280×800, 1440×900 | cartões | 3 · 3 · 3 | 392–451 | linha | ≤ 104 |
| amplo ≥ 1600 | 1920×1080, 2560×1440 | cartões | **4** · 4 · 4 | Arquivo 371–415 (`.arquivo` em `max-width: var(--largura-ficha)`); Central e campanha 335 (ficam em 1440) | linha | ≤ 104 |
| "Continuar" da Central | ≥ 1024 (cartão ≥ 40rem) | faixa | — | largura do conteúdo | — | ≤ 88 (foto 56 + 24 + 2) |

A conta das alturas usa os tokens:
- linha de textos = 23 + 2 + 15,6 (17,6 com selo); vitais = 24; vão de linha = 8;
- cartão com mouse ≈ 12 + 42,6 + 8 + 24 + 12 + 2 ≈ **101**;
- pé = + 8 + 44 e `padding-bottom: var(--e1)`, ≈ **145**.

Por que a campanha e a Central podem ir a 4 colunas em 1440: cartão de 335 − 28 − 56 − 24 − 32 dá 195 px para o nome. Já o Arquivo, com 3 ícones, precisa de 1760.

### 5.3 Wireframes

Convenções: `(MV)` é a foto ou o monograma; `▌` é o filete ouro de "em uso"; `▬▬──` é a barra de 3 px; `⧉ ⇪ 🗑 ⊖ →` são glifos de 20 px sem caixa.

```
ARQUIVO · CELULAR 390×844 (lista de linhas; ≈ 145 px por linha, hoje ≈ 330)
+--------------------------------------+
| (selo) Dossiê            [conta][lupa]|
+--------------------------------------+
| • REGISTROS DESTE NAVEGADOR          |
| Arquivo de agentes                   |
| 4 agentes registrados                |
| [+ Nova ficha    ] [Importar .json ] |
|          [Backup de todas]           |
| [Buscar por nome, jogador, origem…]  |
| (Todas)(Combatente)(Especialista)(O~ |
| ORDENAR [Atualizadas recentemente v] |
|--------------------------------------|  fio linha-1
|▌(MV) Marcos Valente                  |
|▌ 48  COMBATENTE · NEX 40%  [EM USO]  |
|▌     PV 31/72   PE 9/24   SAN 22/33  |
|▌     ▬▬▬───     ▬▬───     ▬▬▬▬──     |
|▌                    ⧉     ⇪     🗑   |  pé: alvos de 44, 8 px entre, Excluir em --erro
|--------------------------------------|
| (RM) Rafael Moura                    |
|      OCULTISTA · NEX 55%             |
|      PV 18/54   PE 25/88  SAN 14/70  |
|                     ⧉     ⇪     🗑   |
|--------------------------------------|
| ( ?) Sem nome                        |
|      SEM CLASSE · NEX 5%             |
|      Vitais calculados após escolher a classe. |
|                     ⧉     ⇪     🗑   |
|--------------------------------------|
| Ferramenta de fã, não oficial. …     |
+--------------------------------------+
| (ok) Ficha "Rafael Moura" excluída. [Desfazer] [X] |  faixa de avisos (44)
+--------------------------------------+
| [Central][Arquivo 4][Campanhas][Ficha][Rolagens]   |
+--------------------------------------+

ARQUIVO · TABLET 768×1024 (2 colunas de 354; ações no pé)
| +----------------------------------+ +----------------------------------+ |
| |—(MV) Marcos Valente              | | (RM) Rafael Moura                | |
| |  56  COMBATENTE · NEX 40% EM USO | |  56  OCULTISTA · NEX 55%         | |
| |      PV 31/72  PE 9/24  SAN 22/33| |      PV 18/54 PE 25/88 SAN 14/70 | |
| |                     ⧉    ⇪    🗑 | |                     ⧉    ⇪    🗑 | |
| +----------------------------------+ +----------------------------------+ |

ARQUIVO · DESKTOP 1440×900 (3 colunas de 451; ≈ 101 px; hoje ≈ 345)
| • REGISTROS DESTE NAVEGADOR                                                                       |
| Arquivo de agentes                             [+ Nova ficha] [Importar .json] [Backup de todas] |
| 4 agentes registrados                                                                             |
| [Buscar…                          ] (Todas)(Combatente)(Especialista)(Ocultista)(…)  ORDENAR [v] |
| Dica: arraste um arquivo .json …                                                                  |
| +——————————————————————————————+ +——————————————————————————————+ +——————————————————————————————+ |
| |—(MV) Marcos Valente   ⧉ ⇪ 🗑| | (RM) Rafael Moura      ⧉ ⇪ 🗑| | (HP) Helena Prado      ⧉ ⇪ 🗑| |
| |  56  COMBATENTE·NEX 40% EM USO| |  56  OCULTISTA · NEX 55%      | |  56  ESPECIALISTA · NEX 25%   | |
| |      PV 31/72 PE 9/24 SAN 22/33| |    PV 18/54 PE 25/88 SAN 14/70| |    PV 20/38 PE 12/25 SAN 30/32| |
| |      ▬▬▬──    ▬▬──   ▬▬▬▬──   | |      ▬▬──    ▬▬▬──   ▬──      | |      ▬▬▬──   ▬▬▬──  ▬▬▬▬▬▬   | |
| +——————————————————————————————+ +——————————————————————————————+ +——————————————————————————————+ |
| +——————————————————————————————+                                                                  |
| | ( ?) Sem nome          ⧉ ⇪ 🗑 |   (dica à esquerda do ícone no hover/foco: "Excluir")           |
| |      SEM CLASSE · NEX 5%      |                                                                  |
| |      Vitais calculados após escolher a classe.                                                   |
| +——————————————————————————————+                                                                  |

ARQUIVO · AMPLO 1920×1080 (.arquivo até 1760; 4 colunas de ≈ 415)
| [card] [card] [card] [card]                                                                        |
| [card] …                                                                                           |
```

```
CENTRAL · CELULAR 390×844                       CENTRAL · DESKTOP 1440×900 (herói sem mudança)
+--------------------------------------+        | CONTINUAR DE ONDE PAROU                                                     |
| (herói, bússola, Nova ficha, Importar)|        | +-------------------------------------------------------------------------+ |
| CONTINUAR DE ONDE PAROU              |        | |—(MV) Marcos Valente [EM USO]   PV 31/72 ▬▬▬─  PE 9/24 ▬▬──  SAN 22/33  → | |
| +----------------------------------+ |        | |  56  COMBATENTE · NEX 40%                       (faixa de uma linha, ≈ 82 px)| |
| |(MV) Marcos Valente             → | |        | +-------------------------------------------------------------------------+ |
| | 48  COMBATENTE · NEX 40% EM USO  | |        | ATUALIZADAS RECENTEMENTE                               Ver arquivo completo → |
| |     PV 31/72  PE 9/24  SAN 22/33 | |        | +-----------------------+ +-----------------------+ +-----------------------+ |
| +----------------------------------+ |        | | (RM) Rafael Moura     | | (HP) Helena Prado     | | ( ?) Sem nome         | |
| ATUALIZADAS RECENTEMENTE  Ver arq. → |        | |      OCULTISTA·NEX 55%| |      ESPECIALISTA·25% | |      SEM CLASSE·NEX 5%| |
|--------------------------------------|        | |      PV 18/54 PE 25/88| |      PV 20/38 PE 12/25| |      Vitais calcul…   | |
| (RM) Rafael Moura                    |        | +-----------------------+ +-----------------------+ +-----------------------+ |
|      OCULTISTA · NEX 55%             |        | SITUAÇÃO DO ARQUIVO  Agentes 4 · Neste navegador · 48 KB de ~5 MB ·          |
|      PV 18/54  PE 25/88  SAN 14/70   |        |   Última atualização agora há pouco · Fontes 10 de 10  [Backup de todas][Fontes]|
|--------------------------------------|        | Ferramenta de fã, não oficial. …                                              |
| (HP) Helena Prado …                  |
|--------------------------------------|
| SITUAÇÃO DO ARQUIVO …                |
+--------------------------------------+
```

```
CAMPANHA · CELULAR 390×844 · MESTRE (linhas ≈ 101)    CAMPANHA · DESKTOP 1440×900 · MESTRE (3 colunas de 451)
| FICHAS   2 fichas                    |                 | FICHAS   2 fichas                                                       |
| [■] Jogadores veem as fichas uns …   |                 | [■] Jogadores veem as fichas uns dos outros                             |
|--------------------------------------|                 | +——————————————————————————————+ +——————————————————————————————+       |
| (MV) Marcos Valente               ⊖  |                 | |—(MV) Marcos Valente        ⊖ | |—(ft) Rafael Moura          ⊖ |       |
|  48  COMBATENTE · NEX 40%  👤 Dante  |                 | |  56  COMBATENTE · NEX 40%     | |  56  OCULTISTA · NEX 55%      |       |
|      PV 31/72   PE 9/24   SAN 22/33  |                 | |      👤 Dante (quebra se faltar espaço)| 👤 Marina                  |       |
|--------------------------------------|                 | |      PV 31/72 PE 9/24 SAN 22/33| |    PV 18/54 PE 25/88 SAN 14/70|       |
| (ft) Rafael Moura                 ⊖  |                 | +——————————————————————————————+ +——————————————————————————————+       |
|  48  OCULTISTA · NEX 55%   👤 Marina |                 |                                                                         |
|      PV 18/54   PE 25/88  SAN 14/70  |                 | JOGADOR (chave ligada): a própria ficha com [SUA FICHA] e ⊖;            |
|--------------------------------------|                 | as dos outros com 👤 <dono> e sem ⊖                                     |
```

---

## 6. Arquivos e mudanças concretas

### 6.1 `index.html`
- Sprite: `<symbol id="ic-tirar" …>` logo depois de `ic-lixeira` (`:61`).
- `#central-recentes` (`:233`): `class="recentes"` passa a `class="grade-fichas"`.
- `#lista-fichas` (`:299`): `class="arquivo__grade grade-fichas"`.
- `#campanha-grade` (`:367`): `class="campanha__grade grade-fichas"`.
- `<script src="js/tests-cartoes.js"></script>` depois de `tests-campanhas.js` (`:2492`).

### 6.2 `js/ui-fichas.js`
- **`criarFoto(resumo)`** (nova): `img.retrato-mini.cartao-agente__foto` se `resumo.retrato`; senão `.monograma.cartao-agente__foto`, com o selo do elemento só quando `resumo.tema` existe. O `criarMonograma(resumo, classe)` atual continua, porque "Adicionar ficha" da campanha o usa com `monograma--pequeno`.
- **`criarVitais(resumo, semVitais)`**: troca `classeExtra` por `semVitais` (o texto do caso). Sai o `title`. A barra continua dentro do `dd` (o HTML não permite outro filho em `dl > div`) e é posicionada pelo CSS.
- **`criarCartaoFicha(resumo, opcoes)`** (nova; DOM de §2.4). Opções:
  - `variante`;
  - `elemento` (`'li'` ou `'article'`);
  - `href`, `rotulo` (aria-label), `atributos` (do item), `atributosLink`;
  - `classes`, `selos: [{ texto, erro }]`, `dono`;
  - `acoes: [{ icone, rotulo, dica, perigo, desativado, atributos }]`;
  - `seta`, `semVitais`, `tema` (aplicar `aplicarCorTema`).
  - Tudo por `textContent` e `setAttribute`, nunca por `innerHTML`.
- **`cartaoDoArquivo(resumo)`** substitui `criarCartao` (`:515`). Monta as opções a partir de `ACOES_CARTAO`, que ganha `dica`, e das regras atuais: `disabled` em Duplicar e Exportar se `corrompida`; selos Em uso e Ilegível.
- **`cartaoDaCentral(resumo, continuar)`**: `article` com seta e rótulo "continuar na ficha" quando é o principal; `li` nos recentes.
- **`resumir()`** (`:260`): apagar `delete dados.retrato`. Arquivo e Central passam a mostrar a foto.
- **`desenharCentral()`** (`:444`): `criarDestaque` passa a `cartaoDaCentral(principal, true)` e `criarLinhaRecente` passa a `cartaoDaCentral(r)`.
- **Remover** `criarDestaque`, `criarLinhaRecente`, `criarTempo` (deixa de ter uso; sai também de `pecas`) e `textoOrigemTrilha`. Ficam `tempoRelativo`, `hora` e `dataCurta`, usados pela Central e pelo status.
- **`excluirFicha`** e **`duplicarFicha`**: o foco descrito em §3.
- **Exportar** em `pecas`: `resumoDeFicha`, `criarVitais`, `criarMonograma`, `criarFoto`, `criarCartaoFicha`, `cartaoDoArquivo`, `cartaoDaCentral`, `nomeExibido`.

### 6.3 `js/ui-campanhas.js`
- **`criarCartaoDeFicha(f, contexto)`** (`:432`): passa a chamar `pecas.criarCartaoFicha` com:
  - `variante: 'campanha'`;
  - `atributos: { 'data-ref': ref }`;
  - o `rotulo` de hoje;
  - `selos: minha ? [{ texto: 'Sua ficha' }] : []` e `dono: minha ? '' : dono`;
  - `acoes: podeTirar ? [{ icone: 'tirar', rotulo: 'Tirar ' + nome + ' da campanha', dica: 'Tirar da campanha', atributos: { 'data-tirar': ref } }] : []`;
  - `semVitais` = "Carregando vitais…" ou "Não foi possível ler esta ficha.".

  Sem resumo, monta um resumo mínimo (`nome`, `monograma` por `OP.uiFichas.monograma`, `classeTexto: ''`). O `contexto` (`{ campanhaId, papel, guardado }`) tem padrão em `fx` e em `OP.campanhas.estado`. Exportar `OP.uiCampanhas.criarCartaoDeFicha`, para os testes.
- **Remover** `atualizarTempos` (`:550-557`), a chamada em `desenharFichas` (`:569-571`, que passa a só `return`) e o `data-atualizado`.
- `focoDaGrade`, `tirarDoCartao` e o foco depois de Tirar não mudam: os seletores `.cartao-agente__link`, `[data-tirar]` e `li[data-ref]` continuam.

### 6.4 `css/style.css`

**Substituir:**

| Trecho | O que fazer |
|---|---|
| `.mini-vitais` … `.carimbo-tempo` (`:2617-2695`) | vitais de uma linha (§2.1); sai `--grande` e sai `.carimbo-tempo` |
| `.arquivo__grade` (`:3407-3413`) | só `margin-top: var(--e5)` |
| bloco "Cartão de agente" (`:3419-3623`) | componente novo |

**Seção nova no fim** ("33. CARTÕES DE FICHA ENXUTOS"):
- `.grade-fichas`: 1, 2, 3 ou 4 colunas; `gap` e fio por faixa;
- `@media (min-width: 1600px) { .arquivo { max-width: var(--largura-ficha); } }`;
- `.cartao-agente` (container, moldura por faixa, estados), `__corpo`, `__foto`, `__textos`, `__nome`, `__link` (+ `::after` estendido), `__meta`, `__classe`, `__selo` dentro de `__meta`, `__dono`, `__acoes`, `__acao`, `__seta`, `--continuar`, `--aberta`, `--corrompida`;
- as container queries de §5.1;
- alto contraste.

**Remover (código morto depois da troca):**

| O que | Onde |
|---|---|
| `.monograma--grande` | `:2609` |
| `.destaque*` | `:2961-3104`; `:10381-10413`; listas de `:10549`, `:10691`, `:10705`, `:10718` e `:11415`. Cuidado: não tocar em `.campo__destaque`, `.dialogo__destaque` nem `.pericia--destaque` |
| `.recente*` | `:3106-3174` e `:10415` |
| `.cartao-agente__link`, `.cartao-agente__acao` e `.recente__link` na lista dos 44 px | `:11944-11946` |
| bloco "Arquivo ≥ 1024" | `:17215-17293` |
| `.cartao-agente__acoes` com toque | `:17400-17403` |
| `.cartao-campanha__*` e `.retrato-mini` antigos | `:19051-19097` e `:19166-19170` (o `.campanha__convite .botao` desta última regra fica) |
| `.campanha__grade` nas regras de `.campanhas__grade` | `:18636-18658`; a lista de campanhas continua igual |

**Central:**
- `.central__grade` vira uma coluna em todas as faixas: `display: grid; grid-template-columns: minmax(0,1fr); gap: var(--e6)`, sem `grid-template-areas`. Apagar as variantes `:2923-2947`, `:10264-10277`, `:13560` (só a margem) e `:17147-17160`.
- Apagar `.status-arquivo__linha:nth-child(4) { display: none }` (`:17197-17200`): a data saiu do cartão.

**Regra para tudo:**
- `node docs/redesign/tools/contar-literais.mjs css/style.css` continua com **0 fora**;
- espaço só por `--e*`, `--gap-alvos` e `calc(N * var(--e1))`;
- px literal só em largura e altura (foto, alvo, glifo, traço) e em bordas de 1 a 2 px;
- nenhum hex novo; `color-mix` só sobre tokens.

### 6.5 Auditorias de alvo (o link estendido mede o cartão)
- `js/ui-auditoria.js:196-198` e `docs/redesign/tools/capturar.mjs:217-218`: acrescentar `el.classList.contains('cartao-agente__link') ? el.closest('.cartao-agente') : …`. É a mesma regra que já existe para `derivado__abrir`: o alvo real é o cartão inteiro, pelo `::after`.
- Com isso o link deixa de precisar de `min-height: 44px`, e o nome não ganha 21 px vazios no toque.

### 6.6 Roteiro, documentação e contagem
- `docs/campanhas/tools/roteiro.mjs`:
  - `:255`: tirar `/Atualizada/`;
  - `:273`: conferir `.cartao-agente__dono` com `textContent === 'Jogador: Marina'` (em vez de "JOGADOR: MARINA" no `innerText`);
  - `:335`: `allInnerTexts` do link continua valendo (o link segue só com o nome).
- `README.md:166`: `{ total: 678, aprovados: 678, falhas: 0 }`.
- `DESIGN.md`:
  - frontmatter `card-agent` (`padding: "12px 14px"`);
  - "Central e Arquivo (≥ 1024px)" (`:303`), reescrito;
  - "Cartão de ficha da campanha" (`:325`), reescrito;
  - subseção nova "Cartão de ficha (enxuto)" com §2 a §5 em resumo;
  - em "Dica de botão de ícone", citar as ações de cartão.
- `docs/redesign/02-arquitetura.md` (B.9.2 "Uso", B.9.5 "cartão de agente", C.2 Arquivo, C.6.1, C.6.2) e `docs/campanhas/PLANO.md §7.3`: uma linha "Revisto em `docs/cartoes-enxutos/PLANO.md`".
- **Impressão:** não se aplica. `css/print.css:134-137` esconde `.vista--central`, `--arquivo`, `--campanhas` e `--campanha`, e nenhum CSS de impressão cita as classes removidas (já conferido por grep). Rodar `impressao.mjs --comparar` só para confirmar que não houve diferença.

---

## 7. Testes (o total sobe de 668 para 678)

Arquivo novo `js/tests-cartoes.js`, com `OP.testesCartoes({ fichaDeTeste })`, ligado no `concat` de `js/tests.js:918` e no `index.html`. Os casos são síncronos e montam o DOM pelas `pecas`, sem desenhar telas.

1. **Arquivo, anatomia:** `cartaoDoArquivo` com retrato válido. Espera `LI` / `img.retrato-mini` / nome / "Ocultista · NEX 35%" / 3 `.mini-vital` / 0 de `time, .cartao-agente__detalhes, .cartao-agente__codigo, .cartao-agente__topo`.
2. **Arquivo, ações:** 3 `.cartao-agente__acao` com `data-ficha-acao` duplicar, exportar e excluir. Os `use` são `#ic-duplicar`, `#ic-exportar` e `#ic-lixeira`; `aria-label` começa pela `data-dica`; sem `title`; Excluir com `botao-icone--perigo`.
3. **Ficha aberta:** `--aberta`, selo "Em uso", rótulo do link com ", em uso, abrir".
4. **Ilegível:** Duplicar e Exportar `disabled`, Excluir ativo; selo "Ilegível"; "Não foi possível ler esta ficha.".
5. **Sem classe:** `.mini-vitais--vazio` com "Vitais calculados após escolher a classe.".
6. **Jogando sem Sanidade:** 2 `.mini-vital` (`pv`, `pe` com `--pd`).
7. **Nome vazio:** "Sem nome" e `cartao-agente__link--vazio`.
8. **Campanha:** `OP.uiCampanhas.criarCartaoDeFicha`. Com permissão: 1 `[data-tirar]` com `#ic-tirar`, "Tirar Ana Lima da campanha" e dica "Tirar da campanha". Sem permissão: 0. `minha`: selo "Sua ficha", sem `.cartao-agente__dono`. De outra pessoa: `.cartao-agente__dono` com `textContent` "Jogador: Marina". Sem `time`.
9. **Central:** o principal é `ARTICLE`, sem botões, com `.cartao-agente__seta`, rótulo "…, continuar na ficha". Os recentes são `LI`, sem botões.
10. **Sprite e grades:** `#ic-tirar` existe; `#lista-fichas`, `#central-recentes` e `#campanha-grade` têm `.grade-fichas`.

Nenhum teste antigo lê o DOM dos cartões. Os de `resumoDeFicha` (`tests-campanhas.js:79-95`) continuam valendo.

---

## 8. Fora do escopo

- Busca, filtros, ordenação, arrastar, seleção múltipla, menu "⋯", visualização em lista/grade alternável, paginação ou qualquer função nova.
- Mudar a lista de campanhas (`.bloco-campanha`), a capa, o convite e a janela Adicionar ficha.
- Mudar dados salvos (`localStorage`, `op_idx_v2`), rotas, o Worker ou o servidor.
- Mudar a quantidade de recentes (`MAXIMO_RECENTES` = 5), o placeholder da busca, os textos de confirmação e de aviso e o Desfazer.
- Mudar a ficha, as Ações da ficha e a impressão.

---

## 9. Aceite mensurável

Fixtures de `docs/redesign/fixtures`; campanha pelo `roteiro.mjs`. Temas escuro, claro e alto contraste.

1. **Altura:** `getBoundingClientRect().height` de cada `#lista-fichas > li`, `#central-recentes > li`, `#central-continuar > article` e `#campanha-grade > li` dentro da tabela §5.2. O relatório compara com as de hoje (Arquivo ≈ 345 / 330, campanha ≈ 260, destaque ≈ 350).
2. **Colunas:** número de valores de `getComputedStyle(grade).gridTemplateColumns`:

   | Viewport | Colunas |
   |---|---|
   | 320, 390, 430 | 1 |
   | 768, 1024 | 2 |
   | 1280, 1440 | 3 |
   | 1920, 2560 | 4 |

3. **Ações:**
   - **Mouse em ≥ 1024:** os ícones ficam na linha do nome em todas as larguras.
   - **≤ 767 e tablet:** os ícones do Arquivo ficam no pé.
   - **Medida do alvo:**
     - 32×32 com mouse e 44×44 no toque;
     - entre alvos: ≥ 8 px no toque, 4 px com mouse.
   - `OP.ui.auditarAlvosToque()` dá **0** em ≤ 1023 nas três telas. No `capturar.mjs`, `alvos.menor24 = 0` e, com toque, `menor44 = 0`.
4. **Sem overflow:**
   - `document.documentElement.scrollWidth ≤ innerWidth` de 320 a 2560;
   - em cada cartão, `.cartao-agente__corpo.scrollWidth ≤ clientWidth`;
   - nomes longos ("Helena Prado Vasconcelos de Albuquerque") e "Ocultista · Nível 3 · NEX 15%" quebram linha sem cortar.
5. **Comportamento:**
   - o clique no ícone não muda `location.hash`, e o clique em qualquer outro ponto do cartão abre `#/ficha/…` ou `#/campanha/…/ficha/…`;
   - Excluir confirma e oferece Desfazer, e o foco vai ao cartão seguinte;
   - Duplicar devolve o foco ao mesmo botão;
   - Tirar confirma e o foco vai ao seguinte;
   - Esc esconde a dica sem mover o foco.
6. **Acessibilidade:**
   - `auditarTitulos()` e `auditarAcessibilidade()` sem falhas;
   - axe sem graves nem críticos (`capturar.mjs`);
   - todo ícone tem nome que começa pela dica;
   - nenhum texto abaixo de 12 px.
7. **Literais e testes:**
   - `contar-literais.mjs` com **0** fora;
   - `OP.runTests()` com **678/678**;
   - `comparar.mjs` sem diferenças fora de `central-fichas`, `arquivo` e `confirmar`;
   - `ida-e-volta.mjs` e `impressao.mjs` sem diferenças;
   - roteiro das campanhas sem falhas (com as conferências de §6.6).
8. **Capturas** em `docs/cartoes-enxutos/evidencias/`:
   - `capturar.mjs --telas central-fichas,arquivo,confirmar --viewports 320x568,390x844,768x1024,1024x768,1280x800,1440x900,1920x1080 --temas escuro,claro,contraste`;
   - as 6 capturas da campanha pelo `roteiro.mjs`.

---

## 10. Ordem de implementação

1. `index.html`: `#ic-tirar`, as classes `grade-fichas` e o script de testes (com o arquivo `tests-cartoes.js` ainda vazio).
2. `js/ui-fichas.js`: `criarFoto`, `criarVitais` e `criarCartaoFicha`, depois `cartaoDoArquivo` e `cartaoDaCentral`; `resumir` com foto; Central e Arquivo usando o construtor; foco depois de Excluir e Duplicar; remoção das funções mortas.
3. `js/ui-campanhas.js`: cartão pelo construtor; sai `atualizarTempos`; exporta o construtor.
4. `css/style.css`: seção 33 nova, depois remoção do código morto e da Central em grade de áreas. Rodar `contar-literais` a cada passo.
5. Auditores (`ui-auditoria.js`, `capturar.mjs`).
6. `js/tests-cartoes.js` (10 casos), README (678) e roteiro.
7. Medições de §9, capturas e, por fim, `DESIGN.md` e as notas em `02-arquitetura.md` e `campanhas/PLANO.md`.

---

## 11. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Container query sem suporte (navegador antigo) | O padrão sem consulta é o **pé**, que funciona em qualquer largura. A consulta só sobe os ícones |
| `.botao-icone` genérico vencendo (`width: 40px` em `:10753`, borda no alto contraste) | CSS novo no fim do arquivo. O alto contraste mantém a borda de propósito |
| Fotos grandes no Arquivo (data URL de até `retratoMaxChars`) | `decoding="async"`. A ficha já é lida por `resumir`, então não há leitura nova |
| Remoção de `.destaque` pegar classes parecidas | Só `.destaque` e `.destaque__*`. Conferir com grep depois |
| Foco que se perde no redesenho | Testado em §9.5 |

---

## Decisões que o usuário pode querer revisar

1. **Celular:** as três ações do Arquivo ficam numa linha própria no pé (≈ 145 px por ficha). A alternativa é um único "⋯" que abre uma gaveta com Duplicar, Exportar e Excluir (≈ 100 px, um toque a mais).
2. **Saem de vez do cartão:** registro, origem e trilha, jogador (Arquivo), "Atualizada…" (todos os lugares), Defesa e tema (Central). A busca continua achando por jogador, origem, trilha e registro.
3. **Campanha:** o dono continua visível ("👤 Marina"), por ser essencial para o mestre. "Atualizada há…" sai.
4. **Central:** o "Continuar" perde o botão grande (o cartão inteiro continua) e as recentes ganham vitais e perdem a hora. A Central passa a uma coluna.
5. **≥ 1600:** o Arquivo alarga para 1760 px para ter 4 colunas. Central e campanha ficam em 1440 (4 colunas mais estreitas). Alternativa: ficar em 3 colunas.
6. **Ícone de "Tirar da campanha":** é novo, `ic-tirar` (⊖). Alternativa: o X (`ic-fechar`).
7. **Foto:** passa a aparecer também no Arquivo e na Central.
8. **Alto contraste:** os ícones de ação mantêm a borda de 2 px (contorno do controle).

### Critical Files for Implementation
- /home/user/fichas-op/js/ui-fichas.js
- /home/user/fichas-op/js/ui-campanhas.js
- /home/user/fichas-op/css/style.css
- /home/user/fichas-op/index.html
- /home/user/fichas-op/js/ui-auditoria.js (com /home/user/fichas-op/docs/redesign/tools/capturar.mjs e o novo /home/user/fichas-op/js/tests-cartoes.js)
