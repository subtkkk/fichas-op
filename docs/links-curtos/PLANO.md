# Links curtos e card de prévia: plano de implementação

Fiz só leitura. Li o `CLAUDE.md` e segui as regras dele. Os 34 testes atuais do Worker passam (`node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs`).

## 0. Resumo

- **Links novos:** `/f/<código>` para a ficha e `/c/<código>` para o convite. O código tem 10 caracteres em base62 e fica numa tabela nova, `links_curtos`, ligada ao token longo. O código só é criado quando o dono abre o Compartilhar ou quando o mestre abre a campanha, e vale também para links que já existem. Se o token muda, o código para de valer junto.
- **Como o Worker responde:** em `/f/*` e `/c/*` ele roda antes dos arquivos e devolve um HTML pequeno com as meta tags. No navegador, esse HTML leva a pessoa por JavaScript (`location.replace`) ao endereço longo de sempre (`/#/compartilhada/<token>` ou `/#/convite/<token>`). O app não muda de rota.
- **Imagem do card:** o banner da campanha ou o retrato da ficha, quando existem e são JPEG/PNG leves. Senão, um card padrão estático (`img/card.png`, 1200×630) gerado uma vez com Playwright a partir das fontes e cores do site.
- **Página inicial:** ganha meta tags estáticas no `index.html` e o card padrão. O Worker também roda em `/` só para trocar o endereço relativo da imagem pelo completo. Se algo falhar, devolve o arquivo original.
- **Links antigos:** continuam iguais. Sem a tabela nova no D1, o app mostra o link longo, sem erro.

## 1. O que o código tem hoje (confirmado)

**Ficha**
- `js/nuvem.js:439-441`: `urlDoLink(token)` monta `location.origin + location.pathname + '#/compartilhada/' + token`.
- `lerLink` (452-456) e `definirLink` (459-464) devolvem `{ token, modo, url }`.
- `js/ui-nuvem.js` só usa `link.url` (`mostrarLink`, linha 91).

**Servidor da ficha (`worker/index.js`)**
- `definirLinkDaFicha` (502-520) cria `aleatorioHex(24)` na linha 514. Com `novo: true` troca o token. `lerLinkDaFicha` está em 496-499.
- `apagarLinkDaFicha` (522) e `apagarFichaNuvem` (480) apagam a linha de `links_ficha`.
- `TOKEN_LINK_VALIDO = /^[0-9a-f]{48}$/` (linha 29).

**Convite**
- `js/campanhas.js:64-67`: `urlDoConvite(token)` monta `'#/convite/' + token`. `novoConvite` está em 137-141.
- `js/ui-campanhas.js` usa a URL em `desenharPainelConvite` (374) e em `gerarLinkNovo` (408).
- No Worker: `criarCampanha` (733), `novoConvite` (780-787, token na linha 784) e `respostaDaCampanha` (683-692, só o mestre recebe `convite`).
- `verConvite` (808-816) devolve só nome, banner, mestre, conectado e papel. **Não devolve a descrição.** O teste em `worker.test.mjs:552-554` confere isso de propósito.

**Roteador**
- `tratar` (937): a linha 942 manda tudo o que não é `/api/` para `env.ASSETS.fetch`.
- O `catch` global (1036-1037) converte "no such table" em 503.

**Configuração e banco**
- `wrangler.jsonc`: `"run_worker_first": ["/api/*"]`. O `.assetsignore` tira `docs`, `worker` e `*.md` da publicação. `img/` não existe e seria publicado.
- `schema.sql` usa só `CREATE … IF NOT EXISTS` e não tem comentários, porque o Console do D1 junta as linhas.
- O teste carrega o schema inteiro (`d1-sqlite.mjs`). O `node:sqlite` é SQLite 3.54 e tem `json_extract` (testei). O D1 também tem.

**Dados da ficha**
- Ficam em `fichas_nuvem.dados` (JSON). As colunas `nome`, `classe` (id) e `nex` (0 a 99) vêm de `resumoDaFicha` (415).
- `identificacao` tem `jogador`, `origem` (id, `'outra'` ou vazio), `origemTexto`, `classe` (id), `nex`, `estagio` e `nivel` (`js/state.js:531-544`).
- A regra de Nível vale quando `ficha.config.nexENivel === true` (`js/calc.js:147`).
- Retrato: `ficha.biografia.retrato`, data URL PNG/JPEG/WEBP de até 400.000 caracteres. O site gera JPEG de no máximo 320 px (`js/ui-biografia.js`, `calc.js:3148`).
- O resumo do cartão no site faz "Classe · NEX n%", "Sobrevivente · Estágio n" ou "Classe · Nível n · NEX n%" (`js/ui-fichas.js:129-135`).
- **Nomes de classe e origem:** estão no repositório. São 4 classes em `data/classes.js`; `sobrevivente` tem `unidadeProgressao: "estagio"` e `estagioMax: 5`. São 59 origens em `data/origens.js`, só nome e números, sem texto do livro.
- Os dois arquivos são JSON válido depois de `OP.data.classes =` / `OP.data.origens =` (conferi com `JSON.parse`). Eles não dependem do conteúdo protegido.

**Banner**
- JPEG em data URL, de até 200.000 caracteres (`BANNER_VALIDO`), hoje 1200×400 (3:1).
- Banners mais antigos podem ser 1200×600; o `LEIA-ME` ainda diz 1200×600.

**Rotas e volta do login**
- `js/ui-app.js:56-84` (`lerRota`). `js/conta.js:188-193` e `js/campanhas.js:25-30` (`ROTAS_DE_VOLTA`).
- O login volta a `/?conta=ok` e depois ao hash guardado em `op_voltar`.

**Páginas e hospedagem**
- `index.html` (cabeçalho nas linhas 1-27) tem só `title`, `theme-color`, `color-scheme` e o favicon SVG em data URL (linha 23). Os arquivos são relativos (`css/…`, `js/…`, `data/…`).
- O texto de ajuda da descrição (linha 2108) diz: "Aparece dentro da campanha, para o mestre e os jogadores."
- Hospedagem: o README publica em GitHub Pages, num subcaminho e sem Worker. `docs/redesign/PROMPT.md` cita o Worker (workers.dev) e o domínio `dossieop.com.br`.

**Testes**
- O servidor local (`worker/tests/servidor-local.mjs`) só passa `/api/*` ao Worker e não tem `env.ASSETS`.
- O roteiro (`docs/campanhas/tools/roteiro.mjs`) confere o formato longo nas linhas 214, 506 e 512 e usa `goto(link)` nas linhas 234, 456 e 499/514.
- Site: `OP.runTests()` dá 678 hoje (README:166). Os testes das campanhas estão em `js/tests-campanhas.js`.

## 2. Decisões de arquitetura

### 2.1 Por que `/f/` e `/c/`
Tudo o que vem depois do `#` não chega ao servidor, e os robôs de prévia não rodam JavaScript. Então a prévia por ficha ou campanha precisa de um caminho que o Worker veja. Uma letra por tipo deixa o link mais curto. As duas pastas ficam reservadas, com um aviso no comentário do `wrangler.jsonc`. Nenhum arquivo do site começa com `/f/` ou `/c/` (`/fonts/` e `/css/` não casam).

### 2.2 Código com 10 caracteres em base62
- Alfabeto `0-9A-Za-z` (62 símbolos). O sorteio é sem viés: só aceita byte < 248 e usa `% 62`, como o `gerarCodigo` que já existe. Isso dá cerca de 59,5 bits.
- Conta com 10.000 links ativos e um atacante com 1 milhão de tentativas por dia (10 vezes o limite do plano gratuito): a chance por tentativa é 1,2×10⁻¹⁴. Seriam uns 230 mil anos até o primeiro acerto.
- Com 8 caracteres (47,6 bits), a mesma conta dá algumas dezenas de anos, o que é fraco demais sem limite de tentativas.
- **Não precisa de limite de tentativas.** Cada 404 custa uma busca por chave primária no D1. Um ataque de volume é um problema de cota, e isso já vale para qualquer endereço do site.
- Tamanho do link:

| Link | Curto | Longo |
|---|---|---|
| Ficha | `https://dossieop.com.br/f/aB3dE5gH7k` (36 caracteres) | ~88 caracteres |
| Convite | 36 caracteres | ~81 caracteres |

- Ambiguidade (0/O, l/1) não importa: o link é colado, não digitado.

### 2.3 Tabela nova ligada ao token
`links_curtos (codigo PK, tipo 'f'|'c', token UNIQUE, criado_em)`.
- **Por que não uma coluna nova:** `ALTER TABLE ADD COLUMN` não tem `IF NOT EXISTS` no SQLite. Colar o `schema.sql` de novo, que é o procedimento do `LEIA-ME`, daria erro.
- **Por que ligar ao token, e não à ficha ou campanha:** a busca faz JOIN com `links_ficha.token` / `campanhas.convite`. Trocar o token (link novo, desligar, excluir a ficha ou a campanha) derruba o código sem mexer em nenhuma dessas funções.
- **Limpeza preguiçosa:** linhas órfãs ficam, mas nunca resolvem, porque o token novo é aleatório. Cresce uma linha por "Gerar link novo", o que é desprezível. O `LEIA-ME` ganha um SQL opcional de limpeza.

### 2.4 O código vem nas respostas que já existem
Não há rota nova de API. O código vai junto do que o dono ou o mestre já recebem:
- `GET` e `PUT /api/fichas/<id>/link` devolvem `link.codigo`.
- `GET`/`PATCH /api/campanhas/<id>` (só o mestre) e `POST /api/campanhas/<id>/convite` devolvem `convite_codigo`.

Detalhes:
- O código é criado na primeira vez e reaproveitado depois. Isso cobre os links que já existem.
- `codigoCurto` roda dentro de `try/catch`. Sem a tabela, ou com qualquer falha, devolve `null` e o site mostra o link longo.
- `criarCampanha` não precisa mudar: a tela vai para `#/campanha/<id>`, que chama `respostaDaCampanha` (`ui-campanhas.js:935-938`).
- Criar uma linha dentro de um GET é aceitável: só quem tem o token cria o código dele, e a operação é idempotente.

### 2.5 O que acontece ao abrir `/f/<código>` ou `/c/<código>`
O Worker devolve um HTML próprio com as meta tags e um `<script>location.replace("/#/compartilhada/<token>")</script>`. Comparei quatro caminhos:

| Opção | Robôs | Navegador | Mudanças no app | Decisão |
|---|---|---|---|---|
| HTTP 302 para `/#/…` | seguem o redirecionamento e leem o card de `/` | ok | nenhuma | descartada |
| `<meta http-equiv=refresh>` | alguns robôs (Facebook) seguem | ok | nenhuma | descartada |
| Servir o `index.html` reescrito em `/f/x` | ok | quebra: `css/style.css` vira `/f/css/…`, e `urlDoLink`/`urlDoConvite`/`conta.js:262` usam `location.pathname` | muitas (ou `<base>`, que muda as âncoras `#secao`) | descartada |
| Rota nova no hash (`/#/c/<código>`) mais uma API que traduz para o token | ok | ok | 3 listas de rotas e uma API nova sem login que devolveria o token de qualquer forma | descartada |
| **HTML próprio mais `location.replace` para a rota antiga** | leem o card (não rodam JS) | ok; o login volta pelo `op_voltar`, que já aceita a rota antiga | **nenhuma** | **escolhida** |

Consequências:
- Depois de abrir, a barra de endereço mostra o link longo. Ele continua funcionando se alguém copiar de lá.
- O token longo aparece só dentro do `<script>`, nunca nas meta tags nem em texto visível. Quem tem o código pode chegar ao token de qualquer forma, então o poder é o mesmo.

### 2.6 Código inexistente, de outro tipo ou fora do formato
- Status 404, card genérico do site e `location.replace` para `/#/compartilhada/` ou `/#/convite/` seguido de **48 zeros** (`TOKEN_INEXISTENTE`).
- Esse token passa no formato do app e recebe 404 da API. O app mostra a mensagem que já existe: "Este link não existe mais ou foi desativado." ou "Este convite não existe mais: a campanha foi excluída ou o mestre gerou um link novo." O app não muda.

### 2.7 Imagem do card
- **Card padrão:** `img/card.png`, 1200×630, PNG de cores chapadas (sem degradê nem grão), menor que 300 KB (alvo abaixo de 120 KB). É gerado por `docs/links-curtos/tools/gerar-card.mjs` com Playwright e comitado. Só o PNG vai para o site.
  - A composição é centrada: tudo cabe no quadrado central de 630 px, porque o WhatsApp recorta o centro na miniatura.
- **Campanha com banner:** `og:image = <origem>/c/<código>/imagem?v=<atualizado_em>`. O banner já é sempre JPEG e vale como está. O WhatsApp pode cortar as laterais de um banner 3:1. Twitter card `summary_large_image`.
- **Ficha com retrato JPEG ou PNG de até 300.000 caracteres** (≈225 KB): `og:image = <origem>/f/<código>/imagem?v=<rev>` e `twitter:card = summary` (miniatura, que combina com retrato).
  - WEBP vai para o card padrão: o suporte do WhatsApp a WEBP em `og:image` é duvidoso.
  - Retrato acima do limite também vai para o card padrão: o WhatsApp ignora imagens pesadas.
- **Rota de imagem:** `/f|c/<código>/imagem` lê o data URL, confere de novo o formato (`^data:image/(jpeg|png);base64,…$` e o tamanho), decodifica com `atob` e devolve os bytes com `content-type` de uma lista fixa e `nosniff`. Se algo falhar, 404.
- O `?v=` muda quando a ficha ou a campanha muda, para os caches de prévia não reaproveitarem uma imagem velha.
- **Exposição:** o retrato já vem com o link da ficha, e o banner já vem na prévia do convite. Nada novo é exposto.

### 2.8 Textos do card (strings exatas)

**Constantes**
- `SITE_NOME = 'Dossiê · Fichas de Ordem Paranormal'`
- `TEXTO_SITE = 'Fichas de Ordem Paranormal no navegador: a ficha faz as contas, rola os dados e acompanha o agente durante a sessão. Ferramenta de fã, não oficial.'`
- `ALT_CARD_PADRAO = 'Selo do Dossiê com o nome Fichas de Ordem Paranormal'`

**Campanha**
- `og:title` = nome, até 80 caracteres.
- `<title>` = `nome + ' · Campanha · Dossiê'`.
- `og:description` = `textoCurto(descricao, 200)`.
- Sem descrição, o texto padrão é `'Convite de ' + mestre + ' para uma campanha de Ordem Paranormal no Dossiê. Entre com o Discord para participar e adicionar a sua ficha.'`. Sem o nome do mestre (usuário apagado), começa com `'Convite para uma campanha…'`.
- Alt da imagem: `'Banner da campanha ' + nome`.

**Ficha**
- `og:title` = `textoCurto(nome, 80)`; se vazio, `'Ficha sem nome'`.
- `<title>` = `título + ' · Dossiê'`.
- `og:description` junta as partes com `' · '` e põe maiúscula só na primeira letra:
  1. `'jogador ' + jogador`: o campo Jogador da ficha (até 60) ou, se vazio, o nome do dono no Discord, que o link já mostra na faixa "Ficha de …".
  2. Nome da classe, se o id existir em `data/classes.js`.
  3. `'origem ' + nome`: o nome em `data/origens.js`, ou `origemTexto` (até 60) se for `'outra'`; omitido se não houver.
  4. Progressão:
     - classe por estágio: `'Estágio ' + n`, com n entre 1 e `estagioMax`;
     - com `config.nexENivel === true`: `'Nível ' + n` (1 a 20) e depois `'NEX ' + nex + '%'`;
     - nos outros casos: só `'NEX ' + nex + '%'`.
- Exemplos:
  - "Jogador Bia · Ocultista · origem Acadêmico · NEX 35%"
  - "Jogador Leo · Sobrevivente · origem Ex-policial · Estágio 2"
  - "Jogador Marina · NEX 5%" (sem classe nem origem)
- Alt da imagem: `'Retrato de ' + título`.

**`textoCurto(valor, limite)`**
1. `null` vira `''`.
2. Troca por espaço os caracteres de controle e os controles bidirecionais (`[\u0000-\u001F\u007F‎‏‪-‮⁦-⁩]`).
3. Junta espaços repetidos e apara as pontas.
4. Se passar do limite em pontos de código (`Array.from`, para não partir emoji em dois), corta em `limite − 1`, volta até o último espaço se ele estiver depois da metade, tira a pontuação do fim e põe `'…'`.

### 2.9 Nomes de classe e origem no Worker
`nomesDoSite(env, url)` lê `/data/classes.js` e `/data/origens.js` por `env.ASSETS.fetch`.
- Para extrair o JSON, procura o marcador `'OP.data.classes ='` ou `'OP.data.origens ='` e vai até o último `;`. **Não** usar o primeiro `=`: o arquivo começa com `window.OP = …`.
- Guarda o resultado num `WeakMap` com `env.ASSETS` como chave (um cache por isolate; nos testes, um por ambiente). Falhas não ficam no cache.
- Se não houver ASSETS ou a leitura falhar, devolve mapas vazios e o card sai sem classe e sem origem, sem quebrar.
- Assim não há cópia de nomes e o site e o card leem a mesma fonte. Um teste lê os arquivos reais, então uma mudança de formato aparece ali.

### 2.10 Ler a ficha sem passar 1,5 MB pelo Worker
O plano gratuito tem cerca de 10 ms de CPU por pedido. A consulta usa `json_extract` no D1:
- `$.identificacao` (objeto pequeno, depois `JSON.parse` no Worker);
- `$.config.nexENivel`;
- `substr(json_extract(…'$.biografia.retrato'),1,23)` e `length(…)` para decidir a imagem sem trazer o retrato.

O retrato inteiro só é lido na rota `/imagem`.

### 2.11 Página inicial
- **Meta tags estáticas no `index.html`:** a imagem fica como `content="img/card.png"`, relativa e sem barra no começo. Assim funciona também no GitHub Pages em subcaminho, para os apps que resolvem endereço relativo.
- **Worker em `/`:** troca exatamente `content="img/card.png"` por `content="<origem>/img/card.png"`. Faz isso só em GET com 200 e `content-type: text/html`. Copia os cabeçalhos, tira `content-length` e `content-encoding` e mantém o ETag, porque a reescrita depende só do arquivo e da origem. Qualquer outro caso, ou exceção, devolve o arquivo original.
- **Custo:** mais ou menos +1 invocação por carregamento da página. É pouco perto do `/api/eu` e da sincronia a cada 15 s.
- **Por que vale:** links antigos colados de novo também passam a mostrar o card do site, porque o robô só vê `/`.
- Não usei HTMLRewriter: troca de texto fixo funciona igual no Node e nos testes.

### 2.12 Segurança e cabeçalhos
- **Escape:** todo valor dentro do HTML passa por `escaparHtml` (`& < > " '`), inclusive as URLs. O `<script>` só leva `JSON.stringify(destino)`, e o destino é prefixo fixo mais token conferido por `/^[0-9a-f]{48}$/` (ou os 48 zeros). Nenhum texto de usuário entra no script.
- **Cabeçalhos do HTML:**
  - `content-type: text/html; charset=utf-8`
  - `cache-control: no-store` (o HTML leva o token)
  - `x-content-type-options: nosniff`
  - `x-robots-tag: noindex`
  - `referrer-policy: no-referrer`
  - `content-security-policy: default-src 'none'; script-src 'nonce-N'; style-src 'nonce-N'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, com nonce por resposta (`aleatorioHex(16)`)
  - Além disso, `<meta name="robots" content="noindex">`.
- **Cabeçalhos da imagem:** tipo da lista fixa, `cache-control: private, max-age=300`, `nosniff`, `x-robots-tag: noindex` e `content-security-policy: default-src 'none'; sandbox`.
- **Métodos:** só GET e HEAD (HEAD com os mesmos cabeçalhos e sem corpo). Os outros recebem 405 com `allow: GET, HEAD`.
- **O que o card expõe:** nada além do que o link já dá, com uma exceção pedida pelo usuário: **a descrição da campanha**, que hoje só os membros veem. O texto de ajuda do campo muda (passo 8). Nenhum `discord_id` aparece. O código vale só para o tipo dele: um código de ficha em `/c/` dá 404.
- **Limitação aceita:** o código curto fica no caminho, então pode aparecer em registros e análises do Cloudflare da conta do dono. O token longo, depois do `#`, nunca aparecia ali. O `Referer` é cortado (`no-referrer`) e a página leva logo ao endereço com `#`.

### 2.13 Ordem de deploy (segura em qualquer ordem)
1. Mesclar e publicar (Worker, site e `wrangler.jsonc` juntos). Sem a tabela, `codigoCurto` devolve `null` e o site mostra o link longo. `/f/*` e `/c/*` dão o card genérico com 404, mas não existe nenhum código ainda. `/` ganha o card. Os links antigos ficam iguais.
2. Rodar o `worker/schema.sql` inteiro no Console do D1 (`IF NOT EXISTS`). A partir daí o Compartilhar e a campanha mostram o link curto.

Rodar o SQL antes também funciona: o Worker antigo ignora a tabela.

**Volta atrás:** depois que links curtos forem enviados, desfazer a mudança faz eles darem 404. Os longos continuam.

## 3. Passo a passo

Leia o `index.html` por partes (`offset`/`limit`): cabeçalho nas linhas 1-30 e o texto de ajuda perto da 2108.

### Passo 1 — `worker/schema.sql`
Acrescentar no fim, sem comentários:
```sql
CREATE TABLE IF NOT EXISTS links_curtos (
  codigo    TEXT PRIMARY KEY,
  tipo      TEXT NOT NULL,
  token     TEXT NOT NULL UNIQUE,
  criado_em INTEGER NOT NULL
);
```

### Passo 2 — `worker/index.js`: códigos nas respostas
Criar uma seção nova "Links curtos e card de prévia" entre Campanhas e Roteador, com as constantes:
```js
const CODIGO_CURTO_VALIDO = /^[0-9A-Za-z]{10}$/;
const ALFABETO_CURTO = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const TAMANHO_CODIGO_CURTO = 10;
const TOKEN_INEXISTENTE = '0'.repeat(48); // leva o app à mensagem de link que não existe mais
```

`gerarCodigoCurto()`: igual ao `gerarCodigo`, mas aceita byte < 248 (4 × 62) e usa `ALFABETO_CURTO[b % 62]` até ter 10 caracteres.

`async function codigoCurto(env, tipo, token)`:
```js
try {
  const achado = await env.DB.prepare('SELECT codigo FROM links_curtos WHERE token = ? AND tipo = ?').bind(token, tipo).first();
  if (achado) return achado.codigo;
  for (let i = 0; i < 3; i++) { // INSERT OR IGNORE: dois pedidos ao mesmo tempo ficam com o mesmo código; colisão de código tenta outro
    await env.DB.prepare('INSERT OR IGNORE INTO links_curtos (codigo, tipo, token, criado_em) VALUES (?, ?, ?, ?)')
      .bind(gerarCodigoCurto(), tipo, token, agora(env)).run();
    const linha = await env.DB.prepare('SELECT codigo FROM links_curtos WHERE token = ? AND tipo = ?').bind(token, tipo).first();
    if (linha) return linha.codigo;
  }
} catch (e) { /* tabela links_curtos ainda não criada: o site usa o link longo */ }
return null;
```

Mudanças nas respostas:
- `lerLinkDaFicha`: `link: l ? { token, modo, criado_em, codigo: await codigoCurto(env, 'f', l.token) } : null`.
- `definirLinkDaFicha`: nos dois `return`, acrescentar `codigo: await codigoCurto(env, 'f', <token devolvido>)`.
- `respostaDaCampanha`: no bloco do mestre, `saida.convite_codigo = await codigoCurto(env, 'c', c.convite);`. O jogador **não** recebe.
- `novoConvite`: `return resposta({ convite: convite, convite_codigo: await codigoCurto(env, 'c', convite) });`.
- Exportar `gerarCodigoCurto` no `export { … }` do fim.

### Passo 3 — `worker/index.js`: página do card e imagem
Mais constantes:
```js
const CARD_PADRAO = '/img/card.png';
const LIMITE_TITULO_CARD = 80, LIMITE_DESCRICAO_CARD = 200, LIMITE_CAMPO_CARD = 60;
const LIMITE_IMAGEM_CARD = 300000; // caracteres do data URL (≈ 225 KB): o WhatsApp ignora imagens pesadas
const INICIO_IMAGEM_CARD = /^data:image\/(jpeg|png);base64,/;
const IMAGEM_CARD = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/;
const SITE_NOME = …; const TEXTO_SITE = …; const ALT_CARD_PADRAO = …; // §2.8
const FAVICON = '<cópia exata do href do index.html:23>';
const cacheNomes = new WeakMap();
```

Funções:
- `escaparHtml(texto)`: troca `& < > " '` por `&amp; &lt; &gt; &quot; &#39;`.
- `textoCurto(valor, limite)`: como em §2.8.
- `limitarInteiro(valor, min, max)`: `Math.trunc(Number(valor)) || min`, depois limita entre `min` e `max`. É o mesmo comportamento de `nivelDaFicha` e `estagioDaFicha`.
- `lerObjeto(texto)`: `JSON.parse` em `try`; devolve o objeto, ou `{}` se não for objeto.
- `lerDadosDoSite(env, url, caminho, variavel)` e `nomesDoSite(env, url)`: §2.9. Usar `Object.create(null)` nos mapas, para `__proto__` não virar classe.
  - Classes viram `{ nome, porEstagio: unidadeProgressao === 'estagio', estagioMax: Number(estagioMax) || 5 }`.
  - Origens viram `id → nome`.
- `CONSULTAS_CURTAS` com quatro SQL fixos:
```sql
-- f.card
SELECT l.token, f.nome, f.classe, f.nex, f.rev, u.nome AS dono_nome,
  json_extract(f.dados, '$.identificacao') AS ident,
  json_extract(f.dados, '$.config.nexENivel') AS nex_e_nivel,
  substr(json_extract(f.dados, '$.biografia.retrato'), 1, 23) AS imagem_inicio,
  length(json_extract(f.dados, '$.biografia.retrato')) AS imagem_tamanho
FROM links_curtos c JOIN links_ficha l ON l.token = c.token
JOIN fichas_nuvem f ON f.discord_id = l.discord_id AND f.id = l.ficha_id
LEFT JOIN usuarios u ON u.discord_id = l.discord_id
WHERE c.codigo = ? AND c.tipo = 'f'
-- f.imagem
SELECT json_extract(f.dados, '$.biografia.retrato') AS imagem FROM links_curtos c
JOIN links_ficha l ON l.token = c.token JOIN fichas_nuvem f ON f.discord_id = l.discord_id AND f.id = l.ficha_id
WHERE c.codigo = ? AND c.tipo = 'f'
-- c.card
SELECT k.convite AS token, k.nome, k.descricao, k.atualizado_em, u.nome AS mestre_nome,
  substr(k.banner, 1, 23) AS imagem_inicio, length(k.banner) AS imagem_tamanho
FROM links_curtos c JOIN campanhas k ON k.convite = c.token
LEFT JOIN usuarios u ON u.discord_id = k.mestre_id WHERE c.codigo = ? AND c.tipo = 'c'
-- c.imagem
SELECT k.banner AS imagem FROM links_curtos c JOIN campanhas k ON k.convite = c.token WHERE c.codigo = ? AND c.tipo = 'c'
```
- `imagemUtil(linha)`: `INICIO_IMAGEM_CARD.test(linha.imagem_inicio || '') && Number(linha.imagem_tamanho) <= LIMITE_IMAGEM_CARD`.
- `descricaoDaFicha(f, ident, nomes)`: §2.8. `nex_e_nivel === 1` liga o Nível.
- Os construtores devolvem `{ titulo, tituloPagina, descricao, url, imagem, imagemPadrao, imagemAlt, cartao, destino }`:
  - `cardDaFicha(env, url, codigo, f)`: `destino = '/#/compartilhada/' + f.token`; `url = origem + '/f/' + codigo`.
  - `cardDoConvite(url, codigo, k)`: `destino = '/#/convite/' + k.token`; `cartao` sempre `'summary_large_image'`.
  - `cardInexistente(url, tipo)`: `SITE_NOME` e `TEXTO_SITE`, `url = origem + '/'`, card padrão e `destino` com `TOKEN_INEXISTENTE`.
  - Com imagem própria: `imagem = origem + '/<f|c>/' + codigo + '/imagem?v=' + (f.rev | k.atualizado_em)`.
  - Sem imagem própria: `imagem = origem + CARD_PADRAO` e `imagemPadrao = true`.
- `paginaDoCard(c, nonce)`: linhas unidas com `'\n'`. Todo valor passa por `escaparHtml`. `og:image:width`/`height` (1200/630) só quando `imagemPadrao`.
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#c9a45c">
<title>{tituloPagina}</title>
<meta name="description" content="{descricao}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE_NOME}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descricao}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{imagem}">
[<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">]
<meta property="og:image:alt" content="{imagemAlt}">
<meta name="twitter:card" content="{cartao}">
<link rel="icon" type="image/svg+xml" href="{FAVICON}">
<style nonce="{nonce}">html{background:#0a0b0d;color:#ece6da;font:16px/1.5 system-ui,sans-serif}body{margin:0;min-height:100vh;display:grid;place-items:center}</style>
<script nonce="{nonce}">location.replace({JSON.stringify(destino)});</script>
</head>
<body><p>Abrindo o Dossiê…</p><noscript><p>Ative o JavaScript para abrir o Dossiê.</p></noscript></body>
</html>
```
  - O `theme-color` dourado colore a faixa do embed no Discord.
  - Cada meta fica sempre no formato `<meta property|name="X" content="Y">`: os testes leem esse formato.
- `respostaHtml(request, card, status)`: gera o nonce, aplica os cabeçalhos de §2.12 e usa corpo `null` no HEAD.
- `respostaImagem(request, dataUrl)`:
  - Confere `typeof` e o tamanho (≤ `LIMITE_IMAGEM_CARD`) e aplica `IMAGEM_CARD.exec`.
  - `atob` dentro de `try`, depois `Uint8Array.from(bin, (ch) => ch.charCodeAt(0))`.
  - Deu certo: 200 com `content-type: 'image/' + m[1]` e os cabeçalhos de §2.12.
  - Falhou: 404 `text/plain` com `no-store` e `x-robots-tag`.
- `linkCurto(request, env, tipo, codigo, querImagem)`:
  1. Método diferente de GET/HEAD: 405 `text/plain` com `allow: GET, HEAD`.
  2. Se houver `env.DB` e o código casar com `CODIGO_CURTO_VALIDO`, roda a consulta do tipo (`card` ou `imagem`) em `try`.
  3. No `catch`, `console.error` só quando a mensagem não for `/no such table/i`, e a linha fica `null`.
  4. Imagem: `respostaImagem(request, linha && linha.imagem)`.
  5. Página: com linha e `TOKEN_LINK_VALIDO.test(linha.token)`, usa o card do tipo com status 200; senão, `cardInexistente` com 404.

Roteador (`tratar`), logo depois de calcular `caminho` e **antes** da linha 942:
```js
// Links curtos (card de prévia) e a página inicial: o Worker roda antes dos arquivos nesses caminhos (wrangler.jsonc)
const curto = caminho.match(/^\/([fc])\/([^/]+)(\/imagem)?$/);
if (curto) return linkCurto(request, env, curto[1], curto[2], Boolean(curto[3]));
if (caminho === '/') return paginaInicial(request, env);
```
Atualizar o cabeçalho do arquivo (linhas 4-5): o Worker atende `/api/*`, os links curtos `/f/` e `/c/` (card de prévia) e `/` (só o endereço completo da imagem do card). Exportar também `escaparHtml`, `textoCurto`, `SITE_NOME` e `TEXTO_SITE`.

### Passo 4 — `worker/index.js`: `paginaInicial(request, env)`
```js
const MARCA_CARD_RELATIVO = 'content="img/card.png"';
async function paginaInicial(request, env) {
  if (!env.ASSETS) return erro(404, 'Não encontrado.');
  const original = await env.ASSETS.fetch(request);
  if (request.method !== 'GET' || original.status !== 200 || !/^text\/html\b/i.test(original.headers.get('content-type') || '')) return original;
  try {
    const texto = await original.clone().text();
    const novo = texto.split(MARCA_CARD_RELATIVO).join('content="' + escaparHtml(new URL(CARD_PADRAO, request.url).href) + '"');
    if (novo === texto) return original;
    const cabecalhos = new Headers(original.headers);
    cabecalhos.delete('content-length');
    cabecalhos.delete('content-encoding');
    return new Response(novo, { status: 200, headers: cabecalhos });
  } catch (e) {
    return original;
  }
}
```

### Passo 5 — `wrangler.jsonc`
```jsonc
    // O Worker roda antes dos arquivos em /api/* (API), /f/* e /c/* (links curtos com card de prévia)
    // e em "/" (só para pôr o endereço completo da imagem do card). O resto são arquivos estáticos
    // (o que NÃO deve ser publicado está em .assetsignore). Não crie pastas f/ nem c/ no site.
    "run_worker_first": ["/api/*", "/f/*", "/c/*", "/"]
```

### Passo 6 — Imagem padrão e meta tags da página inicial
**`docs/links-curtos/tools/gerar-card.mjs`** (fica fora da publicação porque `docs` está no `.assetsignore`)
- Cabeçalho com o uso: `node docs/links-curtos/tools/gerar-card.mjs [--saida caminho]`. O padrão é `<raiz>/img/card.png`; o script cria `img/` se precisar.
- Carrega o Chromium como o `roteiro.mjs` (linhas 19-25: `createRequire` e a reserva por `docs/redesign/tools/capturar.mjs`).
- Lê `fonts/cormorant-garamond-latin.woff2` e `fonts/ibm-plex-mono-500-latin.woff2` e os transforma em data URL base64 para o `@font-face`.
- `chromium.launch()` → `newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })` → `setContent(html)` → `await page.evaluate(() => document.fonts.ready)`.
- Falha se `document.fonts.check('600 128px "Cormorant Garamond"')` ou `document.fonts.check('500 24px "IBM Plex Mono"')` der `false`.
- `screenshot({ path, type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } })`.
- Confere a largura e a altura no cabeçalho IHDR do PNG (bytes 16-23 = 1200 e 630) e o tamanho do arquivo abaixo de 300.000 bytes. Imprime o tamanho e sai com código 1 se algo falhar.
- HTML:
```html
<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:"Cormorant Garamond";src:url(data:font/woff2;base64,…) format("woff2");font-weight:300 700}
@font-face{font-family:"IBM Plex Mono";src:url(data:font/woff2;base64,…) format("woff2");font-weight:500}
html,body{margin:0;width:1200px;height:630px;background:#0a0b0d}
.card{position:relative;box-sizing:border-box;width:1200px;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ece6da}
.card::before{content:"";position:absolute;inset:24px;border:1px solid rgba(236,230,218,.12)}
.selo{width:168px;height:168px;fill:none;stroke:#c9a45c;stroke-width:.6}
.selo .anel{stroke-dasharray:1.6 2.4;opacity:.7}
.selo .nucleo{fill:#c9a45c;stroke:none}
.nome{margin-top:28px;font:600 128px/1 "Cormorant Garamond";letter-spacing:.02em}
.sub{margin-top:22px;font:500 24px/1 "IBM Plex Mono";letter-spacing:.22em;text-transform:uppercase;color:#bab3a6}
.traco{margin-top:30px;width:48px;height:2px;background:#c9a45c}
.rodape{position:absolute;bottom:52px;font:500 15px/1 "IBM Plex Mono";letter-spacing:.18em;text-transform:uppercase;color:#88827a}
</style></head><body><div class="card">
<svg class="selo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5"/><circle class="anel" cx="16" cy="16" r="10.5"/><path d="M16 5.5 26.5 16 16 26.5 5.5 16z"/><path d="M16 5.5v21M5.5 16h21"/><circle class="nucleo" cx="16" cy="16" r="2.4"/></svg>
<div class="nome">Dossiê</div><div class="sub">Fichas de Ordem Paranormal</div><div class="traco"></div>
<div class="rodape">Ferramenta de fã · não oficial</div>
</div></body></html>
```
  - O selo é o mesmo `marca__selo` do `index.html:85-91`.
  - As cores são as de `DESIGN.md`: `tinta-1`, `ouro-de-arquivo`, `papel`, `papel-2`, `papel-4` e `linha-2`.
  - O elemento mais largo (".sub") tem cerca de 512 px e cabe no quadrado central de 630 px.
- Rodar o script e comitar `img/card.png`.

**`index.html`**, depois de `<title>` (linha 8):
```html
  <meta name="description" content="Fichas de Ordem Paranormal no navegador: a ficha faz as contas, rola os dados e acompanha o agente durante a sessão. Ferramenta de fã, não oficial.">
  <!-- Card de prévia (WhatsApp, Discord, Telegram). No Worker, a imagem vira endereço completo
       (worker/index.js, paginaInicial): mantenha content="img/card.png" exatamente assim. -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Dossiê · Fichas de Ordem Paranormal">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="Dossiê · Fichas de Ordem Paranormal">
  <meta property="og:description" content="(o mesmo TEXTO_SITE)">
  <meta property="og:image" content="img/card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Selo do Dossiê com o nome Fichas de Ordem Paranormal">
  <meta name="twitter:card" content="summary_large_image">
```

### Passo 7 — `worker/tests/servidor-local.mjs`
- **Refatorar `servirArquivo`:** extrair `async function lerArquivoDoSite(caminhoUrl)`, que devolve `{ status, tipo, corpo }` com as mesmas regras (raiz, `.assetsignore`, `''` → `index.html`). `servirArquivo` passa a usá-la.
- **`env.ASSETS`:**
```js
env.ASSETS = { async fetch(entrada) {
  const url = new URL(typeof entrada === 'string' ? entrada : entrada.url);
  const a = await lerArquivoDoSite(url.pathname);
  return new Response(a.corpo, { status: a.status, headers: { 'content-type': a.tipo, 'cache-control': 'no-store' } });
} };
```
- **Roteamento:** `if (caminho.startsWith('/api/') || caminho === '/' || /^\/[fc]\//.test(caminho)) return await chamarWorker(req, res, url);`. Manter o desvio de `/api/auth/discord` antes. Isso imita o `run_worker_first`.
- **Cabeçalho do arquivo:** dizer que `/`, `/f/*` e `/c/*` também vão ao Worker.

### Passo 8 — Site
**`js/nuvem.js`**
- `const CODIGO_CURTO = /^[0-9A-Za-z]{10}$/;`
- `urlDoLink(token, codigo)` devolve `location.origin + '/f/' + codigo` se `typeof codigo === 'string' && CODIGO_CURTO.test(codigo)`; senão, o endereço longo atual.
- `lerLink` e `definirLink` passam `r.dados.link.codigo`.
- Atualizar o comentário das linhas 21-25: link curto `<site>/f/<código>` pelo Worker (card de prévia e ida ao endereço longo); sem código, o longo com o token depois do `#`.

**`js/campanhas.js`**
- Mesma constante.
- `urlDoConvite(token, codigo)` funciona do mesmo jeito, com `/c/`. Atualizar o comentário da linha 64.
- `novoConvite`: também `estado.atual.convite_codigo = d.convite_codigo || null`.

**`js/ui-campanhas.js`**
- Linha 374: `OP.campanhas.urlDoConvite(dados.convite, dados.convite_codigo)`.
- Linha 408: `OP.campanhas.urlDoConvite(d.convite, d.convite_codigo)`.

**`index.html`, linha 2108** (`#campanha-dlg-descricao-ajuda`): o texto passa a ser "Aparece dentro da campanha, para o mestre e os jogadores, e o começo dela vai no card do link de convite, para quem tiver o link. Até 2.000 caracteres."

**`js/tests-campanhas.js`**, depois do teste da linha 46: +2 testes, e o total passa de 678 para 680.
- `'Links curtos · urlDoConvite com código vira <origem>/c/<código>; sem código ou fora do formato, continua #/convite/<token>'`
  - Confere que `urlDoConvite(tokenFalso, 'aB3dE5gH7k')` termina em `'/c/aB3dE5gH7k'` e não tem `#`.
  - Com `null`, `'curto'` e `'aB3dE5gH7k"><'`, confere que termina em `'#/convite/' + tokenFalso`.
  - Esperado `'true/true/true/true/true'`.
  - Usar sempre "termina em" porque em `file://` o `location.origin` é `'null'`.
- `'Links curtos · urlDoLink …'`: o mesmo com `OP.nuvem.urlDoLink`, `/f/` e `#/compartilhada/`.

### Passo 9 — `docs/campanhas/tools/roteiro.mjs`
**Função nova:**
```js
/** Abre um link curto (/f/… ou /c/…): a página do Worker leva ao endereço longo pelo JavaScript. */
async function abrirLinkCurto(pagina, link) {
  await pagina.goto(link, { waitUntil: 'commit' }); // 'commit' evita o erro "navigation interrupted" do redirecionamento por JS
  await pagina.waitForURL((u) => u.pathname === '/', { waitUntil: 'load', timeout: 15000 });
}
```
Mais uma função `metas(html)` igual à dos testes (§4.1).

**Mudanças nas conferências existentes**
- **Linha 214:** passa a ser `/\/c\/[0-9A-Za-z]{10}$/.test(link)`, com o texto "… com o link curto (/c/<código>)". Depois, `const tokenConvite = await rafa.evaluate(() => OP.campanhas.estado.atual.convite)` e conferir `/^[0-9a-f]{48}$/`.
- **Linha 234:** `await abrirLinkCurto(marina, link)`. O `waitForFunction` seguinte fica como está.
- **Linhas 452-456:**
  - `definirLink` devolve `{ url, token }`. Conferir `/\/f\/[0-9A-Za-z]{10}$/`.
  - `abrirLinkCurto(visitante, linkFicha.url)`.
  - Depois do "Sair": `visitante.goto(BASE + '#/compartilhada/' + linkFicha.token)` e `data-externa === 'sim'`. Conferência: "o link longo antigo continua abrindo a ficha".
  - Card da ficha: `const html = await (await visitante.request.get(linkFicha.url)).text()`. Conferir:
    - `og:title` igual ao nome da ficha de Marina (`OP.state.ficha.identificacao.nome` na página dela, aparado);
    - `og:description` contém "Ocultista" e casa com `/NEX \d+%/`;
    - `og:image` começa com `BASE + 'f/'` e contém `/imagem?v=` (a fixture tem retrato PNG);
    - o pedido da imagem dá 200 com `image/png`;
    - `twitter:card` é `summary`.
- **Passo 7 (linhas 496-516):**
  - Primeiro `sem.goto(BASE + '#/convite/' + tokenConvite)`. A prévia abre com o título `NOME_CAMPANHA`. Conferência: "o link longo do convite continua abrindo a prévia".
  - Depois `abrirLinkCurto(sem, link)`, `const hashConvite = await sem.evaluate(() => location.hash)` e conferir `hashConvite === '#/convite/' + tokenConvite`.
  - Na linha 506, `voltar === hashConvite`.
  - Card do convite em `sem.request.get(link)`:
    - `og:title === NOME_CAMPANHA`;
    - `og:description === 'Uma célula do Ordo Veritas na costa. Primeira sessão: sexta.'` (a quebra de linha vira espaço);
    - `og:image` contém `/c/` e `/imagem?v=` e o pedido dá `image/jpeg`;
    - `twitter:card` é `summary_large_image`;
    - o HTML sem o `<script>` não contém `tokenConvite`.
  - **Linha 512:** `/\/c\/[0-9A-Za-z]{10}$/.test(linkNovo)`.
  - **Linha 514:** `abrirLinkCurto(sem, link)`. O link curto velho cai em "Este convite não existe mais".
- **Opcional (evidência):** `simularCard(metas, nome)` faz `setContent` de uma bolha imitando o WhatsApp (imagem, título, descrição, domínio), com os textos por uma função de escape local. Capturas `15-card-convite` e `16-card-ficha`, com a legenda "simulação".

### Passo 10 — Documentação
**`worker/LEIA-ME.md`**
- Linha 16 (Links) e linha 28 (Convite): mencionar o link curto.
- Seção nova "Links curtos e card de prévia" com:
  - rotas `/f/<código>`, `/c/<código>` e `/imagem`;
  - tabela `links_curtos`;
  - o que o card mostra, incluindo a descrição da campanha;
  - código de 10 caracteres e por que não há limite de tentativas;
  - o código no caminho aparece nos registros do Cloudflare;
  - `noindex`;
  - como ativar (rodar o `schema.sql` de novo; antes disso, o site segue com os links longos);
  - a mudança do `run_worker_first`;
  - que voltar atrás quebra os links curtos já enviados;
  - como regenerar a imagem;
  - SQL opcional de limpeza: `DELETE FROM links_curtos WHERE token NOT IN (SELECT token FROM links_ficha) AND token NOT IN (SELECT convite FROM campanhas);`;
  - conferência depois de publicar: `curl -s https://<site>/ | grep og:image` mostra o endereço completo, e colar um link curto no Discord ou WhatsApp. Os apps guardam a prévia de cada endereço por um tempo.
- Seção "Testar no navegador": `/`, `/f/*` e `/c/*` também passam pelo Worker local. Receita: `curl -s http://localhost:8787/f/<código> | grep -E 'og:|twitter:'` e `curl -sI …`.

**`README.md`**
- Linha 60: link curto e card com nome, jogador, classe, origem, NEX e retrato. Os links antigos `#/compartilhada/…` continuam valendo.
- Linha 65: convite curto com nome, descrição e banner no card.
- Estrutura: linha `img/card.png      Imagem do card de prévia dos links (1200×630; docs/links-curtos/tools/gerar-card.mjs)`.
- Linha 156: incluir "links curtos" na descrição de `tests-campanhas.js`.
- Linha 166: `680`.

**`DESIGN.md`**: depois de "### Campanhas" (linha 320), um "### Card de prévia dos links" de 2 ou 3 linhas com a composição do passo 6. Inclui a regra do quadrado central e "sem degradê nem grão".

**Documento do plano (opcional):** salvar este plano em `docs/links-curtos/PLANO.md` no primeiro commit, como nas mudanças anteriores. Os commits podem ser em partes: passos 1-5; 6-7; 8; 9-10.

## 4. Testes

### 4.1 `worker/tests/worker.test.mjs` (de 34 para 46 testes)
**Funções novas no topo**
- `assetsDoDisco()`: lê do repositório (`new URL('../../', import.meta.url)`) só `/` (→ `index.html`), `/data/*.js` e `/img/*.png`. Devolve o tipo certo e `etag: '"teste"'`, e 404 no resto.
- `metas(html)`: aplica `/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g` e desfaz o escape (`&quot; &#39; &lt; &gt;` e por último `&amp;`).
- `semScript(html)`: `html.replace(/<script[\s\S]*?<\/script>/, '')`.

**Testes novos**
1. **Código curto, formato:** `gerarCodigoCurto` casa com `/^[0-9A-Za-z]{10}$/`, e 1.000 sorteios dão 1.000 valores diferentes. `textoCurto` e `escaparHtml`:
   - controles e bidirecionais viram espaço;
   - corte com `…` e no máximo `limite` pontos de código;
   - `'😀'.repeat(300)` sem metade de emoji solta (`/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/`);
   - os 5 caracteres escapados.
2. **Link curto da ficha:**
   - GET do link dá `codigo` válido; um segundo GET dá o mesmo; trocar para `editar` mantém.
   - `COUNT(*)` em `links_curtos` é 1.
   - `novo: true` gera outro código. `GET /f/<velho>` dá 404 e `/f/<novo>` dá 200.
   - `DELETE …/link` derruba o novo. Religar e excluir a ficha também derruba.
3. **Convite curto:**
   - O mestre recebe `convite_codigo` (o mesmo nas duas leituras e depois de editar o nome).
   - O jogador não recebe (`undefined`, e o JSON não contém o código).
   - `novoConvite` gera um código diferente. O velho dá 404, com o script apontando para `/#/convite/` mais os 48 zeros.
   - Excluir a campanha derruba o código.
4. **Card da ficha** (`ASSETS: assetsDoDisco()`), com os casos de §2.8:
   - `'Jogador Bia · Ocultista · origem Acadêmico · NEX 35%'`;
   - `'Jogador Marina · NEX 5%'` (sem jogador, classe nem origem: usa o dono);
   - `'Jogador Leo · Sobrevivente · origem Ex-policial · Estágio 2'`;
   - `'Jogador Leo · Especialista · origem Agente de Saúde · Nível 7 · NEX 35%'`, que prova a leitura real dos acentos;
   - classe `'xyz'` e origem inexistente são omitidas; nome vazio vira `'Ficha sem nome'`;
   - sem ASSETS: `'Jogador Bia · NEX 35%'`.
   - Conferir também `og:title`, `<title>…· Dossiê</title>`, `og:url = ORIGEM + '/f/' + código`, `og:image = ORIGEM + '/img/card.png'` com 1200×630 e `summary_large_image`, e o script com `JSON.stringify('/#/compartilhada/' + token)`.
5. **Card do convite:**
   - Com descrição (`'Sessões às sextas.'`) e com `'linha 1\nlinha 2'` → `'linha 1 linha 2'`.
   - Descrição de 2.000 caracteres sai com no máximo 200 e termina em `…`.
   - Sem descrição, o texto padrão com "Rafael Moura".
   - Com banner: `og:image` em `/c/<c>/imagem?v=<atualizado_em>`, e a imagem vem como `image/jpeg` com os primeiros bytes `FF D8`.
   - Sem banner: card padrão. `<title>` `'… · Campanha · Dossiê'`.
6. **Imagem do retrato:**
   - PNG: `summary` e `/f/<c>/imagem?v=1`; a imagem vem como `image/png` com bytes `89 50 4E 47`. HEAD dá 200 sem corpo.
   - JPEG vem como `image/jpeg`.
   - WEBP e um JPEG de mais de 300.000 caracteres ficam com o card padrão.
   - `/imagem` sem retrato e `/imagem` com código inválido dão 404.
   - Depois de atualizar a ficha, `?v=2`.
7. **Escape:** nome, jogador e `origemTexto` = `'"><script>alert(1)</script><img src=x onerror=alert(2)> & \'aspas\''`. Campanha com nome `'<b>"Farol"</b> & cia'` e descrição maliciosa.
   - O HTML não contém `<script>alert`, `<img src=x` nem `<b>`, e tem exatamente um `<script`.
   - `metas()` devolve exatamente `textoCurto(valor, limite)`.
   - `semDiscordId` vale no HTML, e `semScript(html)` não contém o token.
8. **Inexistente, métodos e cabeçalhos:**
   - `/f/abc`, `/f/` + 11 caracteres, `/c/aaaaaaaaaa` e `/c/<código de ficha>` dão 404 com `og:title === SITE_NOME`, `og:description === TEXTO_SITE` e o destino com 48 zeros.
   - `POST /f/<c>` dá 405 com `allow: GET, HEAD`. `HEAD /f/<c>` dá 200 com corpo vazio e `content-type` HTML.
   - Na resposta 200: `cache-control: no-store`, `x-robots-tag: noindex`, `referrer-policy: no-referrer`, e a CSP traz `'nonce-N'` igual ao `nonce` do `<script>`.
   - `ambiente({ DB: undefined, ASSETS })`: `/f/aaaaaaaaaa` dá 404 com o card genérico (não 503).
9. **Sem a tabela nova** (`DROP TABLE links_curtos`):
   - `link.codigo === null`, `convite_codigo === null` (na leitura e no `novoConvite`);
   - `/f/<x>` dá 404 com o card genérico;
   - nenhuma resposta 5xx.
10. **Página inicial:**
    - Com `assetsDoDisco`: `GET /` dá 200 `text/html`, contém `content="https://fichas.exemplo.workers.dev/img/card.png"` e não contém `content="img/card.png"`. `metas()['og:description'] === TEXTO_SITE` e `og:title === SITE_NOME`, o que confere que o `index.html` e o Worker têm o mesmo texto. O ETag é mantido.
    - Com ASSETS falso: `text/plain` passa igual; HEAD passa igual; 304 passa igual; HTML sem a marca passa igual.
11. **Nomes do site com dados inválidos:** um ASSETS falso que devolve lixo em `/data/*.js` faz o card sair sem classe e sem origem, com 200.
12. **O teste antigo de arquivos estáticos (linha 241) continua igual:** `/index.html` passa direto. Acrescentar ao mesmo teste que `/f` (sem barra) vai para ASSETS.

Os testes que já existem não mudam. Eles conferem `token` e `modo` campo a campo, e o `deepEqual` da prévia do convite continua valendo porque `verConvite` não muda.

### 4.2 Site
`OP.runTests()` deve dar 680/680 no servidor local e com o site estático (`python3 -m http.server`).

### 4.3 Roteiro
`node --disable-warning=ExperimentalWarning worker/tests/servidor-local.mjs --porta 8791`, depois `node docs/campanhas/tools/roteiro.mjs --base http://localhost:8791/ --vp 390x844 --saida <pasta>`. Repetir com `--vp 1440x900`, reiniciando o servidor. Esperado: nenhuma FALHA.

### 4.4 Verificar o card de verdade sem deploy
No servidor local, depois de criar um link pelo site:
- `curl -s http://localhost:8787/f/<código> | grep -E 'og:|twitter:'` mostra as tags com endereços completos.
- `curl -sI` no endereço do `og:image` mostra o tipo da imagem.
- `curl -s http://localhost:8787/ | grep og:image` mostra `http://localhost:8787/img/card.png`.

As capturas simuladas do roteiro (opcionais) dão a visão.

## 5. Aceite mensurável
1. `node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs`: 46/46 (34 antigos e 12 novos).
2. `OP.runTests()`: 680/680.
3. Roteiro sem FALHA em 390×844 e 1440×900, inclusive:
   - link longo de ficha abre;
   - link longo de convite abre;
   - `op_voltar` igual a `#/convite/<token>`;
   - link curto velho mostra "Este convite não existe mais".
4. `img/card.png`: 1200×630 no IHDR, menos de 300.000 bytes (o script falha se não for).
5. O link do Compartilhar e o do convite têm 36 caracteres no domínio próprio (`/f/` ou `/c/` com 10 caracteres). Num banco sem a tabela, o link longo aparece sem erro na tela (teste 9 e conferência manual).
6. HTML de `/f/<código>`: `og:title`, `og:description`, `og:image` absoluto, `og:url`, `og:site_name`, `og:type`, `twitter:card` e `theme-color` presentes. Nenhum token fora do `<script>`. Nenhum `discord_id`.
7. Depois de publicar: `curl -s https://<site>/ | grep og:image` mostra o endereço completo; colar `/c/<código>` no Discord mostra nome, descrição e banner.

## 6. Riscos
- **Padrão `"/"` no `run_worker_first`:** a semântica de casamento exato precisa ser conferida depois de publicar (item 7 do aceite). Se não casar, o card de `/` fica com a imagem relativa: alguns apps não mostram a imagem, mas nada quebra.
- **Erro na carga do Worker** (não em tempo de execução) agora derruba também `/`. O `try` cobre só a reescrita, mas o Cloudflare recusa a publicação de um script que falha ao iniciar.
- **Apps que rodam JavaScript na prévia** (iMessage pode fazer isso): seguiriam o `location.replace` e mostrariam o card de `/`. WhatsApp, Discord, Telegram, Facebook, Slack e X não rodam.
- **Imagens:**
  - o WhatsApp corta o banner 3:1;
  - retratos muito pequenos (abaixo de 200 px) podem ser ignorados pelo Facebook ou WhatsApp, e o card fica sem imagem;
  - os apps guardam a prévia de cada endereço por um tempo.
- **Formato de `data/*.js`:** se mudar, os nomes de classe e origem somem do card (falha mansa). O teste 4 pega isso.
- **Corrida no Playwright:** o `goto` seguido de redirecionamento por JS é contornado com `waitUntil: 'commit'` e `waitForURL`.
- **Voltar atrás** depois de mandar links curtos faz esses links darem 404.
- **Links antigos colados de novo** só ganham o card padrão, nunca o da ficha, porque o servidor não vê o que vem depois do `#`. Para ganhar o card completo, é preciso mandar o link novo.

## 7. Decisões que o usuário pode querer revisar
1. **Código de 10 caracteres em base62**, sem limite de tentativas. Com 9 caracteres o link encurta mais 1 e ainda é forte; com 8 seria fraco sem limite.
2. **A barra de endereço mostra o link longo depois de abrir** (o Worker leva à rota antiga). Assim nada muda no app nem na volta do login.
3. **Imagem própria quando existe** (banner da campanha; retrato JPEG/PNG da ficha) e o card do site como reserva. Para usar sempre o card do site, basta `comImagem = false` nos dois construtores e tirar a rota `/imagem`.
4. **A descrição da campanha passa a aparecer no card para quem tem o convite.** Antes, só os membros viam. O texto de ajuda do campo foi atualizado.
5. **"Jogador" no card:** o campo Jogador da ficha; se vazio, o nome do dono no Discord, que o link já mostra.
6. **Worker também em `/`** para a imagem do card da página inicial (cerca de 1 invocação a mais por carregamento). A alternativa é escrever o domínio fixo no `index.html` (por exemplo, o domínio próprio citado em `docs/redesign/PROMPT.md`) e não rodar o Worker em `/`.
7. **Link curto morto:** status 404, card genérico do site e o app com a mensagem que já existe (por meio do token de 48 zeros).
8. **Textos:**
   - o padrão do site;
   - o padrão do convite (cita o mestre);
   - "Ficha sem nome";
   - o formato "Jogador X · Classe · origem Y · NEX n%", com "Estágio n" para Sobrevivente e "Nível n · NEX n%" com a regra opcional;
   - o rodapé "Ferramenta de fã · não oficial" na imagem;
   - a faixa dourada do embed no Discord (`theme-color` `#c9a45c` só nas páginas de link).
9. **Limpeza preguiçosa** das linhas órfãs de `links_curtos` (SQL opcional no `LEIA-ME`).
10. **O código curto fica no caminho do endereço**, então aparece em registros e análises do Cloudflare da conta. O token longo, depois do `#`, não aparecia.

## 8. Fora do escopo, notado
- `worker/LEIA-ME.md:31` diz que o banner é reduzido para 1200×600, mas o código faz 1200×400. Dá para corrigir de passagem, já que o arquivo vai ser editado.
- `js/campanhas.js:44` tem um JSDoc duplicado e antigo ("cabe em 1200×600") acima do JSDoc certo de `dimensoesBanner`.

### Critical Files for Implementation
- /home/user/fichas-op/worker/index.js
- /home/user/fichas-op/worker/tests/worker.test.mjs
- /home/user/fichas-op/worker/tests/servidor-local.mjs
- /home/user/fichas-op/js/nuvem.js (com /home/user/fichas-op/js/campanhas.js e /home/user/fichas-op/js/ui-campanhas.js)
- /home/user/fichas-op/wrangler.jsonc (com /home/user/fichas-op/worker/schema.sql e o cabeçalho de /home/user/fichas-op/index.html)

Também mudam:
- /home/user/fichas-op/js/tests-campanhas.js
- /home/user/fichas-op/docs/campanhas/tools/roteiro.mjs
- /home/user/fichas-op/docs/links-curtos/tools/gerar-card.mjs (novo)
- /home/user/fichas-op/img/card.png (novo)
- /home/user/fichas-op/worker/LEIA-ME.md
- /home/user/fichas-op/README.md
- /home/user/fichas-op/DESIGN.md
