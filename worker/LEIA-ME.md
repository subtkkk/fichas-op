# Conta, fichas na conta, links, campanhas e conteúdo protegido

O site continua estático e funciona sozinho (até abrindo o arquivo direto). Este Worker acrescenta, **opcionalmente**, uma conta com login do Discord e conteúdos que só aparecem para quem o administrador liberou por um código.

## Como funciona

- **Login:** "Entrar com o Discord" (OAuth, só lê o nome público). O token do Discord não é guardado; a sessão é um cookie `HttpOnly` e o banco guarda só o hash dele.
- **Código de acesso:** o administrador gera na página `admin.html`, para uma pessoa, valendo por algumas horas (padrão 24) e **uso único**. Ao resgatar, a conta passa a ler os conteúdos escolhidos por X dias (padrão 30). Renovar = gerar outro código (os dias que sobram são somados).
- **Conteúdo protegido:** fica na tabela `conteudo` do D1, **nunca no repositório nem nos arquivos do site**. O servidor só entrega a quem tem acesso válido; o navegador não guarda o texto (só em memória da página).
- **Segurança:** o código só existe em texto no momento em que é gerado (o banco guarda um HMAC dele); 8 tentativas de resgate por hora por conta; pedidos que mudam algo só valem se vierem do próprio endereço do site.
- **Limite honesto:** o servidor decide quem recebe o texto, mas quem recebeu consegue copiar o que está na tela. Isto reduz e controla o acesso; não é proteção contra cópia.

## Fichas na conta e links de compartilhamento

- **Fichas na conta:** com o login, o site guarda uma cópia de cada ficha no D1 (tabela `fichas_nuvem`) e sincroniza sozinho (`js/nuvem.js`). Limites: 50 fichas por conta e 1,5 MB por ficha (o retrato pesa bastante). Cada gravação leva a versão (`rev`) em que se baseou e o servidor **recusa com 409** se a ficha mudou desde então: ninguém sobrescreve o trabalho de outro aparelho ou de quem editou por link sem saber.
- **Links:** `links_ficha` guarda um token aleatório de 192 bits por ficha, com o modo `ver` ou `editar`. O endereço longo é `<site>/#/compartilhada/<token>`: o token fica depois do `#`, que o navegador não envia ao servidor nem a outros sites. O Compartilhar mostra o **link curto** `<site>/f/<código>` (com card de prévia; ver "Links curtos e card de prévia"), e o longo continua valendo.
  - `GET /api/link/<token>`: qualquer pessoa (sem login) lê a ficha. Devolve só o nome de exibição do dono, nunca o ID dele.
  - `PUT /api/link/<token>`: só com login e só se o link for `editar`; grava na ficha do dono (a mesma regra de versão).
  - O dono liga, troca o modo, gera um token novo (o antigo morre) ou desliga em `/api/fichas/<id>/link`; excluir a ficha na conta apaga o link.
- **O que o servidor não faz:** ele não conhece o formato da ficha (só guarda o JSON e confere o tamanho). Por isso o navegador passa tudo o que vem da conta ou de um link por `OP.state.sanitizar` antes de usar.
- **Ativar num banco que já existe:** as tabelas novas estão no fim de `schema.sql`. Abra o D1 → **Console**, cole o arquivo inteiro de novo e clique em *Execute* (todas as tabelas usam `IF NOT EXISTS`: o que já existe não é mexido). Enquanto isso não for feito, o site funciona igual e a Conta avisa que as fichas na conta não foram ativadas (`/api/eu` devolve `nuvem: false`).

## Campanhas

Quem cria uma campanha é o **mestre**; quem entra pelo link de convite é **jogador**. Precisa do login com o Discord e das tabelas novas (ver "Como ativar" abaixo).

- **Tabelas** (no fim de `schema.sql`, sem comentários): `campanhas` (nome, descrição, banner JPEG em texto, token de convite, chave `fichas_abertas`), `campanha_membros` (só jogadores; o mestre é `campanhas.mestre_id`) e `campanha_fichas` (referência `discord_id` + `ficha_id` à ficha de `fichas_nuvem`, **não uma cópia**: a campanha lê a versão mais recente na hora).
- **Convite:** `<site>/#/convite/<token>` (192 bits, depois do `#`); a tela da campanha mostra o **link curto** `<site>/c/<código>`, e o longo continua valendo. `GET /api/convites/<token>` não pede login e devolve só nome, banner e nome do mestre; `POST` (com login) entra como jogador. **Gerar link novo** troca o token e o anterior para de valer.
- **Quem vê o quê:** o mestre vê, abre e edita todas as fichas; o jogador vê as próprias e, com a chave "Jogadores veem as fichas uns dos outros" ligada (começa desligada), as dos outros. Quem não participa recebe 404 (a mesma mensagem para "não existe" e "não é seu"). Nenhuma resposta traz `discord_id`; só nomes de exibição.
- **O mestre edita a ficha do jogador:** `PUT /api/campanhas/<id>/fichas/<ref>` com `{ dados, baseRev }` grava na ficha da conta do dono (`atualizado_por` = o mestre), com o mesmo controle de versão de `PUT /api/fichas/<id>` (409 se a versão mudou). Só o mestre: jogador recebe 403 (ou 404, se nem vê a ficha); `baseRev` precisa ser 1 ou mais, para nunca criar ficha na conta de outra pessoa. `GET` da ficha devolve `editavel: true` para o mestre. Os jogadores continuam só lendo as fichas dos outros.
- **O mestre não adiciona fichas.** Tirar uma ficha: o dono ou o mestre; sair: o jogador; excluir a campanha: o mestre.
- **Limites:** 10 campanhas criadas por conta, 50 participações, 20 jogadores e 30 fichas por campanha; nome de 1 a 80 caracteres, descrição de até 2.000, banner JPEG de até 200.000 caracteres (o navegador reduz para 1200×400, 3:1); corpo dos pedidos de campanha de até 300.000 bytes.
- **Limpeza:** excluir uma ficha da conta (`DELETE /api/fichas/<id>`) também a tira das campanhas; isso roda em `try/catch`, então num banco sem as tabelas novas a exclusão continua funcionando.

### Como ativar as campanhas num banco que já existe

Mesclar o código **sem** criar as tabelas não quebra nada (o site continua igual, `/api/eu` diz `campanhas: false` e as rotas de campanha respondem 503 com a instrução), mas a aba só funciona depois de:

1. Abrir o D1 → **Console**, colar o `worker/schema.sql` **inteiro** de novo e clicar em *Execute*. Todas as tabelas usam `IF NOT EXISTS`: o que já existe não é mexido. O arquivo não tem comentários de propósito: o Console junta tudo numa linha só ao colar, e um `--` apagaria o resto.
2. Mesclar e publicar o Worker e o site. Quem estiver logado vê "Campanhas" na barra (computador) ou na navegação inferior (celular e tablet); sem Worker o item some.

Se algo der errado, confira `/api/eu` (logado): precisa trazer `campanhas: true`.

## Links curtos e card de prévia

- **Rotas:** `/f/<código>` (ficha) e `/c/<código>` (convite) devolvem um HTML pequeno com as meta tags do card (WhatsApp, Discord, Telegram…) e levam o navegador, pelo JavaScript, ao endereço longo de sempre (`/#/compartilhada/<token>` ou `/#/convite/<token>`). `/f/<código>/imagem` e `/c/<código>/imagem` entregam o retrato ou o banner usado no card. Só GET e HEAD.
- **Tabela `links_curtos`** (`codigo`, `tipo` `f`/`c`, `token`, `criado_em`): o código é criado na primeira vez que o dono abre o Compartilhar ou o mestre abre a campanha (vale para links que já existiam) e vem junto em `GET`/`PUT /api/fichas/<id>/link` (`link.codigo`) e em `GET`/`PATCH /api/campanhas/<id>` e `POST …/convite` (`convite_codigo`, só para o mestre). Ele fica ligado ao token: gerar link novo, desligar ou excluir derruba o código junto.
- **O que o card mostra:** ficha: nome, "Jogador X · Classe · origem Y · NEX n%" ("Estágio n" para Sobrevivente; "Nível n · NEX n%" com a regra NEX e Experiência) e o retrato JPEG/PNG leve, ou o card padrão `img/card.png`. Campanha: nome, **o começo da descrição** (antes só os membros a viam; o texto de ajuda do campo avisa) ou um texto padrão com o nome do mestre, e o banner. Nenhum `discord_id`; o token só aparece dentro do `<script>`.
- **Código:** 10 caracteres em base62 (cerca de 59,5 bits). Não há limite de tentativas: adivinhar um código entre 10 mil links ativos, a 1 milhão de tentativas por dia, levaria centenas de milhares de anos; cada erro custa só uma busca por chave no D1.
- **Registros:** o código fica no caminho do endereço, então aparece nos registros e análises do Cloudflare da conta (o token longo, depois do `#`, não aparecia). As páginas levam `noindex`, `no-store` e `referrer-policy: no-referrer`.
- **Ativar:** rode o `worker/schema.sql` inteiro de novo no Console do D1 (`IF NOT EXISTS`). Antes disso, o site segue com os links longos, sem erro, e `/f/` e `/c/` dão o card genérico do site.
- **`run_worker_first`** (`wrangler.jsonc`) passou a incluir `/f/*`, `/c/*` e `/` (em `/` o Worker só troca `content="img/card.png"` do `index.html` pelo endereço completo da imagem; qualquer falha devolve o arquivo original). Não crie pastas `f/` nem `c/` no site.
- **Voltar atrás:** desfazer esta mudança faz os links curtos já enviados darem 404; os longos continuam.
- **Imagem padrão:** `img/card.png` (1200×630) sai de `node docs/links-curtos/tools/gerar-card.mjs` (Playwright, fontes e cores do site). Rode de novo e comite o PNG se mudar a marca.
- **Limpeza opcional** das linhas que não valem mais (os códigos de tokens trocados nunca resolvem, então isso é só arrumação):

  ```sql
  DELETE FROM links_curtos WHERE token NOT IN (SELECT token FROM links_ficha) AND token NOT IN (SELECT convite FROM campanhas);
  ```
- **Conferir depois de publicar:** `curl -s https://<site>/ | grep og:image` deve mostrar o endereço completo; cole um link curto no Discord ou no WhatsApp. Os apps guardam a prévia de cada endereço por um tempo.

## Preparar (uma vez, tudo no plano gratuito)

1. **Discord:** em <https://discord.com/developers/applications> → *New Application* → aba **OAuth2**:
   - copie o **Client ID**;
   - *Reset Secret* e copie o **Client Secret** (guarde só no Cloudflare, passo 4);
   - em **Redirects**, adicione exatamente `https://SEU-WORKER.workers.dev/api/auth/discord/retorno` (o endereço do seu Worker).
   - Seu **ID de usuário**: no Discord, *Configurações → Avançado → Modo desenvolvedor*; depois clique com o botão direito no seu nome e *Copiar ID do usuário*.
2. **Banco D1:** Cloudflare → *Storage & Databases → D1 → Create database* com o nome `fichas-op`. Copie o **Database ID**. Abra o banco → aba **Console** → cole o conteúdo de `worker/schema.sql` e clique em *Execute*. O arquivo não tem comentários de propósito: o Console junta tudo numa linha só ao colar, e um comentário `--` apagaria o resto (erro "No SQL statements detected"). Se ainda reclamar, rode uma tabela por vez.
3. **`wrangler.jsonc`:** preencha `database_id`, `DISCORD_CLIENT_ID` e `ADMIN_DISCORD_ID` (nenhum dos três é segredo). Faça isso **antes** de mesclar, senão a publicação falha.
4. **Segredos** (Cloudflare → Workers & Pages → `fichas-op` → *Settings → Variables and Secrets → Add*, tipo **Secret**):
   - `DISCORD_CLIENT_SECRET`: o Client Secret do passo 1;
   - `SEGREDO`: uma frase aleatória longa (40+ caracteres) que só você conhece. Se trocar depois, os códigos pendentes deixam de valer.
5. Mescle o PR. O Cloudflare publica sozinho. Abra `/admin.html`, entre com o Discord e teste.

## Publicar conteúdo

Em `admin.html` → *Conteúdo protegido*, envie um `.json`:

```json
{ "itens": [ { "chave": "id-unico", "titulo": "Nome", "texto": "Texto integral", "ordem": 0 } ] }
```

Até 500 itens de 100 mil caracteres (chave de até 80 caracteres). Enviar de novo para o mesmo nome **substitui tudo**. Dá para escolher **vários arquivos de uma vez**: o nome de cada conteúdo vem do nome do arquivo (`rituais.json` → `rituais`). Cada linha da tabela de conteúdos tem **Apagar** (dois toques) para remover um conteúdo; os acessos já concedidos continuam e voltam a valer quando o nome for publicado de novo. Esse arquivo fica só no seu computador: não o coloque no repositório.

## Origens, habilidades e rituais do livro

Os nomes de conteúdo usados pela ficha são `origens`, `habilidades` e `rituais` (um código pode liberar os três) e, do compêndio de itens, `itens` e `melhorias` (veja o README: "Itens e melhorias do compêndio"). Cada item do arquivo é o texto do livro mais, no fim, uma linha `§AUTO§{...}` que o site separa ao carregar (ela leva a classificação e os efeitos automáticos). Para gerar os arquivos a partir do txt, veja o README (`tools/gerar-conteudo.mjs`). Limites do Worker: até 500 itens por nome e 100 mil caracteres por item; `habilidades` tem 461, `itens` 263 e `melhorias` 103.

## Usar no site

`OP.conta.conteudo("nome")` devolve uma promessa com a lista de itens (ou rejeita com a mensagem do servidor). Quem usa os três conteúdos do livro é `js/livro.js` (`OP.livro`), que monta o catálogo e os efeitos na memória da página; sem acesso, tudo fica vazio e a ficha funciona manualmente.

## Testar

```
node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs
```

Os testes rodam o Worker de verdade sobre um banco SQLite em memória (sem internet e sem conta no Cloudflare). O login real com o Discord só se confirma depois de publicado.

## Testar no navegador

Para testar o site com a conta (e as campanhas) sem o Cloudflare nem o Discord:

```
node --disable-warning=ExperimentalWarning worker/tests/servidor-local.mjs
```

Depois abra `http://localhost:8787/dev/entrar/rafa` (ou `marina`, `dante`, `helena`). A porta muda com `--porta 9000`.

- `/api/*`, `/` e os links curtos `/f/*` e `/c/*` vão para o Worker de verdade (`worker/index.js`) com um banco SQLite **em memória** (tudo some ao fechar o servidor) e os arquivos do site em `env.ASSETS`, como o `run_worker_first` do Cloudflare. Para ver o card: `curl -s http://localhost:8787/f/<código> | grep -E 'og:|twitter:'` e `curl -sI` no endereço do `og:image`.
- O resto são os arquivos do site, sem o que o `.assetsignore` tira da publicação.
- `/dev/entrar/<nome>` abre a sessão sem o Discord e leva a `#/campanhas`; com `?volta`, leva a `/?conta=ok`, como a volta do login de verdade (o site devolve ao endereço guardado em `op_voltar`). O botão "Entrar com o Discord" mostra a lista desses logins. `rafa` é o administrador.
- Para ver duas pessoas ao mesmo tempo, use dois perfis do navegador ou uma janela anônima. O roteiro `docs/campanhas/tools/roteiro.mjs` faz isso sozinho com o Playwright (mestre `rafa`, jogadores `marina` e `dante`, um contexto para cada): `node docs/campanhas/tools/roteiro.mjs --base http://localhost:8787/ --vp 390x844 --saida <pasta>` (e de novo com `--vp 1440x900`, com o servidor reiniciado; `--estatico <url>` confere também o site sem Worker). O cookie da sessão é `Secure`: o Chromium o aceita em `http://localhost`; se outro navegador recusar, use o Chromium.

**Nunca publique nem sirva este servidor em produção.** Os logins `/dev/entrar/…` deixam qualquer pessoa entrar como qualquer conta, inclusive a do administrador. Por isso ele escuta só em `127.0.0.1`, se recusa a subir com `NODE_ENV=production`, fica em `worker/` (fora da publicação) e o Worker publicado não o importa.
