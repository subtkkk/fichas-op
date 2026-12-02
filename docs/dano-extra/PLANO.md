# Danos extras, ataque com dano e aba Combate: plano de implementação

Branch `claude/dano-extra` (PR #35, aberto). Este plano substitui o modelo de a9734e6 (`ataque.danoExtra`, uma fórmula de texto) por uma lista. Também junta o dano ao botão "Rolar ataque", agrupa o resultado do dano por tipo e traz alguns ajustes pequenos na aba Combate. Tudo em HTML, CSS e JS puros, em português, sem texto do livro e sem mexer em `VERSAO_MODELO` (continua 14).

Precedente: os planos anteriores foram salvos em `docs/<tema>/PLANO.md`. Se o usuário quiser, este texto pode virar `docs/dano-extra/PLANO.md`.

---

## 0. Decisões em uma página

| Tema | Decisão |
|---|---|
| Modelo | `ataque.danosExtras: [{ id, formula, tipoDano }]`. `tipoDano` vazio quer dizer "Mesmo tipo", ou seja, o tipo do ataque, e acompanha o ataque se o tipo dele mudar. Limite de **10** por ataque (o mesmo `MAX_BONUS_ITEM` dos bônus de item). |
| Conversão | Um `danoExtra` de texto (de a9734e6) vira o 1º item da lista, sem tipo, e a chave antiga some. A conversão olha o conteúdo, não a versão (como `migrarRitual`). Roda em `migrar` e também no início de `novoAtaque`. |
| Botão "Rolar ataque" | Rola **sempre** o teste e o dano numa ação só. Se o teste for crítico, o dano sai crítico. Não há preferência para desligar. |
| "Rolar dano" do cartão | Fica. Rola **só o dano** (para rerrolar, ou para ataque que não precisa de teste), crítico se a caixa "Crítico" estiver marcada. Passa a ter **contorno na cor do PV**, como ação de apoio. |
| Quando o dano **não** rola junto | (a) o ataque não tem fórmula de dano (silencioso); (b) a Defesa do alvo foi informada e o total não alcança, mesmo num crítico; (c) a Defesa não foi informada **e** há poder preparado para o dano (assim o PE não sai num erro); (d) fórmula inválida ou PE insuficiente para o preparado de dano (aviso). Nesses casos o teste vale normalmente. |
| Munição e preparados | A munição sai uma vez, no teste. Os preparados de ataque são cobrados no teste. Os preparados de dano só são cobrados quando o dano rola. |
| Caixa "Crítico" | Não se marca mais sozinha depois de um ataque, **a não ser** quando o teste foi crítico e o dano não rolou junto (casos b, c, d). |
| Painel de Rolagens | O botão "Rolar dano" (ou "Rolar dano (crítico)") aparece só quando o dano não rolou (b, c, d). Se o dano rolou, não há botão: para rerrolar, usa-se o do cartão. |
| Faixa "Último resultado" | O número grande é o **total do ataque**. O texto diz o dano primeiro: "Dano 30 (crítico) · Balístico 27 + Perfuração 3". |
| Histórico | Duas linhas: "Ataque: X" (total do teste) e "Dano: X" (total do dano). Se o dano não rolou, só a do ataque, com " · dano não rolado". |
| Agrupamento | Dano principal, bônus de dano e bônus de poderes ficam no tipo do ataque. Cada extra fica no seu tipo (vazio = o do ataque). Ataque sem tipo forma o grupo "sem tipo". Ordem: o grupo do ataque primeiro, os outros na ordem em que aparecem. O crítico multiplica só os dados do dano principal. |

---

## 1. Estado atual (conferido no código e nas capturas)

- **a9734e6** fez estas mudanças:
  - `ataquePadrao().danoExtra = ''` (`js/state.js:340`).
  - `estadoAtaques` com `danoExtraValido` e `danoExtraErro` (`js/calc.js:1578-1587`).
  - `rolarDano` rola o extra sem `multDados`, com `rotulo: 'extra'` e `extra: true`, e confere as duas fórmulas antes de `cobrarPreparados` (`js/rolagens.js:206-253`).
  - Campo "Dano extra" em `htmlAtaque` (`js/ui.js:986-989`), validação em `desenharAtaques` (`:2335-2338`), `resumoAtaque` (`:2308-2321`), prefixo "extra" em `criarTermo` (`:2558`) e em `resumoHistorico` (`:2592`).
  - CSS `.ataque__campo--dano-extra` e `.ataque__formula-extra` (`css/style.css:6268, 6287-6290`).
  - 6 testes (`js/tests.js:237-238` e `:654-659`), README `:71` e total 686.
- `mesclarComPadrao` mantém as chaves extras do salvo, então `danoExtra` sobrevive em `completarPadroes`. Já `sanitizar` descarta a chave e avisa "Campos ignorados", porque ela não está no molde. Por isso a conversão precisa rodar em `migrar`, que é chamado pelos dois.
- O padrão da lista com "+" é o dos bônus de item:
  - estado: `bonusItemPadrao`, `novoBonusItem`, `MAX_BONUS_ITEM`, `LIMITES_LISTA['inventario.itens[].bonus']`, `MOLDES_LISTA['inventario.itens.bonus']`;
  - tela: `criarLinhaBonus`, `adicionarBonus`, `removerBonus` com `OP.ui.removerDeLista` (Desfazer), foco pendente no campo novo e o botão "+ Bônus" depois da lista (`js/ui-itens.js`; HTML em `js/ui.js:866-875`).
- `removerComDesfazer` já encontra os textos de listas aninhadas por `caminho.replace(/\.\d+\./g, '.')` (`js/ui.js:1359`).
- Os `<select>` criados depois são trocados sozinhos pelo seletor próprio (`js/ui-seletor.js`, MutationObserver). O botão herda as classes do select, e o select original fica `position: absolute`.
- Na impressão (`prepararImpressao`, `js/ui.js:3874-3952`):
  - um `.ataque select` vazio esconde o `closest('.ataque__campo')`. Por isso **o editor dos extras não pode ficar dentro de um `.ataque__campo`**;
  - um texto com mais de 60 caracteres vira `.impressao-nota`. O teste E15 (`js/tests-etapa10.js:994`) conta essas notas.
- Achados da auditoria visual (capturas em `.../scratchpad/combate-atual/`):
  1. Os cartões têm dois botões cheios e com o mesmo peso ("Rolar ataque" dourado e "Rolar dano" vermelho), contra B.9.1 ("no máximo um primário por cartão"). Com o dano rolando junto, o vermelho convida a rolar o dano duas vezes.
  2. No resumo, o tipo de dano fica solto entre o crítico e o alcance ("Dano 2d10 · crítico 19/x2 · Balístico · Longo").
  3. Em **768×1024**, o campo **Nota** da condição fica espremido em cerca de 50 px ("O qu"). A causa: `.cond-lista` em 2 colunas (600 a 1023 px) junto com `.cond-cartao__campos` em `110px auto 1fr` (`css/style.css:10452`). Em 1280×800 a nota fica com cerca de 140 px.
  4. Os comentários do HTML de Combate estão trocados: "DEFESA E DERIVADOS" fica acima de Condições (`index.html:757`), "ATAQUES" acima de Defesa (`:865`), e "CONDIÇÕES E ESTADOS" fica solto antes da Cena (`:728-729`).
  5. `DESIGN.md:350` diz que "Editar" vira "Recolher", mas o código e o A.7 usam "Concluir".
  6. As fixtures têm `tipoDano: 'balístico'` e `'corte'`, que não são ids válidos (os válidos são `balistico` e `cortante`). `correcoesAtaques` zera esses tipos ao abrir, e por isso a captura não mostra "Balístico". Não corrigir agora (ver Decisões); a verificação define o tipo pela tela.
  7. O estado vazio "Nenhum ataque…" tem a mesma caixa tracejada do botão "+ Adicionar ataque". É um componente usado em 4 listas, então fica fora deste escopo.

---

## 2. Modelo de dados (`js/state.js`)

### 2.1 Constantes e molde
- Junto de `MAX_BONUS_ITEM` (`:59`): `const MAX_DANOS_EXTRAS = 10; // danos extras por ataque`.
- `LIMITES_LISTA`: `'ataques[].danosExtras': MAX_DANOS_EXTRAS`.
- `LIMITES_TEXTO`: `'ataques[].danosExtras[].formula': 200` (o mesmo `OP.dados.LIMITES.caracteres`) e `'ataques[].danosExtras[].tipoDano': 20`.
- Novo molde, depois de `bonusItemPadrao`:
```js
/**
 * Dano extra de um ataque: fórmula somada ao dano que o crítico NÃO multiplica.
 * tipoDano: id de OP.data.tiposDano ou '' ("Mesmo tipo": o do ataque, mesmo que ele mude depois).
 */
function danoExtraPadrao() {
  return { id: '', formula: '', tipoDano: '' };
}
```
- `ataquePadrao()`:
  - trocar `danoExtra: ''` por `danosExtras: [], // danos extras (ver danoExtraPadrao)`;
  - no comentário, trocar a linha do `danoExtra` por: "danosExtras: fórmulas somadas ao dano, cada uma com o seu tipo; o crítico não as multiplica".
- `MOLDES_LISTA`: `'ataques.danosExtras': danoExtraPadrao`.

### 2.2 Criação e normalização
```js
function novoDanoExtra(dados) {
  return criarComMolde(danoExtraPadrao, 'dex', dados);
}

/** Ataque completo; os danos extras ganham ids únicos e o limite por ataque (o "danoExtra" antigo vira o 1º). */
function novoAtaque(dados) {
  const ataque = criarComMolde(ataquePadrao, 'atq', migrarAtaque(dados));
  ataque.danosExtras = normalizarLista(ataque.danosExtras, novoDanoExtra, 'dex').slice(0, MAX_DANOS_EXTRAS);
  return ataque;
}
```
- Exportar na `api`: `novoDanoExtra` e `MAX_DANOS_EXTRAS` (ao lado de `novoBonusItem` e `VERSAO_MODELO`).

### 2.3 Conversão do `danoExtra` de texto (sem mudar `VERSAO_MODELO`)
Ao lado de `migrarRitual`:
```js
/**
 * Migração de um ataque (confere o conteúdo, não a versão; pode rodar de novo sem efeito; não altera o recebido):
 * o campo "danoExtra" (uma fórmula só, da branch claude/dano-extra) vira o 1º item de "danosExtras",
 * sem tipo (= o do ataque). Texto vazio só some.
 */
function migrarAtaque(dados) {
  if (!ehObjetoSimples(dados) || !temPropria(dados, 'danoExtra')) return dados;
  const copia = semChave(dados, 'danoExtra');
  const texto = typeof dados.danoExtra === 'string' ? dados.danoExtra.trim() : '';
  if (texto) {
    const lista = Array.isArray(copia.danosExtras) ? copia.danosExtras.slice() : [];
    const repetido = lista.some(function (e) { return ehObjetoSimples(e) && String(e.formula || '').trim() === texto && !e.tipoDano; });
    if (!repetido) lista.unshift({ formula: texto, tipoDano: '' });
    copia.danosExtras = lista;
  }
  return copia;
}
```
- Em `migrar(salvo)`, logo depois da linha dos rituais (`:1007`):
  `if (Array.isArray(salvo.ataques)) salvo.ataques = salvo.ataques.map(migrarAtaque);`
- Por onde a conversão passa:
  - `completarPadroes`: localStorage, nuvem, duplicar, legado. Usa `migrar` e depois `normalizarLista`, que chama `novoAtaque`.
  - `sanitizar` (importação, campanha, nuvem): usa `migrar` antes de sanitizar, então não há aviso de campo ignorado.
  - `lerImportacao`: `sanitizar` seguido de `completarPadroes`.
- Exportar e importar (`envelopeFicha` e `envelopeBackup`): saem por `completarPadroes`, com `danosExtras` e sem `danoExtra`. A ida e volta mantém os ids.

### 2.4 Ataque do catálogo e ataque ligado a arma
- `criarAtaqueDaArma` (`js/ui-livro.js:866`) não muda: `novoAtaque` já entrega `danosExtras: []`. O "Dano misto" do catálogo continua como nota em `propriedades`; não vira extra, porque é uma fórmula só com dois tipos.
- Arma ligada (`itemId`): as melhorias de dano (`bonusEfeitosAtaque(...).dano`) entram no grupo do tipo do ataque. Os extras são do ataque, não do item.

### 2.5 Cálculo e correções (`js/calc.js`)
- `estadoAtaques` (`:1575`): trocar `danoExtraValido` e `danoExtraErro` por:
```js
const extras = (Array.isArray(ataque.danosExtras) ? ataque.danosExtras : []).map(function (e) {
  const texto = String((e && e.formula) || '').trim();
  const a = texto ? OP.dados.analisarFormula(texto) : { ok: true, erro: '' };
  return { valido: a.ok, erro: a.ok ? '' : a.erro };
});
// no objeto devolvido:
danosExtras: extras,                                              // mesma ordem de ataque.danosExtras
danosExtrasValidos: extras.every(function (e) { return e.valido; }),
```
  Atualizar o comentário: "validade da fórmula de dano e de cada dano extra (vazio vale)".
- `correcoesAtaques` (`:1599`), dentro do `forEach`, depois da correção do `tipoDano`:
```js
(Array.isArray(ataque.danosExtras) ? ataque.danosExtras : []).forEach(function (extra, j) {
  if (extra && typeof extra === 'object' && extra.tipoDano !== '' && !tipoDanoValido(extra.tipoDano)) {
    correcoes.push({ caminho: caminho + '.danosExtras.' + j + '.tipoDano', valor: '' });
  }
});
```
  No comentário do cabeçalho, acrescentar "tipo de dano desconhecido num dano extra".

---

## 3. Formulário (`js/ui.js`, `css/style.css`, `css/print.css`)

### 3.1 Linha 2 do cartão (`htmlAtaque`, `:977-1007`)
Nova ordem. O "Tipo de dano" sobe para ficar logo depois do "Bônus de dano", porque é o tipo do dano principal (ver ajuste A3). O campo "Dano extra" de a9734e6 sai.

```js
// Linha 2: dano principal, crítico e danos extras (no resumo: só a linha de resumo e os botões)
'<div class="ataque__linha ataque__linha--dano">' +
  '<p class="cartao-resumo" data-resumo-mesa></p>' +
  htmlCampoAtaque('dano', 'Dano', /* input .ataque__formula e span data-erro-dano: iguais a hoje */) +
  htmlCampoAtaque('dano-bonus', 'Bônus de dano', /* igual */) +
  htmlCampoAtaque('tipo-dano', 'Tipo de dano', /* select igual */) +
  '<div class="ataque__campo ataque__campo--critico">…igual…</div>' +
  // No papel, os danos extras saem nesta linha (o editor abaixo não vai ao papel); some vazia (prepararImpressao)
  '<div class="ataque__campo ataque__campo--extras-impresso" data-extras-impresso>' +
    '<span class="ataque__rotulo">Dano extra</span><output class="ataque__extras-texto"></output></div>' +
  // Danos extras: NÃO fica dentro de .ataque__campo (um select vazio esconderia o bloco no papel)
  '<div class="ataque__extras" role="group" aria-label="Dano extra">' +
    '<p class="ataque__extras-titulo"><span class="ataque__rotulo">Dano extra</span>' +
      '<span class="ataque__extras-ajuda">Soma ao dano; o crítico não multiplica.</span></p>' +
    '<ul class="ataque__extras-lista" data-lista-extras></ul>' +
    '<button type="button" class="botao botao--pequeno botao--fantasma ataque__extras-adicionar" data-adicionar-extra>+ Dano extra</button>' +
  '</div>' +
  '<div class="ataque__acoes">' +
    '<label class="caixa" title="Multiplica os dados do dano principal (os danos extras não)">' +
      '<input type="checkbox" data-dano-critico><span>Crítico</span></label>' +
    '<button type="button" class="botao-rolagem botao-rolagem--dano" data-rolar-dano>' + ICONE_DADO + '<span>Rolar dano</span></button>' +
  '</div>' +
'</div>'
```
- `IDS_ATAQUE` (`:954`): acrescentar `'data-adicionar-extra'`.
- Atualizar o cabeçalho de `js/ui.js` (`:22-25`) com `data-adicionar-extra="id"` e `data-remover-extra="id"`.

### 3.2 Uma linha de dano extra (HTML fixo; os ids entram por `setAttribute`)
```js
function htmlOpcoesTipoExtra() {
  return '<option value="">Mesmo tipo</option>' + OP.data.tiposDano.map(function (t) {
    return '<option value="' + escaparHtml(t.id) + '">' + escaparHtml(t.nome) + '</option>';
  }).join('');
}

/** Linha j dos danos extras do ataque i: fórmula, tipo e remover (o erro da fórmula embaixo). */
function htmlExtra(i, j) {
  const c = 'ataques.' + i + '.danosExtras.' + j;
  const n = j + 1;
  return '<li class="extra" data-extra>' +
    '<input type="text" class="controle extra__formula" spellcheck="false" autocomplete="off" autocapitalize="off"' +
      ' inputmode="text" enterkeyhint="done" placeholder="Ex.: 1d6" aria-label="Fórmula do dano extra ' + n + '"' +
      ' data-campo="' + c + '.formula" data-tipo="texto">' +
    '<select class="controle extra__tipo" aria-label="Tipo do dano extra ' + n + '" data-campo="' + c + '.tipoDano" data-tipo="texto">' +
      htmlOpcoesTipoExtra() + '</select>' +
    '<button type="button" class="botao-icone botao-icone--perigo extra__remover" data-remover-extra title="Remover dano extra ' + n + '">' +
      ICONES_ITEM.remover + '<span class="visualmente-oculto">Remover dano extra ' + n + '</span></button>' +
    '<span class="ataque__erro extra__erro" data-erro-extra hidden></span>' +
  '</li>';
}
```

### 3.3 Sincronização
`sincronizarAtaques` (`:2258`) deixa de fazer `return` cedo. Ele recria os cartões só quando a assinatura muda, como hoje, e depois chama `sincronizarExtras`; `coletarLigacoes()` roda uma vez se algo mudou.

```js
function sincronizarAtaques(ficha) {
  let mudou = false;
  const assinatura = ficha.ataques.map(function (a) { return a.id; }).join('|');
  if (assinatura !== refs.ataquesRenderizados) {
    /* … o que já existe (substituirFilhos, refs.elementosAtaques, refs.armasRenderizadas = null) … */
    // em cada elementos, acrescentar:
    //   listaExtras: cartao.querySelector('[data-lista-extras]'),
    //   adicionarExtra: cartao.querySelector('[data-adicionar-extra]'),
    //   extrasTexto: cartao.querySelector('.ataque__extras-texto'),
    //   extras: Object.create(null), extrasAssinatura: null
    // e tirar formulaExtra / erroDanoExtra
    mudou = true;
  }
  if (sincronizarExtras(ficha)) mudou = true;
  if (mudou) coletarLigacoes();
}

/** Recria as linhas de danos extras de um cartão quando a lista muda (ids). Devolve true se recriou alguma. */
function sincronizarExtras(ficha) {
  let recriou = false;
  ficha.ataques.forEach(function (ataque, i) {
    const el = refs.elementosAtaques[ataque.id];
    if (!el) return;
    const lista = Array.isArray(ataque.danosExtras) ? ataque.danosExtras : [];
    const assinatura = lista.map(function (e) { return e.id; }).join('|');
    if (el.extrasAssinatura === assinatura) return;
    el.extrasAssinatura = assinatura;
    el.extras = Object.create(null);
    substituirFilhos(el.listaExtras, lista.map(function (extra, j) {
      const li = criarComIds(htmlExtra(i, j), extra.id, ['data-extra', 'data-remover-extra']);
      const idErro = 'erro-extra-' + ataque.id + '-' + extra.id; // ids da ficha passam por idValido (PADRAO_ID)
      const erro = li.querySelector('[data-erro-extra]');
      const formula = li.querySelector('.extra__formula');
      erro.id = idErro;
      formula.setAttribute('aria-describedby', idErro);
      el.extras[extra.id] = { formula: formula, erro: erro };
      return li;
    }));
    recriou = true;
  });
  return recriou;
}
```
Os valores dos campos são escritos pelo laço genérico `refs.campos.forEach(escreverCampo)` de `desenhar`, que roda depois do `sincronizar*`. Digitar não recria a lista: a assinatura é feita só de ids.

### 3.4 Desenho, validação por linha, limite e linha do papel (`desenharAtaques`, `:2323`)
- Tirar o bloco `formulaExtra` e `erroDanoExtra`.
- Acrescentar:
```js
const extrasEstado = estado.danosExtras || [];
(ataque.danosExtras || []).forEach(function (extra, j) {
  const linha = elementos.extras[extra.id];
  if (!linha) return;
  const e = extrasEstado[j] || { valido: true, erro: '' };
  linha.formula.classList.toggle('controle--invalido', !e.valido);
  linha.formula.setAttribute('aria-invalid', String(!e.valido));
  if (linha.erro.hidden === !e.valido) linha.erro.hidden = e.valido;
  definirTexto(linha.erro, e.erro);
});
const cheio = (ataque.danosExtras || []).length >= OP.state.MAX_DANOS_EXTRAS;
if (elementos.adicionarExtra.hidden !== cheio) elementos.adicionarExtra.hidden = cheio; // no limite o "+" some (A.10: o que não se aplica some)
definirTexto(elementos.extrasTexto, textoExtrasImpresso(ataque));
```
- Texto do papel:
```js
/** "1d6, 1d4 Perfuração" (o tipo só aparece quando não é "Mesmo tipo"; linhas vazias não entram). */
function textoExtrasImpresso(ataque) {
  return (ataque.danosExtras || []).map(function (e) {
    const formula = String((e && e.formula) || '').trim();
    const nome = formula ? nomeNaLista(OP.data.tiposDano, e.tipoDano) : '';
    return formula ? formula + (nome ? ' ' + nome : '') : '';
  }).filter(Boolean).join(', ');
}
```

### 3.5 Adicionar e remover (com foco)
```js
function adicionarExtra(idAtaque) {
  const achado = acharAtaque(idAtaque);
  if (!achado) return;
  const lista = Array.isArray(achado.ataque.danosExtras) ? achado.ataque.danosExtras : [];
  if (lista.length >= OP.state.MAX_DANOS_EXTRAS) return;
  const novo = OP.state.novoDanoExtra();
  OP.state.atualizar('ataques.' + achado.indice + '.danosExtras', lista.concat([novo]));
  const campo = refs.listaAtaques.querySelector('[data-ataque="' + idAtaque + '"] [data-extra="' + novo.id + '"] .extra__formula');
  if (campo) campo.focus();
}

/** Remove com Desfazer; o foco vai à linha seguinte, à anterior ou, se a lista esvaziou, ao "+ Dano extra" (B.9.12). */
function removerExtra(idAtaque, idExtra) {
  const achado = acharAtaque(idAtaque);
  if (!achado) return;
  const lista = achado.ataque.danosExtras || [];
  const j = lista.findIndex(function (e) { return e.id === idExtra; });
  if (j === -1) return;
  const vizinho = lista[j + 1] || lista[j - 1] || null;
  removerComDesfazer('ataques.' + achado.indice + '.danosExtras', idExtra);
  const cartao = refs.listaAtaques.querySelector('[data-ataque="' + idAtaque + '"]');
  const alvo = cartao && (vizinho ? cartao.querySelector('[data-extra="' + vizinho.id + '"] .extra__formula') : cartao.querySelector('[data-adicionar-extra]'));
  if (alvo) alvo.focus();
}
```
- `REMOCOES`: `'ataques.danosExtras': { removido: 'Dano extra removido', semNome: 'dano extra vazio', campoNome: 'formula' }`.
- Em `aoClicar` (`:1458-1486`), antes de `removerAtq`:
```js
const addExtra = evento.target.closest('[data-adicionar-extra]');
if (addExtra) { adicionarExtra(addExtra.getAttribute('data-adicionar-extra')); return; }
const remExtra = evento.target.closest('[data-remover-extra]');
if (remExtra) { removerExtra(remExtra.closest('[data-ataque]').getAttribute('data-ataque'), remExtra.getAttribute('data-remover-extra')); return; }
```
- Uma linha nova nasce vazia. Linha vazia é ignorada no dano, no resumo e no papel, e fica até ser removida.

### 3.6 Ordem de foco (em edição)
Nome → Perícia → Outros → Rolar ataque → Concluir → Dano → Bônus de dano → Tipo de dano → margem → multiplicador → (fórmula 1 → tipo 1 → remover 1) … → **+ Dano extra** → caixa Crítico → Rolar dano → Alcance → …

### 3.7 Resumo da mesa (`resumoAtaque`, `:2308`)
O tipo vai para junto do dano, agrupado como no resultado (ajuste A2):
```js
/** "2d10+2" e "1d6" → "2d10+2+1d6" (parte que já começa com sinal não ganha "+"). */
function somarPartes(partes) {
  return partes.reduce(function (t, p) { return !t ? p : t + (/^[+\-−]/.test(p) ? '' : '+') + p; }, '');
}

/** "2d10+2+1d6 Balístico + 1d4 Perfuração": o tipo do ataque primeiro; extra sem tipo fica nele. */
function textoDanoPorTipo(ataque) {
  const tipoAtaque = nomeNaLista(OP.data.tiposDano, ataque.tipoDano) ? ataque.tipoDano : '';
  const grupos = [{ tipo: tipoAtaque, partes: [] }];
  const dano = String(ataque.dano || '').trim();
  const bonus = OP.calc.numero(ataque.danoBonus);
  if (dano) grupos[0].partes.push(dano + (bonus ? formatarComSinal(bonus) : ''));
  (ataque.danosExtras || []).forEach(function (e) {
    const formula = String((e && e.formula) || '').trim();
    if (!formula) return;
    const tipo = nomeNaLista(OP.data.tiposDano, e.tipoDano) ? e.tipoDano : tipoAtaque;
    let g = grupos.find(function (x) { return x.tipo === tipo; });
    if (!g) { g = { tipo: tipo, partes: [] }; grupos.push(g); }
    g.partes.push(formula);
  });
  return grupos.filter(function (g) { return g.partes.length; }).map(function (g) {
    const nome = nomeNaLista(OP.data.tiposDano, g.tipo);
    return somarPartes(g.partes) + (nome ? ' ' + nome : '');
  }).join(' + ');
}
```
- Em `resumoAtaque`:
  - `const d = textoDanoPorTipo(ataque); if (d) partes.push('Dano ' + d);`
  - em seguida crítico, alcance e munição;
  - **sai** o `partes.push(tipo)` solto;
  - atualizar o comentário: "Dano 2d10+2+1d6 Balístico + 1d4 Perfuração · crítico 19/x2 · curto · munição 6".
- As fixtures continuam iguais: "Dano 2d10 · crítico 19/x2 · Longo · munição 24" e "Dano 1d4+4 · crítico 20/x2".

### 3.8 Impressão
- Em `prepararImpressao` (`js/ui.js:3909-3939`):
  - Tirar as fórmulas dos extras dos dois laços de texto: trocar `.ataque input[type="text"]` por `.ataque input[type="text"]:not(.extra__formula)` no laço dos vazios e no dos tamanhos.
  - No laço de selects, usar `.ataque select:not(.extra__tipo)`.
  - Acrescentar:
```js
selecionarTodos('.ataque [data-extras-impresso]', refs.raiz).forEach(function (campo) {
  const saida = campo.querySelector('output');
  if (!saida || saida.textContent.trim() === '') marcarVazio(campo);
});
```
- `css/print.css`: acrescentar `.ataque__extras,` à lista `display: none !important` (`:90-123`, depois de `.ataque__erro,`). A linha `.ataque__campo--extras-impresso` sai no papel como os outros campos ("DANO EXTRA 1d6, 1d4 Perfuração"). Ela só é escondida na tela, pelo `style.css`.

### 3.9 CSS da tela (novo bloco no fim de `css/style.css`, só tokens)
```css
/* ==========================================================================
   36. ATAQUES — danos extras, ataque com dano e dano por tipo
   ========================================================================== */

/* ---- Danos extras no formulário (só em edição; no papel, a linha "Dano extra") ---- */
.ataque__extras { display: flex; flex: 1 1 100%; flex-direction: column; gap: var(--e2); min-width: 0; }
.ataque[data-modo="resumo"] .ataque__extras,
.ataque__campo--extras-impresso { display: none; }
.ataque__extras-titulo { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--e0-5) var(--e2-5); margin: 0; }
.ataque__extras-ajuda { font-size: var(--t-micro); color: var(--papel-3); }
.ataque__extras-lista { display: flex; flex-direction: column; gap: var(--e2); margin: 0; padding: 0; list-style: none; }
.ataque__extras-lista:empty { display: none; }

/* Uma linha: fórmula (curta), tipo e remover; o erro embaixo, na largura toda */
.extra {
  position: relative; /* o <select> escondido pelo seletor fica preso à linha */
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr) auto;
  align-items: center;
  gap: var(--e1) var(--e2);
}
.ataque .extra__formula { font-family: var(--fonte-mono); }
.extra__erro { grid-column: 1 / -1; }
.ataque__extras-adicionar { align-self: flex-start; }

/* Cartão estreito (celular de até ~370 px): o tipo desce para a segunda linha */
@container ficha (max-width: 339px) {
  .extra { grid-template-columns: minmax(0, 1fr) auto; }
  .extra__tipo { grid-column: 1 / -1; grid-row: 2; }
}
```
- Por que 2fr e 3fr: em 390 px a linha útil do cartão tem cerca de 262 px, o que dá ~105 px para a fórmula e ~157 px para o tipo. "Conhecimento" e "Eletricidade" cabem, e o seletor encolhe com reticências se faltar espaço.
- Em 320 e 360 px o contêiner `ficha` fica abaixo de 339 px e a linha vira duas.
- Os alvos de 44 px no toque vêm das regras existentes (`.controle`, `.botao`, `.botao-icone`).

O CSS do resultado e dos ajustes está nos §5.3 e §6.

### 3.10 Limpeza do que a9734e6 deixou
- Apagar `.ataque__campo--dano-extra` (`:6268`).
- Voltar `.ataque__formula, .ataque__formula-extra` para só `.ataque__formula` (`:6287`).
- Apagar `formulaExtra` e `erroDanoExtra` (`:2273-2274`) e o campo do HTML.
- O prefixo de rótulo em `criarTermo` (`:2558`) fica: ele serve aos extras de agora ("extra 1d6").

---

## 4. Rolar ataque com dano (`js/rolagens.js`, `js/ui.js`)

### 4.1 Funções novas e reescritas em `js/rolagens.js`
Ajudantes, antes de `rolarDano`:
```js
/** Nome do tipo de dano pelo id ('' se não existir). */
function nomeTipoDano(id) {
  const t = OP.data.tiposDano.find(function (x) { return x.id === id; });
  return t ? t.nome : '';
}

/** Danos extras com fórmula, na ordem da ficha: [{ numero (1, 2…), formula, tipoDano ('' = o do ataque) }]. */
function extrasPreenchidos(ataque) {
  return (Array.isArray(ataque.danosExtras) ? ataque.danosExtras : []).map(function (extra, i) {
    const e = extra && typeof extra === 'object' ? extra : {};
    return { numero: i + 1, formula: String(e.formula || '').trim(), tipoDano: nomeTipoDano(e.tipoDano) ? e.tipoDano : '' };
  }).filter(function (e) { return e.formula !== ''; });
}

function termoFixo(rotulo, valor, origem) {
  return { tipo: 'fixo', rotulo: rotulo, sinal: valor < 0 ? -1 : 1, qtd: null, faces: null, resultados: [], valor: valor, origem: origem };
}
```

`rolarDano`, reescrita (mesma assinatura):
```js
/**
 * Dano de um ataque, agrupado por tipo: dano principal + bônus de dano + poderes no tipo do ataque;
 * cada dano extra no tipo dele ('' = o do ataque). Com { critico: true } só os DADOS do dano principal
 * são multiplicados por critMult. Ordem dos dados: principal, depois os extras na ordem da ficha.
 * Devolve { ok, tipo: 'dano', titulo, idAtaque, formula, termos, grupos: [{ tipo, nome, termos, subtotal }],
 *           total, critico, multDados, tipoDano } (+ poderes, quando houver).
 */
function rolarDano(ficha, ataque, opcoes) {
  const o = normalizarOpcoes(opcoes);
  const mult = o.critico ? Math.max(2, inteiro(ataque.critMult)) : 1;
  const titulo = 'Dano: ' + (String(ataque.nome || '').trim() || 'sem nome');
  const extras = extrasPreenchidos(ataque);
  // 1) Confere todas as fórmulas antes de cobrar poderes preparados (nada muda se alguma estiver errada)
  const analise = OP.dados.analisarFormula(ataque.dano);
  if (!analise.ok) return { ok: false, tipo: 'dano', titulo: titulo, erro: 'Fórmula de dano inválida: ' + analise.erro };
  for (let i = 0; i < extras.length; i++) {
    const a = OP.dados.analisarFormula(extras[i].formula);
    if (!a.ok) return { ok: false, tipo: 'dano', titulo: titulo, erro: 'Fórmula do dano extra ' + extras[i].numero + ' inválida: ' + a.erro };
  }
  // 2) Poderes preparados para o dano
  const cobro = cobrarPreparados(ficha, { tipo: 'dano', ataque: ataque.pericia === 'luta' ? 'corpo' : 'distancia' });
  if (!cobro.ok) return { ok: false, tipo: 'dano', titulo: titulo, erro: cobro.erro };
  // 3) Rola: o principal (com o crítico) e depois cada extra (sem o crítico)
  const principal = OP.dados.rolarFormula(ataque.dano, { multDados: mult });
  if (!principal.ok) return { ok: false, tipo: 'dano', titulo: titulo, erro: 'Fórmula de dano inválida: ' + principal.erro };
  const rolados = extras.map(function (e) { return { tipoDano: e.tipoDano, rolagem: OP.dados.rolarFormula(e.formula) }; });
  // 4) Grupos por tipo (o do ataque primeiro; '' = "sem tipo")
  const tipoAtaque = nomeTipoDano(ataque.tipoDano) ? ataque.tipoDano : '';
  const grupos = [];
  function grupo(tipo) {
    let g = grupos.find(function (x) { return x.tipo === tipo; });
    if (!g) { g = { tipo: tipo, nome: nomeTipoDano(tipo) || 'sem tipo', termos: [], subtotal: 0 }; grupos.push(g); }
    return g;
  }
  const g0 = grupo(tipoAtaque);
  principal.termos.forEach(function (t) { g0.termos.push(Object.assign({}, t, { origem: 'principal' })); });
  rolados.forEach(function (r) {
    const g = grupo(r.tipoDano || tipoAtaque);
    r.rolagem.termos.forEach(function (t) { g.termos.push(Object.assign({}, t, { rotulo: 'extra', extra: true, origem: 'extra' })); });
  });
  const danoBonus = inteiro(ataque.danoBonus);
  if (danoBonus) g0.termos.push(termoFixo('bônus de dano', danoBonus, 'bonus'));
  const danoEfeitos = OP.calc.bonusEfeitosAtaque(ficha, ataque).dano + cobro.prep.dano;
  if (danoEfeitos) g0.termos.push(termoFixo('poderes', danoEfeitos, 'poderes'));
  let total = 0;
  grupos.forEach(function (g) {
    g.subtotal = g.termos.reduce(function (s, t) { return s + t.valor; }, 0);
    total += g.subtotal;
  });
  const resultadoDano = {
    ok: true, tipo: 'dano', titulo: titulo, idAtaque: ataque.id,
    formula: [String(ataque.dano).trim()].concat(extras.map(function (e) { return e.formula; })).join(' + '),
    termos: [].concat.apply([], grupos.map(function (g) { return g.termos; })),
    grupos: grupos, total: total, critico: o.critico, multDados: mult, tipoDano: tipoAtaque
  };
  marcarPreparados(resultadoDano, cobro);
  return resultadoDano;
}
```
Notas:
- Dentro de cada grupo, os termos vêm nesta ordem: dados do principal, extras daquele tipo, e por fim os fixos (bônus e poderes).
- O subtotal não é cortado em 0, como hoje.

`rolarAtaqueComDano`, nova e exportada em `OP.rolagens`:
```js
/**
 * "Rolar ataque": o teste e, na mesma ação, o dano (crítico se o teste foi crítico).
 * Devolve o resultado de rolarAtaque (tipo 'teste', subtipo 'ataque') com:
 *   dano: resultado de rolarDano, ou null;
 *   danoPulado: '' (rolou) | 'sem-dano' (ataque sem fórmula de dano) | 'errou' (abaixo da Defesa informada)
 *     | 'preparado' (há poder preparado para o dano e a Defesa não foi informada: o PE só sai quando se sabe que acertou)
 *     | 'erro' (fórmula inválida ou PE insuficiente para o preparado de dano; mensagem em danoErro).
 * Munição e preparados do ataque: os de rolarAtaque (uma vez). Preparados do dano: só se o dano rolar.
 * Bloqueado (sem munição) ou PE insuficiente no teste: devolve o erro do teste e nada rola.
 */
function rolarAtaqueComDano(ficha, ataque, opcoes) {
  const resultado = rolarAtaque(ficha, ataque, opcoes);
  if (!resultado.ok) return resultado;
  resultado.dano = null;
  resultado.danoPulado = '';
  resultado.danoErro = '';
  if (String(ataque.dano || '').trim() === '' && !extrasPreenchidos(ataque).length) { resultado.danoPulado = 'sem-dano'; return resultado; }
  if (resultado.acertou === false) { resultado.danoPulado = 'errou'; return resultado; }
  const tipoAtaque = ataque.pericia === 'luta' ? 'corpo' : 'distancia';
  if (resultado.acertou === null && OP.calc.efeitoDosPreparados(ficha, { tipo: 'dano', ataque: tipoAtaque }).itens.length) {
    resultado.danoPulado = 'preparado';
    return resultado;
  }
  const dano = rolarDano(ficha, ataque, { critico: resultado.critico === true });
  if (!dano.ok) { resultado.danoPulado = 'erro'; resultado.danoErro = dano.erro; return resultado; }
  resultado.dano = dano;
  return resultado;
}
```
- `rolarAtaque` continua exportada e sem mudança.
- Atualizar o cabeçalho de `js/rolagens.js`: "Rolar ataque" usa `rolarAtaqueComDano`, e a munição sai só no teste.

### 4.2 Tela (`js/ui.js`)
`rolarAtaqueNaTela` (`:2727`):
```js
const resultado = OP.rolagens.rolarAtaqueComDano(OP.state.ficha, achado.ataque, opcoesRolagem());
if (resultado.ok) {
  // A caixa "Crítico" só se marca sozinha quando o teste foi crítico e o dano NÃO rolou junto
  refs.danoCritico[idAtaque] = resultado.critico === true && !resultado.dano && resultado.danoPulado !== 'sem-dano';
  /* munição: igual a hoje (atualizar 'ataques.i.municao' ou desenharAtaques) */
}
mostrarResultado(resultado);
```

`rolarDanoNaTela(idAtaque, critico)`:
- `const marcado = typeof critico === 'boolean' ? critico : refs.danoCritico[idAtaque] === true;`
- depois do sucesso, `refs.danoCritico[idAtaque] = false` e `desenharAtaques(...)`.
- O ouvinte do painel (`:2410`) passa a ser `rolarDanoNaTela(botao.dataset.rolarDanoPainel, botao.dataset.critico === 'sim')`.

`criarAcoesResultado` (`:2539`):
- devolve `null` se `resultado.subtipo !== 'ataque' || !resultado.idAtaque || resultado.dano || resultado.danoPulado === 'sem-dano'`;
- senão monta o botão `botao-rolagem botao-rolagem--dano` (cheio, porque fica fora do cartão), com `data-rolar-dano-painel=id`, `data-critico="sim|nao"` e o texto "Rolar dano" ou "Rolar dano (crítico)".
- Resultados antigos, sem o campo `dano`, continuam mostrando o botão.

`criarResultadoTeste` (`:2505`), depois da linha do alvo e antes das ações:
- `if (resultado.dano) caixa.appendChild(criarBlocoDano(resultado.dano, true));`
- se não: `'errou'` → `p.resultado__regra` "Dano não rolado: errou a Defesa.";
- `'preparado'` → `p.resultado__aviso` "Aviso: há poder preparado para o dano. Role o dano se acertou (o PE só sai nessa hora).";
- `'erro'` → `p.resultado__aviso` "Aviso: dano não rolado. " + `danoErro`.

Textos curtos (novos):
```js
/** "30 (crítico) · Balístico 27 + Perfuração 3" | "17 · Balístico" | "8". */
function textoDanoCurto(dano) {
  const g = dano.grupos || [];
  const partes = g.length > 1 ? g.map(function (x) { return x.nome + ' ' + x.subtotal; }).join(' + ') : (g[0] && g[0].tipo ? g[0].nome : '');
  return dano.total + (dano.critico ? ' (crítico)' : '') + (partes ? ' · ' + partes : '');
}

/** Para o leitor de tela: "Dano 30, crítico: Balístico 27, Perfuração 3." */
function fraseDano(dano) {
  const g = dano.grupos || [];
  return 'Dano ' + dano.total + (dano.critico ? ', crítico' : '') +
    (g.length > 1 ? ': ' + g.map(function (x) { return x.nome + ' ' + x.subtotal; }).join(', ') : (g[0] && g[0].tipo ? ', ' + g[0].nome : '')) + '.';
}

function sufixoDanoPulado(r) {
  return ['errou', 'preparado', 'erro'].indexOf(r.danoPulado) !== -1 ? ' · dano não rolado' : '';
}
```

`mostrarResultado` (`:2672`):
- `refs.ultimo` → `'último: ' + total + (critico ? ' (crítico)' : '') + (resultado.dano ? ' · dano ' + resultado.dano.total : '')`.
- O som toca uma vez só, para o resultado do ataque; o 20 natural continua com o arpejo.
- Histórico:
  - `historico.unshift({ titulo, detalhe: resumoHistorico(resultado) + sufixoDanoPulado(resultado), alvo, total, critico })`;
  - `if (resultado.dano) historico.unshift({ titulo: resultado.dano.titulo, detalhe: resumoHistorico(resultado.dano), alvo: '', total: resultado.dano.total, critico: resultado.dano.critico })`.
  - O dano fica no topo, como toda a lista: o mais recente primeiro.

`mostrarResultadoRapido` (`:2632`):
- `rr-total` = total do ataque, como hoje; também é o que o selo de Rolagens copia.
- `rr-detalhe` = `resultado.dano ? 'Dano ' + textoDanoCurto(resultado.dano) : resumoHistorico(resultado) + sufixoDanoPulado(resultado)`.
- O dano vem primeiro para sobreviver às reticências na faixa do celular, que mostra cerca de 27 caracteres.

`anunciarResultado` (`:2612`): depois do alvo, `if (resultado.dano) frase += '. ' + fraseDano(resultado.dano); else if (sufixoDanoPulado(resultado)) frase += '. Dano não rolado';`.

Exemplo: "Ataque: Fuzil de assalto: 1d20 [19] → 19 +5. Total 24, crítico. Acerta (Defesa 20). Dano 30, crítico: Balístico 27, Perfuração 3."

---

## 5. Agrupamento por tipo no resultado

### 5.1 Bloco de dano (reaproveitado no ataque e no dano sozinho)
```js
/** Conta do pé: com 2+ tipos "Balístico 27 + Perfuração 3"; com 1, a fórmula e o tipo ("2d10 + 1d6 · Balístico"). */
function contaDano(dano) {
  const g = dano.grupos || [];
  if (g.length > 1) return g.map(function (x) { return x.nome + ' ' + x.subtotal; }).join(' + ');
  return (dano.formula || '') + (g[0] && g[0].tipo ? ' · ' + g[0].nome : '');
}

function criarTermos(termos) {
  const caixa = criarElemento('div', 'resultado__termos');
  termos.forEach(function (t, i) { caixa.appendChild(criarTermo(t, i)); });
  return caixa;
}

/** Grupos por tipo (só com 2+ tipos; com 1, os termos direto) + pé com o total. dentroDoAtaque: subtítulo "Dano". */
function preencherDano(caixa, dano, dentroDoAtaque) {
  if (dentroDoAtaque) {
    caixa.appendChild(criarElemento('p', 'resultado__secao', 'Dano' + (dano.critico ? ' · crítico, dados do dano ×' + dano.multDados : '')));
  }
  const g = dano.grupos || [];
  if (g.length > 1) {
    const lista = criarElemento('ul', 'resultado__grupos');
    g.forEach(function (x) {
      const li = criarElemento('li', 'grupo-dano' + (x.tipo ? '' : ' grupo-dano--sem-tipo'));
      li.appendChild(criarElemento('span', 'grupo-dano__tipo', x.nome));
      li.appendChild(criarElemento('span', 'grupo-dano__subtotal', x.subtotal));
      li.appendChild(criarTermos(x.termos));
      lista.appendChild(li);
    });
    caixa.appendChild(lista);
  } else {
    caixa.appendChild(criarTermos(dano.termos));
  }
  const fim = criarFimResultado(contaDano(dano), dano.total, dentroDoAtaque ? 'Dano total: ' : 'Total: ');
  if (dentroDoAtaque) fim.classList.add('resultado__fim--dano');
  caixa.appendChild(fim);
  if (dano.poderes) {
    caixa.appendChild(criarElemento('p', 'resultado__aviso', 'Poderes usados: ' + dano.poderes.join(', ') + (dano.poderesCusto ? ' (−' + dano.poderesCusto + ' PE)' : '') + '.'));
  }
}

function criarBlocoDano(dano) {
  const bloco = criarElemento('div', 'resultado__dano'); // div, não section (section com nome viraria região)
  preencherDano(bloco, dano, true);
  return bloco;
}
```
- `criarFimResultado(conta, total, rotuloOculto)`: o terceiro parâmetro é opcional e vale `'Total: '` por padrão.
- `criarResultadoFormula` (`:2565`): `if (resultado.grupos)` monta a caixa e o topo como hoje (título "Dano: X", selo "CRÍTICO ×n") e chama `preencherDano(caixa, resultado, false)`. Se não houver grupos (rituais, usos de poder, fórmula livre), fica o código de hoje.
- `resumoHistorico(resultado)` (`:2586`):
  - com `resultado.grupos.length > 1`: `grupos.map(g => g.nome + ' ' + g.termos.map(termoCurto).join(' ') + ' = ' + g.subtotal).join(' · ')`;
  - senão, a linha plana de hoje;
  - `termoCurto` é a expressão de hoje, com o prefixo `extra`.

### 5.2 Exemplo visual (crítico, dois tipos)
```
Ataque: Fuzil de assalto                         [CRÍTICO]
[19]
1d20, fica o maior
19 + Pontaria 5 ................................ 24
Acerta (Defesa 20)
─────────────────────────────────────────────────────────
DANO · CRÍTICO, DADOS DO DANO ×2
┌ Balístico                                          27 ┐
│ 4d10 [7][9][2][5]  extra 1d6 [4]                      │
└───────────────────────────────────────────────────────┘
┌ Perfuração                                          3 ┐
│ extra 1d4 [3]                                         │
└───────────────────────────────────────────────────────┘
Balístico 27 + Perfuração 3 ...................... 30
```

### 5.3 CSS do resultado (no mesmo bloco 36)
```css
/* ---- Resultado: o dano junto do ataque, agrupado por tipo ---- */
.resultado__dano { display: flex; flex-direction: column; gap: var(--e2); padding-top: var(--e2-5); border-top: 1px solid var(--linha-1); }
.resultado__secao { margin: 0; font: 600 var(--t-rotulo)/1.2 var(--fonte-mono); letter-spacing: var(--tr-rotulo); text-transform: uppercase; color: var(--papel-3); }
.resultado__grupos { display: flex; flex-direction: column; gap: var(--e1-5); margin: 0; padding: 0; list-style: none; }
.grupo-dano {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: "tipo subtotal" "termos termos";
  align-items: baseline;
  gap: var(--e1) var(--e2);
  padding: var(--e2) var(--e2-5);
  background: var(--estado-hover); /* fundo sem borda: nada de cartão com borda dentro de cartão com borda (B.9.5) */
  border-radius: var(--raio-2);
}
.grupo-dano__tipo { grid-area: tipo; font: 600 var(--t-controle)/1.2 var(--fonte-ui); color: var(--papel); }
.grupo-dano--sem-tipo .grupo-dano__tipo { color: var(--papel-3); }
.grupo-dano__subtotal { grid-area: subtotal; font: 600 var(--t-grande)/1 var(--fonte-mono); font-variant-numeric: tabular-nums; color: var(--papel); }
.grupo-dano .resultado__termos { grid-area: termos; }
.resultado__fim--dano .resultado__total { font-size: var(--t-titulo); } /* o total do ataque continua o maior */
```

---

## 6. Ajustes na aba Combate (passo próprio, depois da função)

| # | Ajuste | Onde | Motivo |
|---|---|---|---|
| A1 | "Rolar dano" **do cartão** vira contorno na cor do PV. O do painel continua cheio. | `css/style.css`, bloco 36 (abaixo) | Com o dano rolando junto, a ação principal do cartão é uma só (B.9.1). Dois botões cheios e com o mesmo peso convidam a rolar o dano duas vezes. A cor de dano (a assinatura) fica. |
| A2 | Resumo do cartão com o tipo junto do dano e agrupado (§3.7) | `resumoAtaque` | "Balístico" solto entre o crítico e o alcance parecia uma propriedade da arma. O resumo agora fala a mesma língua do resultado. |
| A3 | "Tipo de dano" logo depois do "Bônus de dano" no formulário (§3.1) | `htmlAtaque` | Os campos do dano principal ficam juntos, e os extras, cada um com seu tipo, vêm em seguida. |
| A4 | Nota da condição com a linha toda quando o cartão é estreito | `css/style.css`, bloco 36 (abaixo) | Captura em 768×1024: "NOTA [O qu" (cerca de 50 px). Em 1280×800, cerca de 140 px. |
| A5 | Comentários do HTML de Combate corrigidos | `index.html:728-729, 757, 865` | Manutenção: "DEFESA E DERIVADOS" estava acima de Condições, e "ATAQUES" acima de Defesa. Mover o "CONDIÇÕES E ESTADOS · Etapa 10" para cima de `#secao-condicoes`. Nada muda na tela. |
| A6 | `DESIGN.md`: "Recolher" → "Concluir" | `DESIGN.md:350` | O código e o A.7 usam "Concluir". |

CSS de A1 e A4:
```css
/* ---- "Rolar dano" no cartão: ação de apoio (o "Rolar ataque" já rola o dano), contorno na cor do PV ---- */
.ataque .botao-rolagem--dano {
  color: var(--pv);
  background: transparent;
  border-color: color-mix(in srgb, var(--pv) 55%, transparent);
  box-shadow: none;
}

@media (hover: hover) {
  .ataque .botao-rolagem--dano:hover {
    filter: none;
    background: color-mix(in srgb, var(--pv) 12%, transparent);
    box-shadow: none;
  }
}

:root[data-tema="contraste"] .ataque .botao-rolagem--dano {
  border: 2px solid var(--pv);
}

/* ---- Condições: com o cartão estreito (tablet com 2 por linha, coluna do computador), a nota ganha a linha toda ---- */
.cond-cartao {
  container: cond-cartao / inline-size;
}

@media (min-width: 720px) { /* abaixo disso os campos já ficam um por linha (:10829) */
  @container cond-cartao (max-width: 479px) {
    .cond-cartao__campos { grid-template-columns: 110px minmax(0, 1fr); }
    .cond-cartao__campos .campo-texto--largo { grid-column: 1 / -1; }
  }
}
```
- O tema Energia já exclui `.botao-rolagem--dano` do gradiente (`:8769`). O batimento do tema Sangue no hover continua.
- Os rituais não são afetados, porque a regra é escopada em `.ataque`.

Fica fora deste trabalho, só anotado:
- o estado vazio tracejado igual ao botão "+ Adicionar" (componente de 4 listas);
- "1d20 maior" com um dado só (`formatarDados` é usado no app inteiro e tem testes).

---

## 7. Testes

### 7.1 `js/tests.js`
**Tirar:**
- os fixtures `ataqueExtra` e `ataqueExtraRuim` (`:237-238`);
- os 6 testes de a9734e6 (`:653-659`).

**Os dois de `ataqueCritico` (`:651-652`) continuam e passam:** com `danosExtras: []`, o total não muda (12 e 8).

**Novos fixtures** (depois de `ataqueCritico`):
```js
// Danos extras: lista de fórmulas com tipo próprio ('' = o do ataque); o crítico não multiplica
const ataqueGrupos = OP.state.novoAtaque({ nome: 'Fuzil', pericia: 'luta', dano: '1d8+2', danoBonus: 1, tipoDano: 'balistico', critMargem: 19, critMult: 2,
  danosExtras: [{ formula: '1d6', tipoDano: 'balistico' }, { formula: '1d4', tipoDano: 'perfurante' }, { formula: '2', tipoDano: '' }] });
const ataqueSemTipo = OP.state.novoAtaque({ nome: 'Soco', pericia: 'luta', dano: '1d4',
  danosExtras: [{ formula: '1d6', tipoDano: 'fogo' }, { formula: '1', tipoDano: '' }, { formula: '', tipoDano: 'frio' }] });
const ataqueExtraRuim = OP.state.novoAtaque({ nome: 'Faca', pericia: 'luta', dano: '1d8', danosExtras: [{ formula: '' }, { formula: 'abc' }, { formula: '1d6' }] });
const ataqueMunicaoExtra = OP.state.novoAtaque({ nome: 'Pistola', pericia: 'pontaria', dano: '1d12', usaMunicao: true, municao: 3, danosExtras: [{ formula: '1d6' }] });
const ataqueSemDano = OP.state.novoAtaque({ nome: 'Agarrar', pericia: 'luta', dano: '' });
function fichaComAtaqueBruto(ataque) { const f = OP.state.criarFichaVazia(); f.ataques = [ataque]; return f; }
const doze = Array.from({ length: 12 }, function () { return { formula: '1' }; });
```

**23 casos.** Base: `lutaFor2` tem FOR 2, então 2d20 e +5 de Luta. Pontaria usa AGI 1, então 1d20. `ataqueGrupos` tem `testeBonus` 0.

| # | Nome | Conta (resumo) | Esperado |
|---|---|---|---|
| 1 | Ataque novo: sem danos extras | `JSON.stringify(OP.state.novoAtaque({}).danosExtras)` | `'[]'` |
| 2 | Dano extra novo: id "dex-", fórmula e tipo vazios | `novoAtaque({ danosExtras: [{}] }).danosExtras.map(e => /^dex-/.test(e.id) + ':' + e.formula + ':' + e.tipoDano).join()` | `'true::'` |
| 3 | Conversão: danoExtra (texto) vira o 1º dano extra, sem tipo, e o campo antigo sai | `a = completarPadroes(fichaComAtaqueBruto({ id: 'atq-velho', nome: 'Faca', dano: '1d4', danoExtra: ' 1d6 ' })).ataques[0]` → `[a.danosExtras.length, a.danosExtras[0].formula, a.danosExtras[0].tipoDano, 'danoExtra' in a].join('|')` | `'1|1d6||false'` |
| 4 | Conversão: danoExtra vazio não cria linha | igual, com `danoExtra: ''` → `[len, 'danoExtra' in a].join('|')` | `'0|false'` |
| 5 | Conversão é idempotente | `c1 = completarPadroes(bruta); JSON.stringify(completarPadroes(c1).ataques) === JSON.stringify(c1.ataques)` | `true` |
| 6 | Importar (sanitizar) converte danoExtra sem avisar campo ignorado | `av = []; s = OP.state.sanitizar({ ataques: [{ nome: 'Faca', dano: '1d4', danoExtra: '2d6' }] }, av); s.ataques[0].danosExtras[0].formula + '|' + av.join(' ').indexOf('danoExtra')` | `'2d6\|-1'` |
| 7 | No máximo 10 danos extras por ataque | `[novoAtaque({ danosExtras: doze }).danosExtras.length, sanitizar({ ataques: [{ danosExtras: doze }] }, av).ataques[0].danosExtras.length, /Listas cortadas/.test(av.join(' '))].join('\|')` | `'10\|10\|true'` |
| 8 | Correções: tipo desconhecido num dano extra volta a vazio | `f = fichaDeTeste({}); f.ataques = [novoAtaque({ danosExtras: [{ formula: '1d6', tipoDano: 'xyz' }, { formula: '1d4', tipoDano: 'fogo' }] })]; calc.correcoesAtaques(f).filter(c => /danosExtras/.test(c.caminho)).map(c => c.caminho + '=' + c.valor).join(';')` | `'ataques.0.danosExtras.0.tipoDano='` |
| 9 | Exportar e importar: os danos extras voltam iguais | `f = fichaDeTeste({}); f.ataques = [ataqueGrupos]; r = OP.state.lerImportacao(JSON.stringify(OP.state.envelopeFicha(f))); r.ok + '|' + r.fichas[0].ataques[0].danosExtras.map(e => e.formula + '/' + e.tipoDano).join(',')` | `'true\|1d6/balistico,1d4/perfurante,2/'` |
| 10 | estadoAtaques: validade de cada dano extra (vazio vale, "abc" não) | `calc.estadoAtaques(Object.assign({}, lutaFor2, { ataques: [ataqueExtraRuim] }))[0].danosExtras.map(e => e.valido).join(',')` | `'true,false,true'` |
| 11 | rolarDano normal: Balístico 14 e Perfuração 3, total 17 | `comDados([r(5,8), r(4,6), r(3,4)], ...)`; `d.grupos.map(g => g.tipo + '=' + g.subtotal).join(',') + '\|' + d.total` | `'balistico=14,perfurante=3\|17'` (7 + 4 + 2 + 1 = 14) |
| 12 | rolarDano crítico: só os dados do principal dobram | `comDados([r(3,8), r(6,8), r(4,6), r(3,4)], {critico:true})`; grupos + total + multDados | `'balistico=18,perfurante=3\|21\|2'` ((3 + 6 + 2) + 1 + 4 + 2 = 18) |
| 13 | rolarDano crítico: dados dos extras continuam 1d6 e 1d4, marcados "extra" | mesma fila; `d.termos.filter(t => t.extra && t.tipo === 'dado').map(t => t.qtd + 'd' + t.faces + ':' + t.rotulo).join(',')` | `'1d6:extra,1d4:extra'` |
| 14 | Ataque sem tipo forma o grupo "sem tipo"; extra vazio é ignorado | `ataqueSemTipo`, `comDados([r(2,4), r(5,6)])`; `d.grupos.map(g => g.nome + '=' + g.subtotal).join(',') + '\|' + d.total` | `'sem tipo=3,Fogo=5\|8'` |
| 15 | Dano extra inválido: erro diz a linha e nada rola | `d = rolarDano(lutaFor2, ataqueExtraRuim, {}); d.ok + '\|' + /dano extra 2/.test(d.erro)` | `'false\|true'` |
| 16 | Rolar ataque: acerto normal rola o dano junto | `comDados(d20s(10,3).concat([r(5,8), r(4,6), r(3,4)]), () => rolarAtaqueComDano(lutaFor2, ataqueGrupos, {}))` → `[t.total, t.critico, t.dano.total, t.danoPulado].join('\|')` | `'15\|false\|17\|'` |
| 17 | Rolar ataque: crítico rola o dano crítico | `d20s(19,3).concat([r(3,8), r(6,8), r(4,6), r(3,4)])` → `[t.total, t.critico, t.dano.total, t.dano.multDados].join('\|')` | `'24\|true\|21\|2'` |
| 18 | Rolar ataque: errou a Defesa e o dano não rola | `d20s(10,3)`, `{ defesaAlvo: 30 }` → `[t.acertou, t.dano === null, t.danoPulado].join('\|')` | `'false\|true\|errou'` |
| 19 | Rolar ataque: total igual à Defesa acerta e rola o dano | `d20s(10,3).concat([r(5,8), r(4,6), r(3,4)])`, `{ defesaAlvo: 15 }` → `[t.acertou, t.dano.total].join('\|')` | `'true\|17'` |
| 20 | Rolar ataque: gasta 1 munição só e rola o dano | `ataqueMunicaoExtra`, `d20s(10).concat([r(5,12), r(4,6)])` → `[t.municaoRestante, t.dano.total].join('\|')` | `'2\|9'` |
| 21 | Rolar ataque: sem munição bloqueia tudo | `t = rolarAtaqueComDano(lutaFor2, ataqueSemMunicao, {})` → `[t.ok, t.bloqueado, t.dano === undefined].join('\|')` | `'false\|true\|true'` |
| 22 | Rolar ataque: dano extra inválido → o teste rola e o dano fica de fora com aviso | `d20s(10,3)`, `ataqueExtraRuim` → `[t.ok, t.dano === null, t.danoPulado, /dano extra 2/.test(t.danoErro)].join('\|')` | `'true\|true\|erro\|true'` |
| 23 | Rolar ataque sem fórmula de dano: só o teste, sem aviso | `d20s(10,3)`, `ataqueSemDano` → `[t.ok, t.dano === null, t.danoPulado, t.danoErro].join('\|')` | `'true\|true\|sem-dano\|'` |

### 7.2 `js/tests-etapa11.js` (preparados; usar `comEfeitos(DEFS, CAT, …)`, `comPoder(agente(), 'teste-geral')` e `atq = OP.state.novoAtaque({ nome: 'x', pericia: 'luta', dano: '1d6' })`)
Fila comum: `[r(10,20), r(1,20), r(3,6)]` (FOR 2 → 2d20 e depois o 1d6).

| # | Nome | Preparo | Esperado |
|---|---|---|---|
| E1 | E11 · Ataque com dano: cobra o preparado de ataque e o de dano uma vez cada | `prepararGasto(f, 'teste-geral__ataque', 1)` e `'teste-geral__dano', 1`; `{ defesaAlvo: 1 }` → `[t.bonus - calc.periciaBonus(f, 'luta'), t.dano.total, pe0 - peDepois, f.efeitos.preparados.length].join('\|')` | `'5\|8\|4\|0'` (3 + 5 de dano; 2 + 2 PE) |
| E2 | E11 · Ataque com dano que erra: o preparado de dano fica e não gasta PE | os dois preparados; `{ defesaAlvo: 99 }` → `[pe0 - pe, ids dos preparados, t.danoPulado].join('\|')` | `'2\|teste-geral__dano\|errou'` |
| E3 | E11 · Ataque com dano sem PE para o dano: o teste vale e o dano fica de fora | `f.recursos.pe.atual = 2`, os dois preparados, `{ defesaAlvo: 1 }` → `[t.ok, t.danoPulado, /PE insuficiente/.test(t.danoErro), f.efeitos.preparados.length, calc.estadoRecurso(f, 'pe').atual].join('\|')` | `'true\|erro\|true\|1\|0'` |
| E4 | E11 · Sem Defesa informada e com dano preparado: só o teste rola (o PE do dano espera) | os dois preparados, `{}` → `[t.ok, t.danoPulado, ids dos preparados, pe0 - pe].join('\|')` | `'true\|preparado\|teste-geral__dano\|2'` |

### 7.3 `js/tests-etapa10.js` (2 testes de tela, no molde do E15)
Os dois acrescentam um ataque à ficha aberta e o tiram no `finally`, com `OP.state.atualizar('ataques', OP.state.ficha.ataques.filter(a => a.id !== atq.id))`.

Ataque usado: `atq = OP.state.novoAtaque({ nome: 'Teste extras', dano: '2d10', danoBonus: 2, tipoDano: 'balistico', critMargem: 19, critMult: 2, danosExtras: [{ formula: '1d6' }, { formula: '1d4', tipoDano: 'perfurante' }, { formula: '' }] })`.

| # | Nome | Conta | Esperado |
|---|---|---|---|
| E21a | E21 · Cartão do ataque: o resumo junta o dano por tipo | `document.querySelector('[data-ataque="' + atq.id + '"] [data-resumo-mesa]').textContent` | `'Dano 2d10+2+1d6 Balístico + 1d4 Perfuração · crítico 19/x2'` |
| E21b | E21 · Danos extras: linha do papel e "+ Dano extra" some no limite de 10 | lê `.ataque__extras-texto`, o `hidden` de `[data-adicionar-extra]` e depois `OP.state.atualizar('ataques.' + i + '.danosExtras', Array.from({ length: 10 }, () => OP.state.novoDanoExtra({ formula: '1' })))` e o `hidden` de novo | `'1d6, 1d4 Perfuração\|false\|true'` |

### 7.4 Novo total
686 − 6 + 23 + 4 + 2 = **709**. O esperado fica `{ total: 709, aprovados: 709, falhas: 0 }`; atualizar o README (`:166`).

---

## 8. Roteiro de verificação no navegador

Servidor: `cd /home/user/fichas-op && python3 -m http.server 8765 --bind 127.0.0.1 &`. No fim, `pkill -f "http.server 8765"`.

Script fora do repositório (scratchpad), com `require('playwright')`, `import { semente } from '/home/user/fichas-op/docs/redesign/tools/capturar.mjs'`, fixtures de `docs/redesign/fixtures`, `reducedMotion: 'reduce'` e `op_prefs` com som `'nao'`.

Para forçar os dados:
```js
await page.evaluate(f => { let i = 0; OP.dados.setRng(() => f[i++] ?? 0.5); }, fila)
```
com `fila` em `(v − 0,5)/faces`. A quantidade de d20 sai de `OP.calc.estadoAtaques(OP.state.ficha)[0].teste.dados.qtd`: preencher todos com o mesmo valor, e o bônus esperado vem de `.teste.bonus`.

**Antes de mudar** (no HEAD a9734e6): rodar `ida-e-volta.mjs` e `impressao.mjs` com saída em `scratch/antes`, para comparar depois.

1. **1440×900**, `#/ficha/fx-combatente`, `OP.uiPaginas.ir('combate')`.
   - Editar no Fuzil.
   - Pôr o tipo "Balístico" no select (`value` + evento `change`), porque a fixture tem tipo inválido.
   - "+ Dano extra": o foco está em `.extra__formula`; digitar `1d6`.
   - "+ Dano extra" de novo: `1d4`, tipo Perfuração.
   - Concluir. O resumo é "Dano 2d10+1d6 Balístico + 1d4 Perfuração · crítico 19/x2 · Longo · munição 24".
2. **Crítico.** Fila: d20 = 19 (×qtd), 4d10 = 7, 9, 2, 5, 1d6 = 4, 1d4 = 3. Rolar ataque.
   - `rr-total` = 19 + bônus (24 com +5); selo "Crítico".
   - `rr-detalhe` = "Dano 30 (crítico) · Balístico 27 + Perfuração 3".
   - Munição 23; caixa Crítico desmarcada.
   - Histórico: 1º "Dano: Fuzil de assalto" com 30; 2º "Ataque: Fuzil de assalto · CRÍTICO" com 24.
   - Na página Rolagens: 2 `.grupo-dano` com 27 e 3, e nenhum `[data-rolar-dano-painel]`.
3. **Erro.** `#rolagem-defesa` = 99, d20 = 10.
   - `rr-alvo` "Erra (Defesa 99)"; `rr-detalhe` termina em "· dano não rolado".
   - O topo do histórico é o Ataque. Munição 22. No painel: "Rolar dano", sem "(crítico)".
4. **Crítico que erra.** d20 = 19, Defesa 99.
   - Botão "Rolar dano (crítico)"; a caixa Crítico do cartão está **marcada**.
   - Clicar no botão do painel com a fila 7, 9, 2, 5, 4, 3: total 30; caixa desmarcada; munição 21, sem mudar.
5. **Só o dano, pelo cartão.** Defesa vazia, caixa desmarcada, fila 6, 6, 1, 1: "Balístico 13 + Perfuração 1", total 14; munição 21.
6. **Remover e Desfazer.** Editar, remover a linha 2.
   - Aviso "Dano extra removido: 1d4."; o foco vai para a fórmula 1.
   - "Desfazer": a linha volta na posição 2.
7. **Limite.** "+ Dano extra" até 10 linhas: o botão some. Remover as vazias.
8. **Persistência.**
   - Recarregar: as linhas ficam.
   - `OP.fichas.exportarTexto()` tem `danosExtras` e não tem `danoExtra`.
9. **Conversão.** Contexto novo, com a fixture combatente alterada: `ataques[1].danoExtra = '1d6'`, sem `danosExtras`.
   - Ao abrir: `ataques[1].danosExtras[0].formula === '1d6'` e `!('danoExtra' in ataques[1])`.
   - Resumo do Soco: "Dano 1d4+4+1d6 · crítico 20/x2".
10. **Impressão.** `dispatchEvent(new Event('beforeprint'))` e depois `emulateMedia({ media: 'print' })`.
    - `.ataque__extras` com `display: none`.
    - No Fuzil, `[data-extras-impresso]` visível com "1d6, 1d4 Perfuração"; no Soco, com `.impressao-vazio`.
    - `page.pdf` para o scratchpad e `pdftotext`: o texto contém "1d4 Perfuração".
    - `afterprint`.
11. **Layout** em 320×568, 360×740, 390×844, 768×1024, 1024×768 e 1440×900, com o Fuzil em edição e 2 extras:
    - `documentElement.scrollWidth <= innerWidth`;
    - os filhos de cada `.extra` ficam dentro do retângulo do cartão;
    - 320 e 360: o tipo fica na 2ª linha (`top` do tipo ≥ `bottom` da fórmula);
    - 390 ou mais: os três na mesma linha (tops a até 2 px uns dos outros);
    - em ≤ 1023 px: remover e seletor com 44 px ou mais;
    - capturas em resumo e em edição no scratchpad.
12. **Condições.** Em 768×1024 e 1280×800, com Sangrando ativa: a largura de `input[data-cond-nota]` é de **200 px ou mais** (hoje cerca de 50 e 140). Em 390×844, o mesmo layout de hoje (uma coluna).
13. **Teclado.** Em edição, Tab a partir de "Dano" segue a ordem do §3.6, até Alcance.
14. **Temas.** Capturas do cartão em `claro` e `contraste`.
    - `OP.ui.auditarContraste('escuro'|'claro'|'contraste')`, `auditarAcessibilidade()`, `auditarAlvosToque()` e `auditarLayout()`: falhas ≤ as do HEAD (comparar com uma rodada antes).
15. **Testes.** `OP.runTests()` em 1440×900 e em 390×844 dá `{ total: 709, aprovados: 709, falhas: 0 }`.
16. **Ferramentas:**
    - `node docs/redesign/tools/contar-literais.mjs css/style.css`: `fora` = 0 em todas as categorias.
    - `node docs/redesign/tools/capturar.mjs --saida <scratch>/combate-depois --viewports 390x844,768x1024,1440x900 --telas ficha-combatente-combate,ficha-nova-combate`, comparado com `.../scratchpad/combate-atual/`:
      - axe grave/crítico 0, overflow 0, alvos <44 em 390 e 768 sem aumento, console só o 404 de `/api/eu`;
      - o resumo das fixtures é o mesmo, e "Rolar dano" aparece em contorno.
    - `node docs/redesign/tools/comparar.mjs <combate-atual> <combate-depois> --ignorar-ausentes`. Diferenças **esperadas**: altura de `#secao-condicoes` em 768 (A4). Nenhuma outra.
    - `node docs/redesign/tools/impressao.mjs --saida <scratch>/depois --comparar <scratch>/antes`: **0 diferenças** (seções e títulos iguais; as fixtures não têm extras).
    - `node docs/redesign/tools/ida-e-volta.mjs --saida <scratch>/depois/ida-e-volta.json --comparar <scratch>/antes/ida-e-volta.json`:
      - `identico: true` em todas;
      - o hash da `nova` igual, porque ela não tem ataques;
      - os de combatente, especialista, ocultista e backup diferentes só pelo `danosExtras: []` no lugar de `danoExtra: ''`. Conferir abrindo os JSON.

---

## 9. Ordem de implementação (um commit por passo, em `claude/dano-extra`; commit e push só com o aval do usuário)

1. **Modelo** (`js/state.js`): §2.1 a §2.3, testes 1 a 7 e 9. Remover os 6 testes antigos e os 2 fixtures. Rodar `OP.runTests()`.
2. **Cálculo** (`js/calc.js`): §2.5, testes 8 e 10.
3. **Rolagens** (`js/rolagens.js`): §4.1, testes 11 a 23 e E1 a E4. As falhas dos testes antigos de tela que dependiam de `danoExtraValido` somem aqui.
4. **Formulário** (`js/ui.js`, `css/style.css`, `css/print.css`): §3.1 a §3.10 e E21a/E21b. O resumo (§3.7) e a ordem do Tipo (A3) entram aqui, porque já fazem parte do formulário.
5. **Resultado** (`js/ui.js` §4.2 e §5; `css/style.css` §5.3).
6. **Ajustes de Combate** (A1, A4, A5): CSS, comentários do `index.html`. Rodar o §8, passos 11, 12 e 14.
7. **Documentação:**
   - README: trocar a linha `:71` por três bullets (Dano extra em lista com tipo; Rolar ataque já rola o dano; dano agrupado por tipo) e pôr o total 709.
   - `DESIGN.md`: A6; em "Cartões em resumo", o dano junto e "Rolar dano" em contorno; nova seção "Dano extra e dano por tipo"; no frontmatter, `button-roll-damage-outline` (fundo transparente, texto `{colors.pv}`).
   - `docs/redesign/02-arquitetura.md`, B.9.1: uma linha "> Revisto em DESIGN.md (Cartões em resumo): no cartão de ataque, 'Rolar dano' é contorno".
   - Opcional: salvar este plano em `docs/dano-extra/PLANO.md`.
8. **Verificação completa** (§8) e relatório.

---

## 10. Aceite mensurável

- `OP.runTests()` = 709/709 em 1440×900 e em 390×844.
- `contar-literais`: 0 fora em todas as categorias.
- `impressao.mjs --comparar antes`: 0 diferenças. `ida-e-volta.mjs`: `identico: true` nas 4 fixtures e no backup; `nova` com o mesmo hash de antes.
- Capturas 390, 768 e 1440: overflow 0, axe grave/crítico 0, alvos <44 em 390 e 768 sem aumento; em 320 e 360, o tipo do extra na 2ª linha e sem overflow.
- Roteiro do §8: todos os números conferem (24/30, 27 + 3, munição 24→23→22→21, histórico com 2 linhas, botão do painel só sem dano, caixa Crítico só no crítico sem dano).
- Nota da condição com 200 px ou mais em 768×1024 e 1280×800.
- Uma ficha com `danoExtra: '1d6'` abre com `danosExtras[0].formula = '1d6'`, sem `danoExtra`, e sem aviso de campo ignorado ao importar.
- Nenhum texto do livro novo; os textos novos são estes: "Dano extra", "Soma ao dano; o crítico não multiplica.", "Mesmo tipo", "+ Dano extra", "Dano extra removido", "Dano não rolado…", "Rolar dano (crítico)".

---

## 11. Riscos

- **Desfazer por índice** (`ataques.N.danosExtras`): se um ataque anterior for removido nos 10 s do aviso, o Desfazer pode devolver a linha a outro ataque. É o mesmo comportamento já aceito em `inventario.itens.N.bonus` e `melhorias`. Fica documentado e não é tratado.
- **Seletor próprio** nos selects criados depois: depende do MutationObserver de `js/ui-seletor.js`. O §8 confere a largura, o foco e o rótulo "Tipo do dano extra n".
- **Impressão**: se os seletores `:not(.extra__formula)` e `:not(.extra__tipo)` forem esquecidos, uma fórmula longa vira `.impressao-nota` e quebra o E15, ou um select vazio esconde demais. O E21b e o §8.10 cobrem.
- **Ordem do gerador de dados nos testes**: principal, extras e só então os fixos. Se mudar, os testes 11 a 20 mudam.
- **PE e preparados**: o caso "preparado sem Defesa" deixa de rolar o dano junto, o que pode surpreender. A mensagem e o botão do painel explicam (ver Decisões).
- **Baselines antigas** (`evidencias/baseline`, de 0520742): já divergem desde a9734e6. Comparar com uma rodada "antes" feita no HEAD, não com a baseline.
- **Fixtures com tipo inválido**: escondem o tipo nas capturas. O roteiro define o tipo pela tela.
- **`container-type` no cartão de condição**: cria contenção de layout. O cartão não tem descendentes `position: absolute` ou `fixed` que dependam disso; o §8.12 confere.

---

## 12. Decisões que o usuário pode querer revisar

1. **Sempre rolar o dano junto**, sem opção para desligar (o pedido era poupar cliques; uma preferência seria função nova).
2. **Errou a Defesa informada: sem dano, mesmo no crítico.** O painel oferece "Rolar dano (crítico)" para quem quiser rolar assim mesmo.
3. **Poder preparado para o dano sem Defesa informada: o dano não rola junto.** Assim o PE não é gasto num erro. Alternativa: rolar e cobrar sempre.
4. **Fórmula de dano inválida: o teste rola mesmo assim** (e gasta munição), e o dano fica de fora com aviso. Alternativa: bloquear tudo.
5. **Na faixa "Último resultado", o número grande é o total do ataque** e o dano vai no texto. Alternativa: mostrar o dano no número grande quando acerta.
6. **Duas linhas no histórico** (ataque e dano) em vez de uma.
7. **"Rolar dano" do cartão em contorno** (A1). Muda a "assinatura" do botão vermelho cheio; o do painel continua cheio.
8. **Limite de 10 extras**, e linha vazia fica até ser removida (é ignorada).
9. **"Mesmo tipo" acompanha o ataque**: se o tipo do ataque mudar, os extras sem tipo mudam junto.
10. **Bônus de dano e bônus de poderes sempre no tipo do ataque.** Os grupos vêm com o do ataque primeiro e os outros na ordem da lista.
11. **Resumo do cartão com o tipo ao lado do dano** (A2) e **Tipo de dano antes do Crítico** no formulário (A3).
12. **Subtotal negativo não é cortado em 0** (como hoje).
13. **Não corrigir agora as fixtures** (`'balístico'` e `'corte'`): regenerar mexe nas capturas e baselines do redesign. Sugestão: um commit separado em `tools/gerar-fixtures.mjs` (`balistico`, `cortante`) com regeneração.
14. **Manter a conversão do `danoExtra` de texto** mesmo sem ele ter sido publicado. Ela é barata e cobre o caso de o PR #35 ser mesclado antes deste trabalho.

---

### Critical Files for Implementation
- /home/user/fichas-op/js/rolagens.js
- /home/user/fichas-op/js/ui.js
- /home/user/fichas-op/js/state.js
- /home/user/fichas-op/js/calc.js
- /home/user/fichas-op/css/style.css
- Apoio: /home/user/fichas-op/js/tests.js, /home/user/fichas-op/js/tests-etapa11.js, /home/user/fichas-op/js/tests-etapa10.js, /home/user/fichas-op/css/print.css, /home/user/fichas-op/index.html, /home/user/fichas-op/README.md, /home/user/fichas-op/DESIGN.md
