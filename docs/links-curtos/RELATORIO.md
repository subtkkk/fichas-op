# Links curtos e card de prévia: relatório

Implementação do `PLANO.md` desta pasta, na branch `claude/links-curtos`. Nada foi publicado: sem push, sem deploy e sem SQL no D1 remoto.

## O que mudou

- **`worker/schema.sql`:** tabela `links_curtos (codigo PK, tipo, token UNIQUE, criado_em)`, sem comentários e com `IF NOT EXISTS`.
- **`worker/index.js`:**
  - `codigoCurto` cria o código de 10 caracteres em base62 na primeira leitura e o reaproveita depois. Ele vem em `link.codigo` (GET e PUT `/api/fichas/<id>/link`) e em `convite_codigo` (campanha, só para o mestre, e `POST …/convite`). Sem a tabela, o valor é `null`.
  - Seção nova "Links curtos e card de prévia":
    - `/f/<código>` e `/c/<código>` devolvem o HTML do card e levam ao endereço longo com `location.replace`;
    - `/imagem` devolve o retrato ou o banner;
    - `paginaInicial` põe o endereço completo da imagem em `/`;
    - cabeçalhos e CSP com nonce, como na §2.12.
- **`wrangler.jsonc`:** `run_worker_first` passa a incluir `/f/*`, `/c/*` e `/`.
- **`index.html`:**
  - meta `description` e as tags Open Graph e Twitter da página inicial;
  - texto de ajuda da descrição da campanha.
- **Site:**
  - `js/nuvem.js` (`urlDoLink`), `js/campanhas.js` (`urlDoConvite` e `novoConvite`) e `js/ui-campanhas.js` usam o link curto quando há código e o longo quando não há;
  - `js/tests-campanhas.js` tem 2 testes novos.
- **Imagem:** `img/card.png`, gerada por `docs/links-curtos/tools/gerar-card.mjs`.
- **Testes e ferramentas:**
  - `worker/tests/worker.test.mjs`: 12 testes novos;
  - `worker/tests/servidor-local.mjs`: `env.ASSETS`, e `/`, `/f/*` e `/c/*` passam pelo Worker;
  - `docs/campanhas/tools/roteiro.mjs`: links curtos, links longos, conferência do card e simulação das bolhas.
- **Documentação:** `worker/LEIA-ME.md` (seção nova, mais a correção do banner para 1200×400), `README.md` e `DESIGN.md`.

## Aceite (§5)

| # | Item | Resultado |
|---|---|---|
| 1 | `node --test worker/tests/worker.test.mjs` | **46/46** |
| 2 | `OP.runTests()` | **680/680** no servidor local e no estático (`python3 -m http.server`), em 1440×900 e 390×844 |
| 3 | Roteiro sem FALHA | **87/87 em 390×844** e **87/87 em 1440×900**. Inclui: link longo de ficha abre; link longo de convite abre; `op_voltar === '#/convite/<token>'`; link curto velho mostra "Este convite não existe mais" |
| 4 | `img/card.png` | 1200×630 no IHDR, **47.886 bytes** (o script confere e falha se passar de 300.000) |
| 5 | Link curto na tela | Compartilhar: `http://localhost:8791/f/7RdcgQCeVA`; convite: `http://localhost:8787/c/xha8jUStfS`. No domínio próprio dá 36 caracteres. Sem código (simulado com `convite_codigo: null`), a tela mostra o link longo sem erro (`evidencias/sem-tabela-*`). O teste 9 cobre a falta da tabela no Worker |
| 6 | HTML de `/f/<código>` | `og:title`, `og:description`, `og:image` absoluto, `og:url`, `og:site_name`, `og:type`, `twitter:card` e `theme-color` presentes. Nenhum token fora do `<script>` (0 ocorrências) e nenhum `discord_id` (0) |
| 7 | Depois de publicar | **Pendente** (depende de deploy) |

### Conferências com curl (§4.4), no servidor local

- `curl -s http://localhost:8787/ | grep 'og:image"'` devolve `content="http://localhost:8787/img/card.png"`.
- `curl -sI` na imagem:
  - `/f/<código>/imagem?v=1` dá `200` com `content-type: image/png`, `cache-control: private, max-age=300`, `content-security-policy: default-src 'none'; sandbox`, `nosniff` e `x-robots-tag: noindex`;
  - `/c/<código>/imagem` dá `image/jpeg`.
- `curl -sI` em `/f/<código>` dá `200` com:
  - `text/html; charset=utf-8`;
  - `cache-control: no-store`;
  - `referrer-policy: no-referrer`;
  - `x-robots-tag: noindex`;
  - a CSP com `'nonce-N'`.
- Erros:
  - `POST /f/<código>` dá `405` com `allow: GET, HEAD`;
  - `/c/aaaaaaaaaa` dá `404`;
  - `/f/zzzzzzzzzz` leva a `/#/compartilhada/` seguido de 48 zeros.

### Meta tags de exemplo (tokens e códigos trocados)

Ficha com retrato:
```html
<title>Bia Ferraz · Dossiê</title>
<meta property="og:title" content="Bia Ferraz">
<meta property="og:description" content="Jogador Bia · Ocultista · origem Acadêmico · NEX 35%">
<meta property="og:url" content="http://localhost:8787/f/<codigo>">
<meta property="og:image" content="http://localhost:8787/f/<codigo>/imagem?v=1">
<meta property="og:image:alt" content="Retrato de Bia Ferraz">
<meta name="twitter:card" content="summary">
```
Ficha sem retrato (Sobrevivente):
```html
<title>Leo Prado · Dossiê</title>
<meta property="og:description" content="Jogador Leo · Sobrevivente · origem Policial · Estágio 2">
<meta property="og:image" content="http://localhost:8787/img/card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```
Campanha com descrição e banner:
```html
<title>A Ordem do Farol · Campanha · Dossiê</title>
<meta property="og:description" content="Uma célula do Ordo Veritas na costa. Primeira sessão: sexta.">
<meta property="og:image" content="http://localhost:8787/c/<codigo>/imagem?v=1796140962">
<meta property="og:image:alt" content="Banner da campanha A Ordem do Farol">
<meta name="twitter:card" content="summary_large_image">
```
Campanha sem descrição:
```html
<title>Mesa de Quinta · Campanha · Dossiê</title>
<meta property="og:description" content="Convite de Rafael Moura para uma campanha de Ordem Paranormal no Dossiê. Entre com o Discord para participar e adicionar a sua ficha.">
<meta property="og:image" content="http://localhost:8787/img/card.png">
```
Todas as páginas trazem também `og:type`, `og:site_name`, `og:locale`, `og:url`, `theme-color #c9a45c`, `robots noindex` e um único `<script nonce>` com `location.replace("/#/…/<token>")`.

### Nomes maliciosos (conferidos no HTML gerado)

A ficha usou o nome `"><script>alert(1)</script>`, o jogador `Ana "A" & Cia 😀` e a origem "outra" com `abc‮gnp.exe⁦x`. Saída:
```html
<title>&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt; · Dossiê</title>
<meta property="og:description" content="Jogador Ana &quot;A&quot; &amp; Cia 😀 · Especialista · origem abc gnp.exe x · NEX 10%">
```
A campanha usou o nome `<b>"Farol"</b> & cia 🕯️` e a descrição `"><script>alert(1)</script> ‮olá & 'aspas'`. Saída:
```html
<meta property="og:title" content="&lt;b&gt;&quot;Farol&quot;&lt;/b&gt; &amp; cia 🕯️">
<meta property="og:description" content="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt; olá &amp; &#39;aspas&#39;">
```
Nos dois casos: um só `<script`, os controles bidirecionais viram espaço, o emoji fica inteiro, nenhum token fora do script e nenhum `discord_id`.

## Desvios do plano

1. **"Ex-policial" não existe em `data/origens.js`.** A origem é "Policial" (`policial`), então o teste e o exemplo usam "Jogador Leo · Sobrevivente · origem Policial · Estágio 2".
2. **46 testes:** o plano lista 11 testes novos e uma mudança num teste antigo (item 12, `/f` sem barra vai para os arquivos). Para fechar 46, separei o item 10 (página inicial) em dois testes: o caso com o `index.html` real e os casos que passam iguais.
3. **Campanha sem nome:** o título cai em `'Campanha'`. É só defesa, porque o nome é obrigatório.
4. **Simulações do card:** ficaram como `16-card-convite` e `17-card-ficha`, não 15 e 16, porque `15-sem-worker` já existe no roteiro. O roteiro também ganhou a captura `12a-compartilhar-link-curto` (janela Compartilhar com o link curto) e a conferência de token fora do script no card da ficha.
5. **Comentário do `index.html`:** ele contém o texto `content="img/card.png"` e também é reescrito pelo Worker. É inofensivo, porque fica dentro do comentário.
6. **Correção de passagem (§8):** o `LEIA-ME` dizia 1200×600 para o banner; agora diz 1200×400. O JSDoc duplicado de `js/campanhas.js` não foi mexido.

## Pendências e observações

- **Aceite 7 e risco do padrão `"/"`:** só dá para conferir depois de publicar. É preciso rodar o `schema.sql` no D1, fazer `curl -s https://<site>/ | grep og:image` e colar um `/c/` no Discord.
- **Campo do link no celular (390 px):** o campo mostra o começo do endereço, e o código fica cortado (`evidencias/convite-link-curto-celular-390x844.png` e `12a-…-celular`). O comportamento é o mesmo de antes com o link longo: o campo rola e o Copiar copia tudo. Não mexi no CSS porque estava fora do plano. Se o código precisar aparecer, uma opção é reduzir a fonte do campo em telas estreitas, usando tokens.
- **"Dossiê" na imagem:** o circunflexo do Cormorant fica deslocado para a direita. É o desenho da fonte e aparece igual na marca da barra do site. Mantive assim.

## Evidências (`evidencias/`)

- Compartilhar com o link curto: `12a-compartilhar-link-curto-celular-390x844.jpg` e `12a-compartilhar-link-curto-desktop-1440x900.jpg`.
- Painel Convite com o link curto: `convite-link-curto-celular-390x844.png`, `convite-link-curto-desktop-1440x900.png` e as capturas `03-campanha-mestre-vazia-*`.
- Sem código (como sem a tabela), o link longo aparece: `sem-tabela-convite-longo-*.png`.
- Convite aberto pelo link curto, sem login: `13-convite-sem-login-*`. Link curto velho: `14-convite-antigo-*`.
- Simulações de bolha no estilo do WhatsApp (não são capturas do app): `16-card-convite-celular-390x844.jpg` e `17-card-ficha-celular-390x844.jpg`.
- Imagem padrão: `../../img/card.png`.
