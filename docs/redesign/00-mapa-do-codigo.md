# 00 · Mapa do código (Fase 0.1)

Escopo: leitura estática do repositório em `/home/user/fichas-op` (commit `5d6c361`, árvore com alterações não commitadas listadas no fim). Nenhum arquivo do site foi alterado. Nenhum navegador foi aberto: `OP.runTests()` e as auditorias **não foram executados** nesta fase; aparecem aqui como o que o código declara.

Convenções: `arquivo:linha`. "Contagem" = medida com grep/Python sobre o arquivo indicado. Tamanhos em bytes conforme `wc -c`.

---

## 1. Stack e build

| Item | Fato | Evidência |
|---|---|---|
| Linguagem | HTML, CSS e JavaScript puros. Sem framework, sem bundler, sem TypeScript. | `README.md:153`; `CLAUDE.md` ("Projeto") |
| Build | Nenhum. "edite e recarregue". | `README.md:153` |
| Lint / formatador | Nenhum arquivo de configuração na raiz (`package.json` ausente na raiz; só `worker/package.json` com `"type": "module"`). | listagem de arquivos; `worker/package.json` |
| Dependências externas no site | Nenhuma. Fontes são locais (`fonts/`, 8 `.woff2` + 2 licenças OFL). | `css/style.css:31-89`; listagem de `fonts/` |
| Imagens raster no repositório | Nenhuma (`.png/.jpg/.gif/.webp/.svg` fora de `.claude/` não encontrados). | `find` na raiz |
| Carregamento de scripts | 46 `<script src>` em sequência no fim do `<body>`, sem `type="module"`. Namespace global `window.OP`. | `index.html:2120-2179` |
| Namespace `OP` | Cada módulo anexa um objeto: `OP.storage` (`js/storage.js:202`), `OP.prefs` (`js/prefs.js:184`), `OP.state` (`js/state.js:1571`), `OP.fichas` (`js/fichas.js:657`), `OP.calc` (`js/calc.js:4111`), `OP.ui` (`js/ui.js:4034`), `OP.uiApp` (`js/ui-app.js:394`), `OP.uiPaginas` (`js/ui-paginas.js:495`) e outros (ver §2). | grep `OP\.[a-zA-Z]* = ` |
| Servidor | Site estático. Worker Cloudflare opcional (`worker/index.js`), ligado por `wrangler.jsonc`: `main: worker/index.js`, `assets.directory: ./`, `run_worker_first: ["/api/*"]`, binding D1 `DB`. | `wrangler.jsonc:1-25` |
| Publicação de arquivos | `.assetsignore` exclui `worker`, `wrangler.jsonc`, `.assetsignore`, `.git`, `.github`, `.claude`, `.impeccable`, `node_modules`, `*.md`, `docs`. | `.assetsignore` |
| Testes das fórmulas | `OP.runTests()` no console. Expressa em `README.md:155` como `{ total: 637, aprovados: 637, falhas: 0 }`. Não executado nesta fase. | `js/tests.js:949` (`OP.runTests = runTests`) |
| Testes carregados na página de produção | Sim: 5 scripts de teste são carregados no `index.html` ("não rodam sozinhos"). | `index.html:2174-2179` |
| Auditorias de UI | `OP.ui.auditarLayout` (`js/ui-auditoria.js:62`), `auditarContraste(temaId)` (`:85`), `auditarAcessibilidade` (`:147`), `auditarTitulos` (`:175`), `auditarAlvosToque` (`:187`). Expostas em `:208-210` e em `OP.ui`. | `js/ui-auditoria.js` |
| Testes do Worker | `worker/tests/worker.test.mjs`, `worker/tests/d1-sqlite.mjs`. Não lidos em detalhe. | listagem |
| Ferramentas offline | `tools/gerar-conteudo.mjs` (gera conteúdo protegido a partir de texto do livro), `tools/gerar-arsenal.mjs`, `tools/extrair-arsenal.py`, `tools/validar-efeitos.mjs`. Conteúdo gerado fica só no servidor (`worker/LEIA-ME.md`). | cabeçalhos dos arquivos |
| Páginas extras | `admin.html` + `js/admin.js` + `css/admin.css` (tela do administrador; depende do Worker). | listagem; `js/admin.js:1-3` |

---

## 2. Árvore dos arquivos relevantes

Tamanhos (`wc -c`) e papel em uma linha. Papel conforme cabeçalho de cada arquivo ou `README.md:105-149`.

```
index.html (144 447 B, 2181 linhas)   página única: Central, Arquivo, Ficha, 18 <dialog>, sprite de ícones
css/
  style.css (368 612 B, 15 994 linhas)  tela: tokens, temas, componentes, responsivo, animações
  print-base.css (90 194 B)            impressão: layout da ficha no papel (media="print")
  print.css (31 677 B)                 impressão: ajustes e o que sai do papel
  admin.css (1 947 B)                  página admin.html
js/
  main.js (4 570 B)                    inicialização e ciclo de atualização (OP.app)
  state.js (63 321 B)                  modelo da ficha, VERSAO_MODELO=14, sanitizar, migrações, exportar/importar
  calc.js (203 057 B, 4 308 linhas)    fórmulas (311 funções)
  dados.js (8 181 B)                   motor de dados (rolagens)
  rolagens.js (26 741 B)               liga a ficha ao motor de dados
  som.js (5 978 B)                     sons das rolagens (OP.som)
  storage.js (7 130 B)                 localStorage ou memória (OP.storage)
  prefs.js (7 169 B)                   chave op_prefs (aparência do site, temas por ficha, fontes livres)
  fichas.js (25 426 B)                 várias fichas: índice op_idx_v2, op_f_<id>, abrir/salvar/exportar
  nuvem.js (26 963 B)                  sincronia com a conta e link de compartilhamento (sem tela)
  conta.js (8 860 B)                   login, resgate de código, conteúdo protegido (OP.conta)
  livro.js (8 966 B)                   conteúdo do livro liberado por código (OP.livro)
  exportar-md.js (27 492 B)            resumo da ficha em Markdown (.md)
  ui.js (207 516 B, 4 052 linhas)      interface da ficha: montagem, eventos, desenho, rituais, habilidades, confirmação
  ui-app.js (15 579 B)                 rotas #/, navegação entre telas, avisos (toasts), anunciador
  ui-fichas.js (49 020 B, 1 142 linhas) Central, Arquivo e ações com fichas
  ui-paginas.js (22 870 B)             ficha em páginas: abas (computador), dock e índice (celular), gesto
  ui-dossie.js (25 276 B)              capa do dossiê, vitais (PV/PE/SAN), ajuste de vital, tema elemental
  ui-classe.js (27 373 B)              origem, classe, trilha, progressão, diálogo de fontes
  ui-seletor.js (24 875 B)             painel próprio de listas de escolha (OP.uiSeletor)
  ui-livro.js (67 506 B, 1 351 linhas) livro na ficha: efeitos automáticos, diálogo "Escolher"
  ui-itens.js (39 673 B)               cartões dos itens do inventário, melhorias, categoria
  ui-condicoes.js (32 842 B)           condições, estados, Morrendo, descanso
  ui-defesa.js (21 608 B)              Defesa, Esquiva, Bloqueio e RD
  ui-biografia.js (23 762 B)           retrato, aliados, rivais, diário
  ui-nex.js (20 761 B)                 alterações de NEX
  ui-regras.js (11 554 B)              regras opcionais
  ui-verificacoes.js (5 896 B)         painel de verificações
  ui-aparencia.js (10 567 B)           diálogos Aparência, Sobre e Ajuda de teclado; atalho "?"
  ui-nuvem.js (14 425 B)               diálogo Compartilhar, Conta, faixa de ficha compartilhada
  ui-auditoria.js (10 090 B)           auditorias (OP.ui.auditar*)
  atmosfera.js (5 611 B)               controlador dos fundos animados (canvas)
  atmosfera-conhecimento.js (10 440 B) fundo Conhecimento (sigilos)
  atmosfera-morte.js (15 446 B)        fundo Morte (espirais)
  admin.js (10 394 B)                  tela admin.html
  tests.js (87 855 B), tests-etapa10.js (96 547 B), tests-etapa11.js (45 603 B),
  tests-itens.js (34 850 B), tests-atmosfera.js (7 120 B)   verificações (carregadas no index)
data/
  config.js (5 781 B)                  parâmetros (ex.: retratoMaxChars: 400000, linha 93)
  temas.js (1 732 B)                   temas do site (auto, escuro, claro, contraste) e tamanhos de texto
  temas-ficha.js (1 903 B)             temas elementais por ficha (neutro, sangue, morte, conhecimento, energia, medo)
  classes.js, origens.js, trilhas.js, pericias.js, habilidades.js, rituais-campos.js,
  condicoes.js, alteracoes-nex.js, efeitos.js, melhorias.js, patentes.js, danos.js,
  defesa.js, resistencias.js, elementos.js, fontes.js, regras.js                 dados de jogo
worker/
  index.js (33 954 B)                  API da conta (ver §8)
  schema.sql, LEIA-ME.md, package.json, tests/
wrangler.jsonc, .assetsignore
DESIGN.md, PRODUCT.md, README.md, CLAUDE.md, .impeccable/design.json
docs/redesign/                       pacote do redesign (este arquivo)
```

Observação: `DESIGN.md` e `PRODUCT.md` foram lidos só nos títulos (§2 e §9 de `DESIGN.md`: "Colors", "Typography", "Layout", "Do's and Don'ts"; `PRODUCT.md`: "Users", "Capabilities and Constraints", "Accessibility & Inclusion"). `.impeccable/design.json` tem as chaves `schemaVersion, generatedAt, title, extensions, components, narrative`; o conteúdo não foi analisado nesta fase.

---

## 3. Rotas, telas, páginas, seções, diálogos, menus e avisos

### 3.1 Rotas (hash)

| Rota | Tela | Evidência |
|---|---|---|
| `#/central` (ou `#`, `#/`) | Central de operações | `js/ui-app.js:5`, `:49` |
| `#/arquivo` | Arquivo de agentes | `js/ui-app.js:6` |
| `#/ficha/<id>` | Abre a ficha `<id>` (`OP.fichas.abrir`); se o id não existe, volta a `#/arquivo` | `js/ui-app.js:7`, `:140-146` |
| `#/ficha` | Ficha aberta (sem id) | `js/ui-app.js:8`, `:152` |
| `#/compartilhada/<token>` | Ficha de link de compartilhamento (só na memória) | `js/ui-app.js:9`, `:133-134`, `js/nuvem.js:499` |
| Âncoras (`#secao-pericias`, etc.) | Não são rotas; ignoradas por `aplicarRota` | `js/ui-app.js:10`, `:131` |

Funções: `lerRota` (`js/ui-app.js:46-66`), `aplicarRota` (`:128-158`), `hashchange` (`:367`). `data-vista` no `<body>`: `index.html:19`? (`<body data-vista="central">`, linha 35 do arquivo). Telas (`section.vista`): Central `index.html:156` (`vista--central`), Arquivo `:242` (`vista--arquivo`), Ficha `:298` (`vista--ficha`).

### 3.2 Barra global e navegação

- Barra fixa `header#barra-topo` (`index.html:81`). Marca "Dossiê" (`:86`, link `#/central`).
- `nav.nav-global` (`:96`): itens Central (`data-rota="central"`), Arquivo (`data-rota="arquivo"`, contagem `#nav-contagem`), Ficha (`#nav-ficha`, `data-rota="ficha"`).
- Botões de menu no canto direito (`.app-barra__acoes`, `:116-127`):
  - `#botao-conta` (Conta): **nasce com `hidden`** (`index.html:117`); `js/conta.js:49` o mostra só se `estado.disponivel`.
  - `#botao-aparencia` (Aparência) `aria-haspopup="dialog"`.
  - `#botao-sobre` (Sobre) `aria-haspopup="dialog"`.
- `p#status-salvamento role="status"` (`:116`): indicador de salvamento.

### 3.3 Faixas fixas (dentro da barra)

| Faixa | id | Condição | Evidência |
|---|---|---|---|
| Falha ao salvar (`role="alert"`) | `#faixa-falha-salvamento` + `#botao-backup-agora` | `hidden` até falha | `index.html:130-133` |
| Outra aba alterou a ficha | `#faixa-outra-aba` + `#botao-recarregar-ficha` | `hidden` | `index.html:135` |
| Ficha compartilhada | `#faixa-compartilhada` com `-entrar`, `-copia`, `-sair` | `hidden` | `index.html:140-145` |

### 3.4 Central de operações (`#vista-central`, `index.html:156-240`)

- Herói com botões `data-acao-app="nova-ficha"` (`:~170`, primário) e `data-acao-app="importar"` (fantasma) (`js/ui-fichas.js:337-343` cria/registra os dois).
- Blocos: `central__bloco--continuar` (`#central-continuar`, `:209`), `--recentes` (`#central-recentes`, `:215`), `--status` (`#central-status`, `:224`), aviso de uso `#central-uso-aviso`.
- Botões: backup (`data-acao-app="backup"`), Fontes (`data-acao-app="fontes"`, `aria-haspopup="dialog"`).
- Conteúdo gerado por `js/ui-fichas.js` (seção Central: `:352`).

### 3.5 Arquivo de agentes (`#vista-arquivo`, `index.html:242-298`)

- Contagem `#arquivo-contagem`; ações `nova-ficha`, `importar`, `backup` (`index.html:~250-265`).
- Busca `#arquivo-busca` (atalho `/`, `js/ui-app.js:377-384`).
- Filtro por classe: botões `[data-filtro-classe]` criados em `js/ui-fichas.js:588`.
- Ordenação `#arquivo-ordem`: `recentes` ("Atualizadas recentemente"), `nome` ("Nome (A–Z)"), `nivel` ("NEX / estágio (maior primeiro)"), `ordem` ("Ordem do arquivo"). Função `ordenar` em `js/ui-fichas.js:566`.
- Lista `#lista-fichas`; estados vazios `#arquivo-vazio`, `#arquivo-sem-resultado` com `#arquivo-limpar-filtros`.
- Cartão de ficha: `.cartao-agente` com ações por `data-ficha-acao` (`js/ui-fichas.js:496-498`): **Duplicar**, **Exportar**, **Excluir** (ícone `botao-icone--perigo`). "Abrir" é o link `#/ficha/<id>` (`:395`, `:408`).
- Importação por botão ou arrastar e soltar: seção `js/ui-fichas.js:760`. Input `#importar-arquivo`.

### 3.6 Ficha (`#vista-ficha`, `index.html:298`)

- Cabeçalho só de impressão `header.topo.so-impressao` (`:302`).
- Raiz dos campos `#ficha.ficha-layout` (`:313`); links "pular" `.pular-ficha` (`:315-320`): vitais, perícias, abas, página aberta.
- **Trilho** `aside#trilho-vitais` (`:444`, "Painel do agente") com `section.hud` (`:448`).
- **Zona de agente** `div.zona--info` `data-pagina="agente" data-fixa` (`:326`).
- **Zona de perícias** `div.zona--per` `data-pagina="pericias" data-fixa` (`:531`).
- **Índice/abas** `nav#indice-paginas` (`:605`) com `div#abas-paginas[role="tablist"]` (`:606`). As abas são criadas por `js/ui-paginas.js:68-80`.
- **Painéis de página** `div#paginas` (`:~608`): `div.pagina-painel[role="tabpanel"]` (`:610, 845, 884, 977, 1105, 1191, 1407`).
- **Dock de celular** `nav#dock-paginas` (`index.html:1635`): seta anterior (`data-pagina-delta="-1"`), botão índice `#dock-indice` (`aria-controls="dialogo-paginas"`, contador `#dock-contador` "1/9"), seta próxima (`+1`).

#### Páginas (ordem do índice, `js/ui-paginas.js:21-31`)

| # | id | nome | aba no computador | painel no HTML |
|---|---|---|---|---|
| 1 | resumo | Resumo | não (fixo na coluna) | `section#secao-atributos` `data-pagina="resumo" data-fixa` `:406`, `section#secao-testes` `:509` |
| 2 | pericias | Perícias | não (fixo) | `div.zona--per` `:531` |
| 3 | combate | Combate | sim | `#pagina-combate` `:610` |
| 4 | habilidades | Habilidades | sim | `#pagina-habilidades` `:845` |
| 5 | rituais | Rituais | sim | `#pagina-rituais` `:884` |
| 6 | inventario | Inventário | sim | `#pagina-inventario` `:977` |
| 7 | biografia | Biografia | sim | `#pagina-biografia` `:1105` |
| 8 | agente | Agente | sim | `#pagina-agente` `:1191` (e `div.zona--info` `:326`) |
| 9 | rolagens | Rolagens | sim | `#pagina-rolagens` `:1407` |

Medidas: 9 páginas no índice; 7 abas no computador (`aba: true`, 7 entradas). Limite de computador `LARGURA_COMPUTADOR = 1280` (`js/ui-paginas.js:33`). Gesto de deslizar no celular: `touchstart` `:294`, `touchend` `:301`.

#### Seções da ficha (`section.secao`, contagem 15)

| Seção | id | Linha | Observação |
|---|---|---|---|
| Identificação (capa do dossiê) | `#secao-identificacao` | `:328` | botão "regras opcionais" `#botao-regras-opcionais` `:330` |
| Atributos | `#secao-atributos` | `:406` | `data-modo="mesa"` |
| Defesa e testes | `#secao-testes` | `:509` | |
| Perícias | `#secao-pericias` | `:533` | `data-modo="mesa"` |
| Resultado rápido | `#resultado-rapido` | `:594` | `section`, `data-vazio`, `data-critico`; botão `#rr-detalhes` `:~600` |
| Ataques | `#secao-ataques` | `:613` | |
| Condições e estados | `#secao-condicoes` | `:626` | |
| Defesa e derivados | `#secao-defesa` | `:741` | `#rd-resumo` `:833` |
| Habilidades e poderes | `#secao-habilidades` | `:847` | |
| Efeitos automáticos | `#secao-livro` | `:875` | `hidden` por padrão |
| Rituais | `#secao-rituais` | `:886` | |
| Inventário | `#secao-inventario` | `:979` | |
| Biografia | `#secao-biografia` | `:1108` | aliados, rivais, diário |
| Origem, classe e trilha | `#secao-identidade` | `:1234` | |
| Alterações de NEX | `#secao-alteracoes` | `:1285` | `hidden` por padrão |
| Recursos | `#secao-recursos` | `:1373` | |
| Painel de rolagens | `aside#rolagens` | `:1409` | também é a página `#pagina-rolagens` (`:1407`) |

### 3.7 Diálogos `<dialog>` (18 em `index.html`)

| # | id | Título | Linha |
|---|---|---|---|
| 1 | dialogo-patente | Patente e crédito | 1027 |
| 2 | dialogo-carga | Capacidade de carga | 1065 |
| 3 | dialogo-editar-atributos | Editar atributos | 1483 |
| 4 | dialogo-editar-pericias | Editar perícias | 1520 |
| 5 | dialogo-vital | PV / PE / SAN (ajuste de vital; título dinâmico) | 1597 |
| 6 | dialogo-paginas | Índice da ficha (celular) | 1649 |
| 7 | dialogo-confirmar | Confirmar (`<form method="dialog">`) | 1675 |
| 8 | dialogo-fontes | Fontes | 1691 |
| 9 | dialogo-aparencia | Aparência | 1709 |
| 10 | dialogo-sobre | Sobre | 1749 |
| 11 | dialogo-conta | Conta (inclui `#conta-nuvem` `:1801`) | 1778 |
| 12 | dialogo-livro | Escolher (origem, trilha, poderes, rituais, itens) | 1833 |
| 13 | dialogo-compartilhar | Compartilhar ficha | 1861 |
| 14 | dialogo-defesa | Defesa, Esquiva e Bloqueio (3 `section.calculo`: `:1920, :1937, :1945`) | 1911 |
| 15 | dialogo-rd | RD · redução de dano | 1956 |
| 16 | dialogo-regras | Regras opcionais (3 `section.regra-opcional`: `:1989, :2012` e demais) | 1979 |
| 17 | dialogo-ajuda | Ajuda de teclado | 2044 |
| 18 | dialogo-descanso | Descansar | 2071 |

Diálogos não-`<dialog>`:
- **Painel de listas de escolha** (`OP.uiSeletor`, `js/ui-seletor.js`): criado por JS, não é `<dialog>`. Em telas com `(max-width: 719px)` vira gaveta (`js/ui-seletor.js:24`, `.seletor-painel--gaveta` em `css/style.css:9950`).
- **Ajuste de vital no celular**: `dialogo-vital` vira "gaveta de baixo" (`index.html:1596`, `css/style.css:9550`).

Abertura de diálogos: helper `abrirDialogo` (`js/ui-aparencia.js:63-75`), exposto como `OP.ui.abrirDialogo` (`:232`). Ver duplicatas em §4.

### 3.8 Menus e gavetas (resumo)

- **Conta**: `#botao-conta` → `#dialogo-conta`. Blocos: Seus acessos, Fichas na conta (`section#conta-nuvem`, `:1801`), admin (`js/conta.js:54`).
- **Aparência**: `#botao-aparencia` → `#dialogo-aparencia` (`index.html:1709`). Grupos `#aparencia-tema-opcoes`, `#aparencia-fonte-opcoes`, `#aparencia-som` (`:1737`), movimento, diário na impressão.
- **Sobre**: `#botao-sobre` → `#dialogo-sobre` (`index.html:1749`). Mostra versões, uso de armazenamento (`js/ui-aparencia.js:155-157`) e atalho para backup (`js/ui-aparencia.js:11`).
- **Índice da ficha** (celular): `#dock-indice` → `#dialogo-paginas`.

### 3.9 Toasts (avisos rápidos)

- Região `#avisos-app` `role="status" aria-live="polite"` (`index.html:1669`).
- `aviso(tipo, texto, opcoes)` em `js/ui-app.js:282`. Tipos: `ok`, `aviso`, `erro`.
- Duração: `ok` 4 500 ms, `aviso` 6 500 ms, `erro` 8 000 ms (`js/ui-app.js:25`).
- Máximo simultâneo: 3; o mais antigo sai (`js/ui-app.js:26`, `:330`).
- Ação opcional `opcoes.acao = { rotulo, fazer }` (botão no toast).

### 3.10 Anunciador (leitura por leitor de tela)

- Região única oculta `#anunciador` `role="status" aria-live="polite" aria-atomic="true"` (`index.html:1672`).
- Função `anunciar(texto)` em `js/ui-app.js:348`; exposta como `OP.uiApp.anunciar`.

---

## 4. Componentes e duplicatas

### 4.1 Componentes (onde são usados)

| Componente | Definição | Usado em |
|---|---|---|
| Diálogo `.dialogo` (cabeçalho `.dialogo__topo`, título `.dialogo__titulo`, botão fechar `.botao-icone[data-fechar-dialogo]`) | `index.html` (18) | todos os diálogos (§3.7) |
| Botão `.botao` (`--primario`, `--fantasma`, `--pequeno`, `--grande`, `--adicionar`, `--compacto`) | `css/style.css`; 26 variantes `^\.botao[a-z-]*` | `index.html` e JS |
| Botão de ícone `.botao-icone` | 17 ocorrências em `index.html`, todas com `aria-label` na mesma linha | diálogos e cartões |
| Cartão de item `.item` / `alternarCartao` | `js/ui-itens.js:693` | inventário (`#pagina-inventario`) |
| Cartão de resumo `.cartao-resumo` | `index.html` (2 ocorrências) | Central |
| Cartão de agente `.cartao-agente` | `js/ui-fichas.js:501` (`criarCartao`) | Arquivo |
| Painel `article.painel` | `index.html` (10 ocorrências) | defesa (`:751`), outros |
| Seção `section.secao` | `index.html` (15) | ficha (§3.6) |
| Trilho de vitais `.trilho` / `.hud` | `index.html:444, 448` | coluna lateral |
| Ajuste de vital `.vital-folha` | `js/ui-dossie.js:297` (`abrirFolhaVital`) | PV/PE/SAN |
| Seletor de lista `.seletor-painel` | `js/ui-seletor.js` | listas de escolha |
| Faixa `.faixa` (`--erro`, `--aviso`, `--compartilhada`) | `index.html:130-145` | barra global |
| Selo `.selo` | `index.html` (ex.: `:~600` `#rr-critico`) | resultado rápido, verificações |
| Dock `.dock` | `index.html:1635` | celular |
| Abas `.aba-pagina` | criadas em `js/ui-paginas.js:68-80` | computador |
| Legenda de ícone `details.legenda-ic` (balão) | `js/ui-paginas.js:440-456` | ícones de estado |

### 4.2 Duplicatas (mesmo padrão em 2+ lugares)

**D1. Fechar diálogo ao clicar no fundo (backdrop).** Três cópias do mesmo listener:
- `js/ui.js:905-907` (laço sobre pares botão/diálogo),
- `js/ui.js:3907-3909` (`dlgEditarAtributos`, `dlgEditarPericias`),
- `js/ui-defesa.js:403-406` (`fecharAoClicar`, usada em `:446-447`).
Condição idêntica nas três: `evento.target === dialogo || evento.target.closest('[data-fechar-dialogo]')`.

**D2. Abrir diálogo.** Helper único `abrirDialogo` (`js/ui-aparencia.js:63-75`, retorna o foco ao gatilho no `close`). Usos com o helper: `js/ui-aparencia.js:124, 163, 176, 214`; `js/ui-defesa.js:135, 378`; `js/ui-nuvem.js:128`; `js/ui-paginas.js:409`; `js/ui-condicoes.js:600`; `js/ui.js:1666` (wrapper `abrirEdicao`). **Sem o helper** (chamam `showModal()` direto): `js/conta.js:183` (fallback), `js/ui-classe.js:507`, `js/ui-condicoes.js:601`, `js/ui-dossie.js:316`, `js/ui-livro.js:475`, `js/ui-regras.js:150`, `js/ui.js:3764` (confirmação).

**D3. Mensagem de aviso dentro de diálogo** (texto + `hidden`):
- `js/conta.js:42-46` `mostrarAviso(texto, tipo)` (com classe `aviso-neutro--erro`),
- `js/ui-nuvem.js:64-67` `mostrarAviso(texto)` (mesma lógica, sem tipo),
- `js/ui.js:2757` `mostrarMensagem(elemento, mensagem)`.

**D4. Homônimos "avisar"** com significados diferentes: `js/livro.js:97` (notifica ouvintes), `js/prefs.js:128` (`avisar(prefs, tipo)`, notifica ouvintes), `js/ui-app.js:282` (`aviso()`, toast visual). Também `js/fichas.js:269` `avisarGravacao` (status de salvamento) e `js/nuvem.js:349` `avisarRecusada`.

**D5. Anúncio para leitor de tela.** Função única `OP.uiApp.anunciar` (`js/ui-app.js:348`), mas com wrappers e guardas repetidos:
- wrapper `js/ui-condicoes.js:53-54`;
- guarda inline `if (OP.uiApp && OP.uiApp.anunciar)` em `js/ui-biografia.js:124, 134`; `js/ui-defesa.js:308, 320`; `js/ui-paginas.js:220`; `js/ui-regras.js:156-157`; `js/ui.js` (6 ocorrências de `anunciar(`, incluindo `anunciarResultado` `:2578`).

**D6. Construtor de cartão** (cada módulo com a sua função):
- `js/ui-condicoes.js:124` `criarCartao(item)`,
- `js/ui-fichas.js:501` `criarCartao(resumo)`,
- `js/ui-nex.js:102` `criarCartao(alteracao, ...)`,
- `js/ui-defesa.js:167` `criarCartaoRd(rd)`,
- `js/ui-livro.js:1107` `criarCartaoFonte(info, estado)`,
- `js/ui-itens.js:693` `alternarCartao(idItem)` (cartões de item).

**D7. Lista de escolha em duas implementações.**
- `js/ui-seletor.js` (`OP.uiSeletor`, painel próprio, `montar` em `:567`), usado pelos `select` com `data-seletor-grande` (`index.html:361, 375`) e no `main.js:61`;
- `js/ui-livro.js:458` `abrirLista(config)` no `#dialogo-livro` (`index.html:1833`), para origem, poderes, rituais e itens.
O cabeçalho de `js/ui-seletor.js` descreve o painel como "no lugar do menu nativo"; o de `js/ui-livro.js:253` como "Diálogo de escolha (origem, poderes, rituais)".

**D8. Confirmação.** `js/ui.js:3745` `confirmar(opcoes)` (diálogo `#dialogo-confirmar`). `js/nuvem.js:232-240` `confirmar(titulo, texto, textoConfirmar)` é um wrapper em `Promise` que chama `OP.ui.confirmar`. `js/ui-biografia.js:431` e `js/ui-fichas.js:706, 779` também chamam `OP.ui.confirmar`.

**D9. Botão fechar (X).** SVG inline idêntico (`M3.5 3.5l9 9M12.5 3.5l-9 9`) em 17 linhas de `index.html`: `1032, 1070, 1488, 1525, 1602, 1654, 1696, 1714, 1754, 1783, 1838, 1866, 1916, 1961, 1985, 2050, 2077`. O símbolo `#ic-fechar` do sprite (`index.html`, `<symbol id="ic-fechar">`) é usado por JS: `js/ui-app.js:322`, `js/ui-seletor.js:178`.

**D10. Tecla Escape.** Listeners separados para o mesmo gesto: `js/ui-paginas.js:447-455` (fecha `details.legenda-ic`), `js/ui.js:1725-1729` (painel de seletor de atributo), `js/ui-condicoes.js:703-705` (formulário de condição personalizada), `js/ui-seletor.js:498+` (lista), `js/ui-aparencia.js:179-181` (abre ajuda com `?`).

**D11. Atributo `data-pagina` repetido.** `data-pagina="agente"` aparece em 2 elementos (`index.html:326` zona e `:1191` painel). `data-pagina="resumo"` em 2 (`:406`, `:509`). `js/ui-paginas.js:171` e `:251` localizam o alvo com `querySelector('[data-pagina="<id>"]')`, que retorna o primeiro elemento na ordem do documento.

**D12. Dois sistemas de página/celular.** O dock e o índice de celular são um conjunto (`#dock-paginas` + `#dialogo-paginas`); o Índice também lista as páginas via `ol#paginas-indice` preenchido por `js/ui-paginas.js`. Não há duplicata funcional verificada além de D11.

---

## 5. Inventário de CSS (`css/style.css`, 15 994 linhas)

### 5.1 Variáveis de cor e temas

Paletas em `css/style.css:112-326` (seção "2a. PALETAS DO SITE", linha 111 em diante):

| Bloco | Linhas | Seletor | Tokens `--cor-*` |
|---|---|---|---|
| Escuro (padrão) | 119-173 | `:root` | 33 |
| Claro | 174-224 | `:root[data-tema="claro"]` | 32 |
| Automático com sistema claro | 225-277 | `@media (prefers-color-scheme: light) { :root:not([data-tema]) }` | 32 |
| Alto contraste | 278-326 | `:root[data-tema="contraste"]` | 32 |

- Não existe bloco `@media (prefers-color-scheme: dark)`: o escuro é o `:root` padrão (`css/style.css:119`). Em "Automático" com sistema escuro, vale o `:root`.
- `--cor-sombra-suave` (`:169`) existe só no escuro; os blocos claro e contraste não a definem.
- Tokens não-cor base em `:root` (linhas 327-440): `--linha-1..3` (`:329-331`, via `color-mix`), `--brilho` (`:376`), fontes (`:389-391`), tipo (`:392-398`), raios (`:413-417`), sombras (`:420-422`), durações (`:425-428`), curvas (`:429-430`), alturas e largura (`:433-437`).
- Registro de propriedades `@property` (`:100-107`): 6 variáveis, incluindo `--acento`, `--acento-claro`, `--acento-2`, `--luz-a`, `--luz-b`, `--tinta-superficie`, `--topo-fixo`.

**Hex fora das paletas** (contagem 11 linhas de 187 com `#hex`): `:102, 103, 104, 107` (valores iniciais de `@property`), `:478, 492, 509, 523, 537` (`--papel-tom` por elemento), `:5679` (`--cor-painel: #a6b8cc`, token `--cor-` fora da paleta), `:14055` (fallback `var(--el-sangue, #e5476f)`). Não há `rgb()/rgba()/hsl()` literal no arquivo (contagem 0).

Temas elementais da ficha: `body[data-vista="ficha"][data-tema-ficha="sangue|morte|energia|medo"]` em `:561-576` (o neutro é o padrão) e `[data-elemento]` em `:453-460`.

Temas do site (ids, `data/temas.js:9-15`): `auto`, `escuro`, `claro`, `contraste`. Atributo `data-tema` no `<html>`: escuro (padrão), `claro`, `contraste` (`js/prefs.js:5-16`; script de pré-pintura `index.html:11-24`).

### 5.2 Fontes e famílias

- `@font-face` (`css/style.css:31-95`): "Cormorant Garamond" (normal, italic), "IBM Plex Sans", "IBM Plex Mono" (400, 500, 600, 700), "Sigilos de Conhecimento" (400, `font-display: block`, só letras; usada no fundo animado).
- Variáveis (`:389-391`): `--fonte-display` (Cormorant Garamond, Georgia...), `--fonte-ui` (IBM Plex Sans, system-ui...), `--fonte-mono` (IBM Plex Mono, ui-monospace...).
- Declarações `font-family` no CSS: 25 (`var(--fonte-mono)` 15, `var(--fonte-ui)` 3, `var(--fonte-display)` 1; restantes nas @font-face e no `body`).
- Escala de tipo tokens (`:392-398`): `--t-micro` 0,75rem; `--t-rotulo` 0,6875rem (11 px); `--t-pequeno` 0,7812rem (12,5 px); `--t-corpo` 0,9062rem (14,5 px); `--t-medio` 1rem; `--t-grande` 1,25rem; `--t-titulo` 1,875rem.

### 5.3 Tamanho base e tamanhos de fonte

- Tamanho base do texto: `html[data-fonte]` define `font-size` do root: `p` 14px, `m` 16px, `g` 18px, `gg` 20px (`css/style.css:11042-11045`). Sem atributo: padrão do navegador (16px).
- Os `rem` acompanham essa escolha; a conversão abaixo usa 16px.
- Declarações `font-size`: **222**; valores distintos: **45**. Top: `0.875rem` 35; `0.8125rem` 33; `0.75rem` 27; `0.7812rem` 20; `0.8438rem` 17; `0.9375rem` 10; `0.6875rem` 9; `0.9062rem` 7; `1.5rem` 6; `1.125rem` 6; `1rem` 5.
- **Abaixo de 12 px** (com raiz 16 px): **17 declarações**.
  - `0.6875rem` (11 px): 9 ocorrências; linhas `5637, 10286, 11662, 12382, 13290, 13658, 13741, 13824, 15975`.
  - `0.7188rem` (11,5 px): 4; linhas `6519, 7260, 7314, 10735`.
  - `0.5938rem` (9,5 px): 2; linhas `12597, 12890`.
  - `0.5rem` (8 px): 1; linha `5291`.
  - `0.4062rem` (6,5 px): 1; linha `5284`.
- Com raiz 14 px (`data-fonte="p"`), o total abaixo de 12 px sobe para **114** declarações (cálculo por conversão).
- `font-size: 0`: 2 declarações (`:2370`, `:10099`).
- Valores `clamp()`/`calc()` de fonte: 4 (`:4036`, `:5362`, `:11334`, `:12290`).
- `font-size` em `px` explícito: 14, 16, 18, 20 (`:11042-11045`), `:9995` (`1rem`, "evita zoom automático no iPhone"), `:6506`.

### 5.4 Espaçamento

- Tokens de espaçamento: **nenhum** (`--espaco*`, `--space*`, `--gap*` ausentes; contagem 0).
- Declarações `padding`, `margin`, `gap` (com sufixos): **1 101**. Com valor `px` literal: **907**. Com `var(--`: 45.
- Primeiros valores `px` mais frequentes (contagem por declaração): `8px` 105; `6px` 69; `12px` 69; `10px` 68; `4px` 56; `14px` 34; `2px` 24; `16px` 17; `3px` 13; `5px` 11; `22px` 11; `18px` 11; `24px` 7; `7px` 7.
- Declarações compostas mais frequentes: `10px 12px` (16), `8px 12px` (12), `6px 10px` (10), `4px 12px` (8), `12px 14px` (8), `4px 10px` (7).
- `scroll-padding-top: calc(var(--topo-fixo) + 24px)` (`:609`).

### 5.5 Raio (border-radius)

- Tokens (`:413-417`): `--raio-1` 3px, `--raio-2` 6px, `--raio-3` 10px, `--raio-4` 16px, `--raio-pilula` 999px.
- Declarações `border-radius`: **201**. Uso: `var(--raio-2)` 60; `var(--raio-3)` 30; `50%` 19; `var(--raio-1)` 16; `var(--raio-pilula)` 15; `2px` 12; `4px` 12; `0` 6; `3px` 5; `var(--raio-4)` 4; `999px` 4 (valor literal igual ao token pílula); `6px` 2; `8px` 1; `1.5px` 1; `1px` 1.
- Forma orgânica literal: `46% 54% 60% 40% / 52% 40% 60% 48%` (`:8868`).

### 5.6 Sombras

- Tokens (`:420-422`): `--sombra-1`, `--sombra-2`, `--sombra-3`. Tokens de brilho `--brilho` (`:376`) e `--cor-sombra` por tema.
- Declarações `box-shadow`: **116**; distintas: 82. Com `var(--sombra-…)`: 16 (`--sombra-2` 8, `--sombra-1` 4, `--sombra-3` 3, mais combinações); `none` 14.
- Literais sem `var(--sombra`: 93 declarações (inclui anéis de foco e `inset` de destaque).
- Anel de foco `0 0 0 3px var(--acento-suave)` ou `color-mix(...)`: 9 ocorrências (`:909, 1294, 1304, 1421, 1454, 1475, 3284, 3347, 5532` entre outras).
- Destaque `inset 2px 0 0 var(--acento)`: 4 ocorrências (`:4966, 5839, 6056, 9397`).
- `color-mix(` usado **374** vezes no arquivo.

### 5.7 z-index

- Declarações `z-index`: **30**; valores distintos: **14**. Sem tokens.
- Valores: `1` (8 usos), `2` (7), `60` (3), `-1` (2), `200` (`:731`), `20` (`:3234`), `120` (`:3586`), `150` (`:3697`), `30` (`:3730`), `6` (`:7349`), `390` (`:9760`), `400` (`:9769`), `25` (`:12535`), `40` (`:12990`).

### 5.8 Breakpoints (`@media`)

- Declarações `@media`: **102**; consultas distintas: **34**.
- Mais frequentes (contagem; primeira linha):
  - `(max-width: 1279px)` 17 (`:7369`);
  - `(min-width: 1280px)` 11 (`:7363`);
  - `(max-width: 1023px), (pointer: coarse)` 9 (`:1765`);
  - `(max-width: 1279px) and (max-height: 520px…)` 8 (`:7375`);
  - `(max-width: 719px)` 8 (`:10046`);
  - `(min-width: 1280px) and (max-height: 740px…)` 6 (`:12867`);
  - `(pointer: coarse)` 4 (`:441`);
  - `(max-width: 599px)` 4 (`:11339`);
  - `(max-width: 380px)` 3 (`:10321`);
  - `(min-width: 720px) and (max-width: 1279px)` 3 (`:11990`);
  - `(max-width: 460px)` 2 (`:1860`); `(max-width: 400px)` 2 (`:13344`); `(max-width: 1100px)` 2 (`:13157`).
- Consultas de preferência do usuário: `(prefers-color-scheme: light)` (`:225`), `(prefers-reduced-motion: reduce)` (`:10332`), `(prefers-reduced-transparency: reduce)` (`:10366`), `(prefers-contrast: more)` (`:10405`).
- Breakpoints também em JS: `LARGURA_COMPUTADOR = 1280` (`js/ui-paginas.js:33`); `CONSULTA_GAVETA = '(max-width: 719px)'` (`js/ui-seletor.js:24`).

### 5.9 Movimento

- Durações tokens (`:425-428`): `--dur-1` 120ms, `--dur-2` 200ms, `--dur-3` 320ms, `--dur-4` 600ms. Uso: `var(--dur-*)` 77 vezes.
- Curvas tokens (`:429-430`): `--curva: cubic-bezier(0.2, 0.7, 0.2, 1)`, `--curva-saida: cubic-bezier(0.16, 1, 0.3, 1)`. Uso `var(--curva*)`: 112. Literal `cubic-bezier(` fora dos tokens: 0.
- Durações literais em `ms`: 47 usos; mais frequentes: `420ms` (6), `700ms` (3), `520ms` (3), `260ms` (3), `120ms` (3), `900ms` (2), `340ms` (2), `320ms` (2), `280ms` (2), `220ms` (2), `200ms` (2). Duração literal em `s`: 1,1s a 2,6s (animações de fundo).
- `transition`: 70 declarações. `animation`: 37 declarações. `@keyframes`: 30 nomes (ex.: `dialogo-abrir`, `gaveta-subir`, `aviso-entrada`, `aviso-saida`, `pagina-entra`, `vital-variacao`, `vt-entrar`, `vt-sair`).
- `!important`: 38 linhas.
- Redução de movimento: blocos `:root:not([data-movimento="sim"]) *` (`:10333-10338`) e `:root[data-movimento="nao"] *` (`:10350-10355`), e `view-transition` (`:10343-10344`, `:10360-10361`). `data-movimento` é definido pelo script de pré-pintura (`index.html:17-18`) e por `js/ui-aparencia.js`.

### 5.10 Valores "mágicos" repetidos (resumo)

- Cores: 11 linhas com hex literal fora das paletas (§5.1).
- Tamanhos de fonte abaixo de 12 px: 17 declarações (§5.3).
- Espaçamentos em px: 907 declarações sem token (§5.4).
- Raios: `999px` literal (4) ao lado do token `--raio-pilula` (15) (§5.5).
- Sombras: 93 `box-shadow` literais (§5.6).
- Durações: `420ms` (6) sem token (§5.9).
- Breakpoints: `1279/1280` em 28 `@media` (§5.8); `719px` e `1023px` em 17 consultas.

---

## 6. Ícones

- **Como são feitos:** SVG inline com sprite de `<symbol>` no topo do `<body>`, em `index.html:44-76` (`<svg class="simbolos" aria-hidden="true" focusable="false" width="0" height="0">`).
- **Quantidade:** **31** `<symbol>` no sprite (`index.html:44-76`); **25** ids `#ic-*` referenciados por `<use href>` no HTML (33 `<use>` no total).
- **Sem fonte de ícones** (`Material`, `font-icon` etc. ausentes) e **sem `<img>` de ícone**. A única `<img>` está na biografia (retrato; verificar em §10).
- **Ícones de elemento:** `ic-neutro`, `ic-sangue`, `ic-morte`, `ic-conhecimento`, `ic-energia`, `ic-medo` (`index.html:46-51`).
- **Ícones de estado:** `ic-estado-0` a `ic-estado-3` (`index.html:70-73`), trocados por JS (`js/ui-condicoes.js:90`: `'#ic-estado-' + nivel`).
- **Ícones de interface:** `ic-central`, `ic-arquivo`, `ic-ficha`, `ic-mais`, `ic-importar`, `ic-exportar`, `ic-link`, `ic-backup`, `ic-duplicar`, `ic-lixeira`, `ic-imprimir`, `ic-busca`, `ic-seta`, `ic-fontes`, `ic-fechar`, `ic-aparencia`, `ic-teclado`, `ic-conta`, `ic-info`, `ic-descanso`, `ic-dado`.
- **Ícones de dock/fechar inline** (sem `<use>`): `index.html` tem 59 linhas com `<svg`, incluindo as setas `M10 3 5 8l5 5` e `M6 3l5 5-5 5` (dock) e o X de 17 diálogos (§4.2 D9).
- **Nome acessível:** 83 ocorrências de `aria-hidden="true"` no HTML. Os 17 `.botao-icone` têm `aria-label` na mesma linha. Botões de dock têm `aria-label` ("Página anterior", "Próxima página"; `index.html:1638, 1648`).
- Ícone de marca: `svg.marca__selo` (`index.html:87-94`) e favicon embutido em `data:` (`index.html:23`).

---

## 7. Armazenamento local

### 7.1 Chaves (OP.storage)

| Chave | Conteúdo | Módulo | Linha |
|---|---|---|---|
| `op_idx_v2` | Índice: `{ versao: 2, atualId, fichas: [{ id, nome, classe, nex, estagio, atualizadoEm }] }` | `js/fichas.js` | cabeçalho `:5`; `CHAVE_INDICE` `:18`; `lerIndice` `:118-130`; `gravarIndice` `:138` |
| `op_f_<id>` | Cada ficha (JSON do modelo) | `js/fichas.js` | `PREFIXO_FICHA` `:19`; `chaveFicha` `:51-53` |
| `op_ficha_atual` | Formato da Etapa 1: só lido na migração, nunca apagado | `js/fichas.js` | `CHAVE_LEGADA` `:20`; migração `:178-186` |
| `op_prefs` | Preferências (§7.2) | `js/prefs.js` | `CHAVE` `:22`; cabeçalho `:5-16`; leitura/validação `:23-60`; gravar `:125` |
| `op_nuvem` | Metadados da sincronia com a conta (§7.3) | `js/nuvem.js` | `CHAVE_META` `:36`; formato `:110-127`; `meta.fichas[id] = { rev, h }` `:193` |
| `op_voltar` | **`sessionStorage`** (não localStorage): rota para voltar após login | `js/conta.js` | `:162`, `:166-172` |

- Chaves lidas antes da pintura pelo script do `<head>`: `op_prefs` (`index.html:9, 14`).
- Chaves relacionadas em `README.md:82-87` (tabela) — coincidem com o código acima.

### 7.2 `op_prefs` (formato)

Cabeçalho `js/prefs.js:5-16`: `{ fontes: { livro: true, SaH: false, ... }, temas: { idFicha: "sangue", ... }, tema: "auto", tamanhoFonte: "m", movimento: "auto", incluirDiarioNaImpressao: false }`. Campos adicionais no código: `som` (`js/prefs.js:90`, valores `sim|nao`, padrão `sim`). Limites: `LIMITE_TEMAS = 500` (`:25`), validação com `dentroDe` (`:48-50`). Valores inválidos voltam ao padrão.

Valores permitidos: `tema` ∈ {`auto`, `escuro`, `claro`, `contraste`} (`data/temas.js`); `tamanhoFonte` ∈ {`p`, `m`, `g`, `gg`} (`data/temas.js:16`); `movimento` ∈ {`auto`, `sim`, `nao`} (`js/prefs.js:45`); `som` ∈ {`sim`, `nao`}.

### 7.3 `op_nuvem` (formato)

`{ versao: 1, usuario: "", ativo: true, fichas: { <id>: { rev, h } } }` (`js/nuvem.js:110`, `:117-118`). `rev` = versão no servidor; `h` = impressão digital (hash) do que está gravado localmente (`js/nuvem.js:193`). `ativo` = "Salvar minhas fichas na conta" (cabeçalho `js/nuvem.js:11-17`).

### 7.4 Versão do modelo e migrações

- `VERSAO_MODELO = 14` (`js/state.js:39`). Histórico de versões em `js/state.js:23-38` (v4 a v14).
- Leitura da versão: `versaoDosDados` (`js/state.js:930-932`): usa `versaoModelo` e, na falta, `versao`.
- Migração v7→v8 renomeia `versao` para `versaoModelo` (`js/state.js:1000-1002`).
- Divergência: `README.md:95` diz "versão do modelo 12". O código usa 14 (§10 Divergências).

### 7.5 Arquivos exportados

| Formato | Conteúdo | Nome do arquivo | Evidência |
|---|---|---|---|
| `op-ficha` | `{ formato: "op-ficha", versao: VERSAO_MODELO, ... }` | `ficha-<nome>.json` | `js/state.js:46, 1296-1297`; `js/fichas.js:567-569` |
| `op-backup` | `{ formato: "op-backup", versao: VERSAO_MODELO, ... }` | `fichas-backup-AAAA-MM-DD.json` | `js/state.js:47, 1306-1307`; `js/fichas.js:576-579` |
| Markdown | Resumo da ficha (inclui inventário com natureza, categoria, espaços e melhorias) | `ficha-<nome>.md` | `js/exportar-md.js:504-505`; cabeçalho `js/exportar-md.js:2` |

- Limite de importação: **2 MB** (`js/state.js:50` `LIMITE_ARQUIVO = 2 * 1024 * 1024`; `js/ui-fichas.js:23`).
- Recusa: texto que não é JSON, formato desconhecido, versão ausente ou maior que `VERSAO_MODELO` (`js/state.js:1321-1352`; mensagem em `:1351-1352`).
- Limites de conteúdo: texto 5 000 caracteres (`js/state.js:48`, `LIMITE_TEXTO`), listas 500 itens (`:49`, `LIMITE_LISTA`).
- Limites por lista: condições 50, diário 200, aliados/rivais 100, RD 50, melhorias 30, modificadores de categoria 20 (`js/state.js:52-58`).
- Retrato: `retratoMaxChars: 400000` (`data/config.js:93`); redução: máximo 320 px no maior lado, JPEG 0,85 (`js/ui-biografia.js:7-8`); arquivo de entrada até 15 MB antes de reduzir (`js/ui-biografia.js:28`).
- Limite de armazenamento de referência: `COTA_APROXIMADA = 5 MB` (`js/storage.js:143`, "só uma referência").
- Armazenamento em memória quando `localStorage` não está disponível: `js/storage.js:21` (classe de memória), `:48-64` (detecção), modos `local|memoria|teste`.

### 7.6 Salvamento

- Debounce de gravação: `ESPERA_SALVAR = 400` ms (`js/fichas.js:21`, uso `:392`).
- Estados: `salvo | pendente | falha` (`js/fichas.js:24-27`).

---

## 8. Endpoints do Worker (`worker/index.js`)

Só `/api/*` passa pelo Worker (`wrangler.jsonc:10`); o resto é estático. Todas as rotas em `worker/index.js:570-625`.

| Método | Caminho | Função | Linha |
|---|---|---|---|
| GET | `/api/auth/discord` | Inicia login Discord | `:578` |
| GET | `/api/auth/discord/retorno` | Retorno do login | `:579` |
| GET | `/api/eu` | Estado da conta (`configurado`, `conectado`, `usuario`, `admin`, `acessos`, `nuvem`) | `:580`; cliente `js/conta.js:85-94` |
| POST | `/api/sair` | Encerra a sessão | `:589` |
| POST | `/api/resgatar` | Resgata código de acesso | `:590` |
| GET | `/api/link/<token>` | Lê ficha por link (sem login) | `:583` |
| PUT | `/api/link/<token>` | Edita ficha por link `editar` (com login) | `:592` |
| GET | `/api/fichas` | Lista fichas na conta | `:595` |
| GET/PUT/DELETE | `/api/fichas/<id>` | Ler, gravar, apagar ficha na conta | `:596-604` |
| GET/PUT/DELETE | `/api/fichas/<id>/link` | Ver, definir, remover link de compartilhamento | `:596-604` |
| GET | `/api/conteudo/<escopo>` | Conteúdo protegido (livro, itens) para conta com acesso | `:610` |
| GET/POST | `/api/admin/codigos` | Admin: listar e criar códigos | `:615-616` |
| POST | `/api/admin/codigos/<id>/revogar` | Admin: revogar código | `:617-618` |
| GET | `/api/admin/acessos` | Admin: listar acessos | `:619` |
| POST | `/api/admin/acessos/revogar` | Admin: tirar acesso | `:620` |
| GET | `/api/admin/conteudo` | Admin: escopos de conteúdo | `:621` |
| PUT/DELETE | `/api/admin/conteudo/<escopo>` | Admin: publicar/apagar conteúdo | `:622-623` |

Limites no Worker: `LIMITE_FICHAS_NUVEM = 50` (`worker/index.js:30`); `LIMITE_BYTES_FICHA = 1 500 000` (`:31`); `LIMITE_TEXTO = 100 000` para item de conteúdo (`:24`); `LIMITE_ITENS = 500` (`:25`).

Clientes no site: `js/nuvem.js:198, 208, 278, 306, 452, 460, 466, 503, 539, 577, 582`; `js/conta.js:85, 116, 139, 156`; `js/admin.js:75-224`.

### 8.1 O que some sem Worker (site aberto como arquivo ou servido estático)

- **Botão Conta** `#botao-conta` fica oculto: `js/conta.js:49` (`refs.botao.hidden = !estado.disponivel`). `estado.disponivel` vira `false` se `podeUsarApi()` falhar (`js/conta.js:20-22`: só `http:`/`https:`) ou se `/api/eu` não devolver JSON (`:85-94`, `:24-28` lança `sem-api`).
- **Fichas na conta**: `#conta-nuvem` fica oculto (`js/ui-nuvem.js:51-52`).
- **Compartilhar** `#botao-compartilhar` (`index.html:1215`) continua visível. Ao abrir, mostra a mensagem de bloqueio `js/ui-nuvem.js:74`: "O compartilhamento por link precisa do servidor do site (não funciona com o arquivo aberto direto no computador)." Sem ação (`acao: null`).
- **Link de ficha** `#/compartilhada/<token>`: não abre (depende de `GET /api/link/<token>`, `js/nuvem.js:503`).
- **Sincronia** (`op_nuvem`): não é usada (a ficha permanece só no navegador).
- **Admin** (`admin.html`): depende de `/api/admin/*`.
- **Conteúdo protegido** (`/api/conteudo/<escopo>`): não carrega; o livro na ficha fica sem os textos fornecidos pelo servidor (`js/livro.js:1-…`).
- Sem Worker, tudo o que é local continua: fichas em `op_f_<id>`, exportar/importar `.json` e `.md`, Aparência e Sobre (`README.md:79-94`).

---

## 9. Atalhos de teclado

| Tecla | Efeito | Onde (arquivo:linha) |
|---|---|---|
| `?` | Abre "Ajuda de teclado" (fora de campos de texto; sem Ctrl/Meta/Alt) | `js/ui-aparencia.js:179-181` (`aoTecla`), registro `:222` |
| `/` | No Arquivo, foca `#arquivo-busca` (fora de campos) | `js/ui-app.js:377-384` |
| `1`…`9` | Na ficha, troca de página pelo índice (1 Resumo … 9 Rolagens). No computador, 1 e 2 levam a vitais e perícias (foco); 3…9 trocam de aba | `js/ui-paginas.js:21-31` (PAGINAS), `:346-372` (`aoTeclarNaFicha`), `:439` (registro) |
| `[` / `]` | Página anterior / próxima (no computador, entre as abas; no celular, entre as 9) | `js/ui-paginas.js:361-368` |
| `←` / `→` | Entre as abas (com foco na aba), circular | `js/ui-paginas.js:265-282` (`aoTeclarNasAbas`), registro `:393` |
| `Home` / `End` | Primeira / última aba | `js/ui-paginas.js:273-274` |
| `Escape` | Fecha balão `details.legenda-ic` | `js/ui-paginas.js:447-455` |
| `Escape` | Fecha painel de seletor de atributo (devolve foco) | `js/ui.js:1725-1729` |
| `Escape` | Fecha formulário de condição personalizada | `js/ui-condicoes.js:703-705` |
| `Escape` | Fecha lista/seletor e devolve foco | `js/ui-seletor.js:498-560` |
| `↑` / `↓` | Escolhe opção em lista aberta; no painel de atributo, entre botões | `js/ui-seletor.js:498-560`; `js/ui.js:1731-1736` |
| `Tab` / `Shift+Tab` | Foco (nativo) | — |
| `Enter` / `Espaço` | Aciona botão ou abre lista (nativo) | — |
| Diálogos `<dialog>` | `Escape` fecha pelo nativo do `<dialog>` (`showModal`) | `js/ui-aparencia.js:63-75` |
| Gesto (celular) | Deslizar horizontal troca de página (só se o gesto for claramente horizontal) | `js/ui-paginas.js:294-301` |

Texto da ajuda: `index.html:2044-2069` (`dl.ajuda__teclas`). Linha da ajuda para `1…9`: `index.html:2058`, texto: "Na ficha, troca de página (no computador, as sete abas: 1 Combate … 7 Rolagens)." **Divergência:** pelo código (`js/ui-paginas.js:351-357` e o comentário `:351`), no computador a tecla `1` é Resumo (vitais), `2` é Perícias, e `3` é Combate. Ver §10.

---

## 10. Inventário de funções do usuário (complemento do Apêndice B de `docs/redesign/PROMPT.md`)

Cada item: onde fica na interface (id/botão) e o código que executa.

### 10.1 Telas e menus (já no Apêndice B)
- Telas: Central, Arquivo, Ficha (§3.1).
- Menus: Conta (`#botao-conta`, oculto sem Worker), Aparência (`#botao-aparencia`), Sobre (`#botao-sobre`) (§3.2).

### 10.2 Central (`js/ui-fichas.js`, seção "Central de operações" `:352`)
- Nova ficha (`data-acao-app="nova-ficha"`, `js/ui-fichas.js:337`, ação `novaFicha()` `:1001-1008`).
- Importar `.json` (`data-acao-app="importar"`, `:343`, `escolherArquivo()`).
- Backup de todas (`data-acao-app="backup"`, `baixarBackup()`).
- Fontes (`data-acao-app="fontes"`, `OP.uiClasse.abrirFontes()`, `js/ui-classe.js:502`).
- Continuar a última ficha (`#central-continuar`).
- Ver recentes (`#central-recentes`) e status/uso de armazenamento (`#central-status`, `#central-uso-aviso`).

### 10.3 Arquivo (`js/ui-fichas.js`, seção "Arquivo de agentes" `:492`)
- Buscar (`#arquivo-busca`, atalho `/`).
- Filtrar por classe (`[data-filtro-classe]`, `js/ui-fichas.js:588`).
- Ordenar: recentes, nome, NEX/estágio, ordem do arquivo (`#arquivo-ordem`, `:566`).
- Limpar filtros (`#arquivo-limpar-filtros`).
- Ações por cartão (`[data-ficha-acao]`, `js/ui-fichas.js:496-498`, `:1018-1024`): **Abrir**, **Duplicar** (`duplicarFicha`), **Exportar** (`exportarFicha`), **Excluir** (`excluirFicha`, com `OP.ui.confirmar` em `:706` e `:779`).
- Importar por arrastar e soltar (`js/ui-fichas.js:760`).

### 10.4 Ficha: capa e identificação (`js/ui-dossie.js`, `js/ui-classe.js`)
- Regras opcionais (`#botao-regras-opcionais`, `index.html:330`, diálogo `#dialogo-regras`, `js/ui-regras.js:150`).
- Compartilhar ficha (`#botao-compartilhar`, `index.html:1215`, diálogo `#dialogo-compartilhar`, `js/ui-nuvem.js:122-128`): modos "ver" e "editar", novo link (invalida o anterior), desligar. Bloqueios em `js/ui-nuvem.js:69-80`.
- Tema elemental da ficha (`data-tema-ficha`, `js/ui-dossie.js:129`).
- Origem, classe, trilha, progressão (`js/ui-classe.js`; seção `#secao-identidade`, `index.html:1234`).

### 10.5 Atributos e vitais
- Editar atributos (`#dialogo-editar-atributos`, `index.html:1483`; abre por `js/ui.js:1666`).
- Modo livre (`#botao-modo-livre`, `index.html:1498`, `data-alternar="config.modoLivre"`).
- Editar perícias (`#dialogo-editar-pericias`, `index.html:1520`; modo livre de perícias `:1547`).
- PV / PE / SAN: abrir folha (`data-abrir-vital`, `js/ui-dossie.js:297`), **Dano** (`#vital-menos`, `data-vital-aplicar="-1"`, `index.html:1617`), **Cura** (`#vital-mais`, `:1618`); variação (`data-vital-delta`, 4 ocorrências).

### 10.6 Defesa, esquiva e bloqueio (`js/ui-defesa.js`)
- Abrir Defesa, Esquiva, Bloqueio (`#dialogo-defesa`, `index.html:1911`; `abrirDefesa` `js/ui-defesa.js:129`; 3 `section.calculo` `:1920, 1937, 1945`).
- RD (redução de dano) por tipo: `#dialogo-rd` (`index.html:1956`; `abrirRd` `js/ui-defesa.js:364`; `MAX_RD = 50`, `js/state.js:56`).
- Rolagem e cálculo à vista: `data-defesa-passo`, `data-esquiva`, `data-bloqueio` (`index.html`, 2 cada).

### 10.7 Perícias e testes
- Clicar perícia/teste rola (`js/rolagens.js`, `js/ui.js` "Painel de rolagens" `:2323`).
- Resultado rápido com "Detalhes" (`#rr-detalhes`, `index.html:~600`).
- Rolagem de dado com entrada `#rolagens-…` (painel de Rolagens) e histórico (só na memória: `js/ui.js:2323`).

### 10.8 Combate e condições (`js/ui-condicoes.js`, seção `#secao-condicoes` `index.html:626`)
- Adicionar condição (lista) e condição personalizada (`abrirPersonalizada` `:426`, `fecharPersonalizada` `:436`).
- Estados 0–3 (ícones `ic-estado-*`).
- Morrendo: turnos morrendo (`js/ui-condicoes.js:113`).
- Rodadas e cena: `acao === 'rodadas'`, `acao === 'cena'`.
- Descansar (`#dialogo-descanso`, `index.html:2071`; `abrirDescanso` `js/ui-condicoes.js:588`).
- Ataques: "+ Adicionar ataque" (`data-acao="adicionar-ataque"`, `index.html:622`; 3 ocorrências de `data-acao="adicionar-ataque"`/`novo-turno` etc. ver `js/ui.js`).

### 10.9 Habilidades, rituais e efeitos automáticos
- Adicionar habilidade (`data-acao="adicionar-habilidade"`, `index.html:869`).
- Adicionar ritual (`data-acao="adicionar-ritual"`, `index.html:916`).
- Livro na ficha (`#secao-livro`, `index.html:875`, `hidden` até haver conteúdo): escolher origem, trilha, poderes e rituais pelo diálogo `#dialogo-livro` (`js/ui-livro.js:484, 567, 652, 790`).
- Itens e melhorias do compêndio (`js/ui-livro.js:825`; conteúdo protegido).
- Preparar, ativar, usar, escolher (`js/ui-livro.js:1043`).

### 10.10 Inventário (`js/ui-itens.js`, `#secao-inventario` `index.html:979`)
- Adicionar item (`data-acao="adicionar-item"`, `index.html:1022`).
- Cartão de item: abrir/fechar (`alternarCartao` `js/ui-itens.js:693`), editar e ler, melhorias (`abrirMelhorias` `js/ui-livro.js:970`), "Modificar categoria".
- Patente e crédito (`#dialogo-patente`, `index.html:1027`).
- Capacidade de carga (`#dialogo-carga`, `index.html:1065`).
- Limites: melhorias por item 30, modificadores de categoria 20 (`js/state.js:57-58`).

### 10.11 Biografia (`js/ui-biografia.js`, `#secao-biografia` `index.html:1108`)
- Retrato: enviar imagem (redução para 320 px, JPEG 0,85), remover (`js/ui-biografia.js:7-8`, `:124`, `:134`). `retratoValido` em `js/calc.js:3073`.
- Aliados e rivais: adicionar/editar (lista, máximo 100 cada; `js/state.js:55`).
- Diário: entradas (máximo 200; `js/state.js:54`); incluir na impressão (`prefs.incluirDiarioNaImpressao`).
- Histórico: `textarea#bio-historico` (`index.html:1139`).

### 10.12 Alterações de NEX (`js/ui-nex.js`, `#secao-alteracoes` `index.html:1285`)
- Lista de alterações (cartões `criarCartao` em `js/ui-nex.js:102`), ativas e alcançadas (`efeitos.alcancadas`).
- NEX manual 0 a 99% (`js/calc.js`, seção "Regra opcional NEX e Experiência" `:1545`).

### 10.13 Recursos e rolagens (`#secao-recursos` `index.html:1373`; `#pagina-rolagens` `index.html:1407`)
- Recursos (secao).
- Poderes para o próximo teste (`index.html:1444`).
- Histórico de rolagens (`index.html:1470`).

### 10.14 Ajuda, Sobre e Aparência
- Ajuda de teclado: `?` (§9).
- Aparência: tema (auto/escuro/claro/contraste), tamanho do texto (p/m/g/gg), animações (auto/sim/não), som das rolagens (sim/não), diário na impressão. Persistência em `op_prefs` (§7.2).
- Sobre: versão, uso de armazenamento (`js/ui-aparencia.js:155-157`), backup.

### 10.15 Conta e conteúdo protegido (`js/conta.js`, requer Worker)
- Entrar com Discord (`/api/auth/discord`), sair (`/api/sair`), resgatar código (`/api/resgatar`, `js/conta.js:116`).
- Fichas na conta: "Salvar minhas fichas na conta" (`op_nuvem.ativo`), sincronia (`js/nuvem.js`).
- Administração: `admin.html` (apenas com `ADMIN_DISCORD_ID`, `wrangler.jsonc:24`; a checagem é no servidor).

### 10.16 Dados (Central, Arquivo, Sobre)
- Backup de todas (`op-backup`, §7.5). Importar `.json` (`op-ficha` ou `op-backup`). Exportar uma ficha (`.json` ou `.md`). Salvar uma cópia (de ficha compartilhada, `#faixa-compartilhada-copia`). Armazenamento local (`#central-status`, `#sobre-uso`).

### 10.17 Não estava no Apêndice B (encontrado no código)
- Histórico de versões/migração (automático, sem UI).
- Verificações (`#verificacoes-contagem`, painel `js/ui-verificacoes.js`, `index.html:1195`): avisos que não bloqueiam nada (`js/calc.js:3078`).
- Regras opcionais: "Sem Sanidade" e "NEX e nível" (`index.html:1989, 2012`).
- Ficha compartilhada somente leitura (`faixa-compartilhada`).
- Faixa de salvamento e recuperação de falha (`faixa-falha-salvamento`).
- Impressão: abre o que está recolhido e mostra todo o texto, e desfaz depois (`js/ui.js:3769`).

---

## Anexo A. Divergências observadas (fatos, sem julgamento)

| # | Afirmação | Código | Evidência |
|---|---|---|---|
| A1 | README: "versão do modelo 12" | `VERSAO_MODELO = 14` | `README.md:95`; `js/state.js:39` |
| A2 | README: "o CSS da tela não tem cor fixa fora de variáveis" | 11 linhas com `#hex` fora das paletas, incl. 1 `--cor-*` (`--cor-painel`) | `README.md:156`; `css/style.css:102-107, 478-537, 5679, 14055` |
| A3 | Ajuda de teclado: "no computador, as sete abas: 1 Combate … 7 Rolagens" | Numeração pelo índice: 1 Resumo, 2 Perícias, 3 Combate … 9 Rolagens | `index.html:2058`; `js/ui-paginas.js:21-31, 351-357` |
| A4 | `data-pagina="agente"` identifica a página Agente | 2 elementos com o mesmo valor | `index.html:326, 1191`; `js/ui-paginas.js:171, 251` |
| A5 | Testes de fórmulas "no console" | Scripts de teste são carregados em produção | `index.html:2174-2179` (não é divergência de texto; registro) |
| A6 | Paleta escuro em `:root` com `prefers-color-scheme` | Só há `@media (prefers-color-scheme: light)`; não há bloco dark | `css/style.css:225`, `:119` |

---

## Anexo B. Estado do repositório no momento da leitura

`git status --short`: `M .assetsignore` (modificado antes desta tarefa, não alterado por ela) e arquivos não rastreados em `docs/redesign/` (`.gitignore`, `DECISOES.md`, `DIVIDAS.md`, `STATUS.md`, `referencias-ui.md`) que não foram lidos. Este arquivo é o único criado nesta fase.

## Anexo C. Não verificado nesta fase

- Execução de `OP.runTests()` e das auditorias (exige navegador; não rodado).
- Leitura integral de `js/calc.js` (4 308 linhas), `js/state.js`, `js/ui.js` (4 052 linhas) e `js/ui-livro.js`: as contagens e listas acima vêm de grep e dos cabeçalhos.
- Conteúdo de `DESIGN.md` e `PRODUCT.md` (só títulos) e de `.impeccable/design.json` (só chaves).
- Testes do Worker (`worker/tests/*.mjs`) e `worker/schema.sql`.
- Conteúdo de `data/*.js` além de cabeçalhos e chaves citadas.
