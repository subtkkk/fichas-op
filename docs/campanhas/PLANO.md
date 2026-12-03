# Campanhas: plano de implementação

> Para salvar em `docs/campanhas/PLANO.md`. Branch `claude/campanhas` (já tem o redesign e o PR #30). O plano foi escrito depois de ler `CLAUDE.md`, `README.md`, `PRODUCT.md`, `DESIGN.md`, `docs/redesign/02-arquitetura.md` (A.2, A.3, A.7, A.10, B.1 a B.9, C.2, C.3), `docs/redesign/DECISOES.md`, `worker/*` (código, schema e testes) e os módulos do cliente citados.

---

> **Ajuste do usuário (2026-12-01), substitui o item 7 do resumo, o §6.3 e o 1º item de "Decisões que o usuário pode querer revisar":** no celular e no tablet, **Campanhas entra na navegação inferior**, que fica **Central · Arquivo · Campanhas · Ficha · Rolagens** (Ficha e Rolagens continuam sumindo sem ficha aberta). O **Ir para sai da navegação inferior e vira um botão de lupa no topo da tela** (barra superior / linha de identidade), com nome acessível "Ir para" e alvo de 44 px, em todas as telas do celular e do tablet; o Ctrl K, o `/` e o Ir para do desktop não mudam. Em paisagem baixa, o trilho lateral leva os mesmos 5 itens. A tecla e os testes que procuram o Ir para na navegação inferior passam a procurá-lo no topo.

> **Ajuste do usuário (banner), substitui as proporções 5:2 / 4:1 / 2:1 e o "até 1200×600" deste plano:** o banner tem **proporção fixa 3:1**. Ao escolher a imagem, o cliente recorta o centro em 3:1 e salva no máximo 1200 × 400 px; a prévia da janela, o bloco da lista e a capa (até 960 × 320 no desktop) usam 3:1. A janela diz "Banner (opcional) · proporção 3:1" e "Proporção fixa 3:1 (ex.: 1500 × 500 px)…".

## 0. Resumo das decisões

1. **Campanhas dependem do Worker e da conta do Discord.** Sem Worker, a aba some, como o botão Conta. Sem login, a aba e o link de convite mostram o convite para entrar.
2. **No servidor:** três tabelas novas (`campanhas`, `campanha_membros`, `campanha_fichas`), adicionadas no fim de `worker/schema.sql` com `IF NOT EXISTS` e sem comentários.
3. **A ficha na campanha é uma referência à ficha da conta (`fichas_nuvem`), não uma cópia.** Fica sempre atualizada, como no link de compartilhamento. Por isso "Salvar minhas fichas na conta" precisa estar ligado.
4. **Dois papéis:** quem cria é **mestre**; quem entra pelo link de convite é **jogador**. O mestre vê e abre todas as fichas, só para ler. Os jogadores veem as próprias fichas e, se o mestre ligar a chave, também as dos outros. A chave começa **desligada**.
5. **Rotas:** `#/campanhas` (lista), `#/campanha/<id>` (a campanha), `#/campanha/<id>/ficha/<ref>` (ficha aberta só para ler) e `#/convite/<token>` (link de convite).
6. **Ficha de outra pessoa:** abre pelo mesmo mecanismo da "ficha compartilhada" (`OP.fichas.abrirExterna`, só na memória). A faixa do topo tem "Voltar à campanha" e não tem "Salvar uma cópia".
7. **Navegação:**
   - No computador, "Campanhas" entra na barra entre Arquivo e Ficha.
   - No celular e no tablet, a navegação inferior **continua com 5 destinos**: o limite de A.3 e os 5×56 px do trilho em paisagem não comportam um sexto. Lá, Campanhas fica no **Ir para** (grupo Dossiê), como a Conta.
8. **Visual:** blocos de campanha e cartões de ficha usam a anatomia de pasta do `.cartao-agente`, o Ouro de Arquivo, Cormorant/Plex e `mini-vitais`. Nenhuma cor nova.
9. **Ciclo de vida, só o mínimo:**
   - mestre: criar, editar, gerar link novo, ligar ou desligar a chave, tirar ficha e excluir a campanha;
   - jogador: adicionar ficha, tirar a própria ficha e sair da campanha.
10. **O que não muda:** nada vai para o `localStorage`, para a ficha, para o `.json` exportado nem para o `VERSAO_MODELO`. O `sessionStorage` `op_voltar` só passa a aceitar as rotas novas.

---

## 1. Pré-requisitos e limites

| Situação | Barra (computador) | Ir para | Tela `#/campanhas` | Link `#/convite/<token>` |
|---|---|---|---|---|
| Sem Worker (arquivo aberto direto, GitHub Pages, `/api/eu` falha ou `configurado: false`) | item `#nav-campanhas` com `hidden` | sem entrada | estado vazio: "As campanhas precisam do servidor do site e não funcionam com o arquivo aberto direto no computador." | o mesmo texto |
| Worker, conta ainda carregando (`OP.conta.estado.carregado === false`) | escondido até carregar | sem entrada | "Conferindo a conta…" (`aria-busy="true"`) | idem |
| Worker, sem login | visível | "Campanhas" | estado vazio: "Entre com o Discord para criar campanhas e ver as fichas da sua mesa." + **[Entrar com o Discord]** | **prévia** (banner, nome e "Mestre: <nome>") + "Entre com o Discord para participar." + **[Entrar com o Discord]**. Depois do login a pessoa volta ao mesmo link e entra sozinha (§4) |
| Worker, logado, tabelas novas ausentes (`/api/eu` → `campanhas: false`) | visível | "Campanhas" | "As campanhas ainda não foram ativadas neste servidor. Quem administra o site precisa rodar o `worker/schema.sql` de novo no banco (veja `worker/LEIA-ME.md`)." | o mesmo texto |
| Worker, logado, tabelas ok | visível | "Campanhas" | lista | entra e vai para `#/campanha/<id>` |

**Login e volta.** O login sai do site e volta para `/?conta=ok`, e `js/conta.js` devolve a pessoa ao hash guardado em `sessionStorage` `op_voltar`. Hoje ele só aceita `#/compartilhada/<token>`. Passa a aceitar também:
- `#/campanhas`;
- `#/campanha/<32 hex>`, com ou sem `/ficha/<ref>`;
- `#/convite/<48 hex>`.

**Adicionar ficha** exige, além do login, "Salvar minhas fichas na conta" ligado. Sem isso, a janela mostra o bloqueio com **[Ligar e continuar]**, no mesmo padrão do Compartilhar (`js/ui-nuvem.js`, `bloqueioDoCompartilhar`).

**Limites:**

| O quê | Limite | Onde é checado |
|---|---|---|
| Nome | 1 a 80 caracteres, depois de `trim`; espaços em sequência viram um | servidor e `maxlength="80"` |
| Descrição | até 2.000 caracteres; CRLF vira LF; quebras de linha mantidas | servidor e `maxlength="2000"` |
| Banner | `data:image/jpeg;base64,…` com até 200.000 caracteres (~150 KB); o cliente reduz para no máximo 1200×600 | servidor (regex e tamanho) e cliente |
| Corpo de POST ou PATCH de campanha | 300.000 bytes (`content-length` e texto lido) | servidor (413) |
| Campanhas criadas por conta (como mestre) | 10 | servidor (403) |
| Participações por conta (como jogador) | 50 | servidor (403) |
| Jogadores por campanha | 20 | servidor (403) |
| Fichas por campanha (somando todos os jogadores) | 30 | servidor (403) |

---

## 2. Modelo de dados (D1)

### 2.1 Tabelas novas

Vão no fim de `worker/schema.sql`. O arquivo continua **sem comentários**: o Console do D1 junta tudo numa linha só ao colar, e um `--` apagaria o resto.

```sql
CREATE TABLE IF NOT EXISTS campanhas (
  id             TEXT PRIMARY KEY,
  mestre_id      TEXT NOT NULL,
  nome           TEXT NOT NULL,
  descricao      TEXT NOT NULL DEFAULT '',
  banner         TEXT NOT NULL DEFAULT '',
  convite        TEXT NOT NULL UNIQUE,
  fichas_abertas INTEGER NOT NULL DEFAULT 0,
  criado_em      INTEGER NOT NULL,
  atualizado_em  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_campanhas_mestre ON campanhas (mestre_id);

CREATE TABLE IF NOT EXISTS campanha_membros (
  campanha_id TEXT NOT NULL,
  discord_id  TEXT NOT NULL,
  entrou_em   INTEGER NOT NULL,
  PRIMARY KEY (campanha_id, discord_id)
);
CREATE INDEX IF NOT EXISTS idx_campanha_membros_conta ON campanha_membros (discord_id);

CREATE TABLE IF NOT EXISTS campanha_fichas (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  campanha_id   TEXT NOT NULL,
  discord_id    TEXT NOT NULL,
  ficha_id      TEXT NOT NULL,
  adicionada_em INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_campanha_fichas_unica ON campanha_fichas (campanha_id, discord_id, ficha_id);
CREATE INDEX IF NOT EXISTS idx_campanha_fichas_dono ON campanha_fichas (discord_id, ficha_id);
```

### 2.2 Chaves e identificadores

| Identificador | Formato | Origem |
|---|---|---|
| `campanhas.id` | 32 hex (`aleatorioHex(16)`), regex `^[0-9a-f]{32}$` | Vai na URL de quem já é membro. Não serve para entrar: sem participação, devolve 404. |
| `campanhas.convite` | 48 hex (`aleatorioHex(24)`, 192 bits, como o link de ficha), regex `^[0-9a-f]{48}$` | É o link de convite. "Gerar link novo" troca o token e o anterior para de valer. |
| `campanha_fichas.id` (o **ref**) | inteiro, regex `^[1-9][0-9]{0,11}$` | Identifica uma ficha dentro da campanha sem expor o `discord_id` do dono. |

**Por que o mestre fica fora de `campanha_membros`:** o mestre é `campanhas.mestre_id`, e o papel sai de comparar `mestre_id` com quem pede. Assim o mestre nunca "entra" na própria campanha e não adiciona fichas.

**Sem chaves estrangeiras**, como nas tabelas atuais. As exclusões em cascata são feitas no código, com `env.DB.batch`.

### 2.3 Banner

O banner é guardado na própria linha de `campanhas`, como texto data URL. É o mesmo princípio do retrato: o retrato vai na ficha como JPEG em base64, validado por `OP.calc.retratoValido`.

- O cliente sempre gera **JPEG**.
- Por isso o servidor só aceita `^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$` com até 200.000 caracteres. PNG, SVG e `javascript:` são recusados.
- `''` quer dizer "sem banner".
- **Uso do banco:** cerca de 150 KB por campanha × 10 campanhas por mestre fica bem abaixo dos limites do D1, onde uma linha pode ter até 2 MB e as fichas já chegam a 1,5 MB.

### 2.4 Migração

O processo é o de hoje, descrito em `worker/LEIA-ME.md`: "abra o D1 → Console, cole o arquivo inteiro de novo e clique em Execute". O que já existe não é mexido.

**Enquanto a migração não roda:**
- `/api/eu` devolve `campanhas: false` a quem está logado;
- as rotas novas devolvem **503** com `MSG_SEM_CAMPANHAS` = "As campanhas ainda não foram ativadas neste banco (rode o worker/schema.sql de novo no Console do D1)." O `catch` do `fetch` reconhece `no such table: (campanhas|campanha_membros|campanha_fichas)`.

**Nos testes**, o banco simulado (`worker/tests/d1-sqlite.mjs`) já executa o `schema.sql` inteiro, então as tabelas novas aparecem sozinhas.

### 2.5 Limpeza ligada às fichas da conta

`apagarFichaNuvem` passa a apagar também as linhas de `campanha_fichas` daquela ficha (`discord_id` e `ficha_id`).

Esse `DELETE` roda **fora** do `batch` atual e dentro de `try/catch`. O motivo: num banco que ainda não tem as tabelas de campanha, excluir uma ficha da conta precisa continuar funcionando.

---

## 3. Papéis e permissões

### 3.1 Matriz

| Ação | Mestre | Jogador (membro) | Logado, não membro | Sem login |
|---|---|---|---|---|
| Ver a campanha na lista | sim | sim | não | não |
| Prévia pelo convite (nome, banner, nome do mestre) | sim (redireciona) | sim (redireciona) | sim | sim |
| Entrar pelo convite | não entra (já é mestre) | já é membro | vira jogador | pede login |
| Ver descrição e capa | sim | sim | 404 | 401 |
| Ver e copiar o link de convite; gerar link novo | sim | **não** (o token nem vem na resposta) | — | — |
| Editar nome, banner e descrição | sim | 403 | 404 | 401 |
| Ligar ou desligar "Jogadores veem as fichas uns dos outros" | sim | vê o estado em texto | — | — |
| Excluir a campanha | sim | 403 | 404 | 401 |
| Adicionar ficha | **não** (403) | sim, só fichas da própria conta | 404 | 401 |
| Ver cartões e abrir fichas (só leitura) | todas | as próprias; as dos outros só com a chave ligada | 404 | 401 |
| Tirar uma ficha da campanha | qualquer uma | só as próprias | 404 | 401 |
| Sair da campanha | não se aplica: "exclua a campanha" (400) | sim (as fichas dele saem junto) | — | — |
| Editar a ficha de outra pessoa | **nunca** | **nunca** | — | — |

**Respostas de erro:**
- Quem não participa recebe **404** com a mesma mensagem para "não existe" e "não é seu": "Campanha não encontrada (ou você não participa dela)." Isso não revela que a campanha existe.
- Um membro que tenta algo de mestre recebe **403**: "Só o mestre pode fazer isso."
- **Nenhuma resposta traz `discord_id`.** Só vão nomes de exibição (`usuarios.nome`) e o booleano `minha`.

### 3.2 Ficha na campanha: referência, não cópia

`campanha_fichas` guarda `(discord_id, ficha_id)` e lê `fichas_nuvem` na hora.

**Por que referência:**
- É o que o link de compartilhamento já faz (`acharLink` faz JOIN em `fichas_nuvem`). O mestre vê PV, PE e SAN atualizados enquanto o jogador joga, sem um segundo caminho de sincronia.
- Não duplica até 1,5 MB por ficha no banco.
- Não cria conflitos: quem vê só lê. Quem edita é o dono, pela sincronia que já existe (`js/nuvem.js`).

**Consequências, que entram nos textos da interface:**
- A ficha precisa estar na conta, com "Salvar minhas fichas na conta" ligado.
- Se o jogador excluir a ficha da conta, ela sai da campanha (§2.5).
- Se ele desligar a sincronia, a campanha mostra a última versão enviada. O cartão mostra "Atualizada há …", então isso fica visível.

### 3.3 Tirar, sair e excluir: o mínimo

- **Tirar da campanha** pode ser feito pelo **dono** da ficha ou pelo **mestre** (para corrigir um engano ou retirar uma ficha indevida). A ficha continua na conta e no arquivo de quem a tem.
- **Sair da campanha** (jogador): apaga a participação e as fichas dele naquela campanha.
- **Excluir campanha** (mestre): apaga em lote `campanha_fichas`, `campanha_membros` e `campanhas`. Pede confirmação de perigo. **Não tem Desfazer**: o texto do confirmar diz "Não dá para desfazer."
- **Fora do escopo:** remover um jogador. Os recursos do mestre são **Gerar link novo** (corta entradas novas), **Tirar da campanha** e desligar a chave de visibilidade. Isso está em "Decisões para revisar".

---

## 4. Entrada na campanha (link de convite)

**Endereço:** `location.origin + location.pathname + '#/convite/' + token` (`OP.campanhas.urlDoConvite`). O token fica depois do `#`, como no link de ficha, e não vai para o servidor em registros nem para outros sites.

**O que acontece em `#/convite/<token>`:**
1. O cliente chama `GET /api/convites/<token>`, que não pede login.
   - Se der 404: "Este convite não existe mais: a campanha foi excluída ou o mestre gerou um link novo." + **[Ver campanhas]**.
2. **Sem login:** mostra a prévia (banner, "Convite para campanha", nome, "Mestre: <nome>") e **[Entrar com o Discord]**.
   - O botão chama `OP.conta.entrar()`, que grava `op_voltar` e vai para `/api/auth/discord`.
   - Na volta, o hash é restaurado e o fluxo recomeça no passo 1.
3. **Com login:**
   - se a resposta traz `papel` (já é mestre ou membro), troca o hash por `#/campanha/<id>` com `replaceState`;
   - senão, mostra "Entrando na campanha…" e faz `POST /api/convites/<token>`. Deu certo: `replaceState` para `#/campanha/<id>` e aviso "Você entrou na campanha "<nome>"."
   - Com `replaceState`, o botão Voltar do navegador não repete a entrada.
4. **Entrar é automático para quem já está logado**, sem um botão "Participar". É o que o usuário descreveu: "o player abre e cai na tela da campanha". O risco é baixo, porque entrar não compartilha nada do jogador até ele adicionar uma ficha.
5. **Gerar link novo** (mestre) usa `POST /api/campanhas/<id>/convite`, com confirmação: "O link atual para de funcionar. Quem já entrou continua na campanha." Os membros não mudam.

---

## 5. API do Worker

### 5.1 Constantes e helpers novos (`worker/index.js`)

```js
const ID_CAMPANHA_VALIDO = /^[0-9a-f]{32}$/;
const TOKEN_CONVITE_VALIDO = /^[0-9a-f]{48}$/;
const REF_VALIDA = /^[1-9][0-9]{0,11}$/;
const BANNER_VALIDO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const LIMITE_NOME_CAMPANHA = 80;
const LIMITE_DESCRICAO = 2000;
const LIMITE_BANNER = 200000;
const LIMITE_BYTES_CAMPANHA = 300000;
const LIMITE_CAMPANHAS_CRIADAS = 10;
const LIMITE_PARTICIPACOES = 50;
const LIMITE_JOGADORES = 20;
const LIMITE_FICHAS_CAMPANHA = 30;
const MSG_SEM_CAMPANHAS = 'As campanhas ainda não foram ativadas neste banco (rode o worker/schema.sql de novo no Console do D1).';
```

| Helper | O que faz |
|---|---|
| `lerCorpoCampanha(request)` | Confere o `content-length`, lê o texto, confere o tamanho em bytes e faz `JSON.parse`. Devolve `{ corpo }` ou `{ erro: Response }`, no padrão de `lerFichaDoCorpo`. |
| `limparCamposCampanha(corpo, parcial)` | Valida e normaliza `nome`, `descricao`, `banner` e `fichas_abertas` (booleano). Com `parcial`, só os campos presentes. Devolve `{ campos }` ou `{ erro }` (400 com mensagem). |
| `acessoCampanha(env, usuario, id)` | Lê `id, mestre_id, nome, fichas_abertas` e, se não for o mestre, confere `campanha_membros`. Devolve `{ c, papel: 'mestre' \| 'jogador' }` ou `null`. |
| `campanhaParaResposta(linha, mestreNome)` | Monta `{ id, nome, descricao, banner, fichas_abertas: !!, mestre, criado_em, atualizado_em }`. |
| `campanhasAtivas(env)` | Igual a `nuvemAtiva`: um `SELECT 1 … LIMIT 1` em cada uma das três tabelas, dentro de `try`. |
| `ordenarPorNome(lista, campo)` | `localeCompare(…, 'pt-BR', { sensitivity: 'base' })`. Nome vazio vai para o fim. Os Workers têm Intl completo. |

`quemSou` acrescenta `campanhas: await campanhasAtivas(env)` **só para quem está logado**. A resposta de quem não está logado continua `{ configurado, conectado }`, e o teste atual com `deepEqual` não muda.

### 5.2 Endpoints

Todos usam `resposta()`/`erro()` (JSON, `no-store`, `nosniff`). Pedidos que mudam algo passam pela checagem de `Origin` que já existe no roteador (403). O nome do mestre e do dono sai de `LEFT JOIN usuarios`.

| # | Método e caminho | Login | Quem | Corpo | Resposta 200 | Erros |
|---|---|---|---|---|---|---|
| 1 | `GET /api/campanhas` | sim | qualquer | — | `{ campanhas: [{ id, nome, banner, papel, mestre }] }` em ordem alfabética: as que mestra e as que joga | 503 sem tabelas |
| 2 | `POST /api/campanhas` | sim | qualquer | `{ nome, descricao?, banner? }` | `{ campanha, papel: 'mestre', convite }` | 400 nome vazio ou longo, descrição longa, banner inválido; 403 limite de 10 criadas; 413 |
| 3 | `GET /api/campanhas/<id>` | sim | mestre, jogador | — | `{ campanha, papel, convite? }` (`convite` só para o mestre) | 400 id inválido; 404 |
| 4 | `PATCH /api/campanhas/<id>` | sim | mestre | qualquer subconjunto de `{ nome, descricao, banner, fichas_abertas }` (`banner: ''` remove) | `{ campanha, papel, convite }` e `atualizado_em` novo | 400; 403 jogador; 404; 413 |
| 5 | `DELETE /api/campanhas/<id>` | sim | mestre | — | `{ ok: true }`, com batch de `campanha_fichas`, `campanha_membros` e `campanhas` | 403; 404 |
| 6 | `POST /api/campanhas/<id>/convite` | sim | mestre | — | `{ convite }` (token novo) | 403; 404 |
| 7 | `POST /api/campanhas/<id>/sair` | sim | jogador | — | `{ ok: true }`, com batch das fichas dele na campanha e da participação | 400 para o mestre ("O mestre não sai da campanha; para encerrá-la, exclua a campanha."); 404 |
| 8 | `GET /api/campanhas/<id>/fichas` | sim | mestre, jogador | — | `{ fichas_abertas, fichas: [{ ref, nome, classe, nex, dono, minha, ficha_id?, rev, atualizado_em }], ocultas }` em ordem alfabética do nome da ficha. `ficha_id` só quando `minha`. `ocultas` = quantas o jogador não pode ver (0 para o mestre) | 404 |
| 9 | `POST /api/campanhas/<id>/fichas` | sim | jogador | `{ fichaId }` | `{ ref }` | 400 id inválido; 403 mestre ("Só os jogadores adicionam fichas à campanha."); 403 limite de 30; 404 ficha fora da conta ("Essa ficha não está na sua conta. Ligue "Salvar minhas fichas na conta" e tente de novo."); 404 campanha; 409 ("Essa ficha já está na campanha.") |
| 10 | `GET /api/campanhas/<id>/fichas/<ref>[?rev=N]` | sim | mestre, dono, ou jogador com `fichas_abertas` | — | `{ ref, dono, minha, ficha_id (ou null), rev, atualizado_em, dados }`. Com `rev` igual: `{ igual: true, rev }` | 400 ref inválido; 404 sem permissão ou inexistente ("Ficha não encontrada nesta campanha.") |
| 11 | `DELETE /api/campanhas/<id>/fichas/<ref>` | sim | mestre, dono | — | `{ ok: true }` | 403 jogador tentando tirar a ficha de outro (quando ele a vê); 404 |
| 12 | `GET /api/convites/<token>` | **não** | qualquer | — | `{ nome, banner, mestre, conectado, papel (null \| 'mestre' \| 'jogador'), id (só se papel) }` | 404 ("Este convite não existe mais…") |
| 13 | `POST /api/convites/<token>` | sim | qualquer | — | `{ id, papel }`. Mestre: não insere nada. Membro: idempotente (`INSERT OR IGNORE`) | 403 se a campanha já tem 20 jogadores ou a conta já participa de 50; 404 |

**Consultas principais.**

Lista de campanhas (`?` repetido, sem `?NNN`, para o D1 e o `node:sqlite` aceitarem igual):

```sql
SELECT c.id, c.nome, c.banner, c.mestre_id, u.nome AS mestre_nome
FROM campanhas c LEFT JOIN usuarios u ON u.discord_id = c.mestre_id
WHERE c.mestre_id = ? OR c.id IN (SELECT campanha_id FROM campanha_membros WHERE discord_id = ?)
```

A resposta é montada com `papel = mestre_id === usuario ? 'mestre' : 'jogador'`, sem devolver `mestre_id`.

Fichas da campanha. O JOIN descarta referências órfãs:

```sql
SELECT cf.id AS ref, cf.discord_id, cf.ficha_id, f.nome, f.classe, f.nex, f.rev, f.atualizado_em, u.nome AS dono
FROM campanha_fichas cf
JOIN fichas_nuvem f ON f.discord_id = cf.discord_id AND f.id = cf.ficha_id
LEFT JOIN usuarios u ON u.discord_id = cf.discord_id
WHERE cf.campanha_id = ?
```

O filtro de visibilidade é feito em JS: um jogador com a chave desligada só recebe as fichas em que `discord_id === usuario`, e o resto entra na contagem `ocultas`.

### 5.3 Roteador (`tratar`)

- **Antes da barreira do 401**, junto do `GET /api/link/…`: `GET /api/convites/<token>`.
- **Depois do login:**
  - `GET|POST /api/campanhas`
  - `/^\/api\/campanhas\/([^/]+)(?:\/(convite|sair|fichas)(?:\/([^/]+))?)?$/`, com validação de `id` (400) e de `ref` (400) antes de despachar por método;
  - `POST /api/convites/<token>`.
- **`PATCH`** passa pela checagem de origem: ela já vale para tudo que não é GET ou HEAD.
- **No `catch` de `fetch`:** a regex `no such table` ganha as três tabelas novas e devolve `erro(503, MSG_SEM_CAMPANHAS)`.

---

## 6. Cliente

### 6.1 Módulos

**Novo: `js/campanhas.js` (`OP.campanhas`).** É a camada de dados, sem DOM e sem `localStorage`. Tudo o que vem do servidor fica só em memória.

| Parte | Conteúdo |
|---|---|
| `estado` | `{ lista: null, atual: null, fichas: [], ocultas: 0, fichasAbertas: false, resumos: {} }`, onde `resumos` guarda, por ref, `{ rev, resumo }` (o resumo é o que vai no cartão) |
| Pedidos | `listar()`, `criar(campos)`, `ler(id)`, `editar(id, campos)`, `excluir(id)`, `novoConvite(id)`, `verConvite(token)`, `entrar(token)`, `sair(id)`, `listarFichas(id)`, `lerFicha(id, ref, rev)`, `adicionarFicha(id, fichaId)`, `tirarFicha(id, ref)`. Todos usam `OP.conta.pedir` (JSON e `same-origin`) e lançam `Error(mensagem)` com `.status` quando `!ok`. Um 401 chama `OP.conta.recarregar()`. |
| Acompanhar | `acompanhar(id, aoMudar)` e `pararDeAcompanhar()`: a cada **15 s**, com a aba visível, chama `listarFichas` e baixa (`lerFicha` com `?rev=`) só as fichas cujo `rev` mudou. O `resumo` é recalculado e os `dados` são descartados, sem guardar 1,5 MB por ficha. |
| Funções puras (testadas) | `ID_VALIDO`, `TOKEN_VALIDO`, `REF_VALIDA`, `LIMITES` `{ nome: 80, descricao: 2000, banner: 200000 }`, `bannerValido(texto)`, `dimensoesBanner(largura, altura)` (devolve `{ largura, altura }` dentro de 1200×600, mantendo a proporção), `urlDoConvite(token)`, `rotaDeVolta(hash)` (diz se o hash pode ir para `op_voltar`) |

**Novo: `js/ui-campanhas.js` (`OP.uiCampanhas`).** São as telas e as janelas, tudo por `textContent`, `.value` e `setAttribute`:
- `mostrar(rota)`: desenha a vista `campanhas` ou a vista `campanha` (com campanha ou convite) conforme o estado da conta;
- a janela Nova/Editar campanha, com `reduzirBanner(imagem)`: canvas, tentativas de qualidade [0,8, 0,7, 0,6, 0,5] em 1200 px e, se precisar, em 900 e 600 px, aceitando só o que passa em `bannerValido`;
- a janela Adicionar ficha;
- os cartões;
- o polling, que liga ao entrar na vista `campanha` e desliga em `OP.uiApp.aoTrocarVista`.

**Arquivos alterados:**

| Arquivo | Mudança |
|---|---|
| `js/conta.js` | `estado.carregado` (fica `true` depois da primeira tentativa, até sem API ou em `file://`); `estado.campanhas` vindo de `/api/eu`; `aoMudar(fn)` (avisa a cada `carregar()` e `sair()`); `entrar()` (grava `op_voltar` e vai para `/api/auth/discord`); `lembrarOndeEstava` e `recuperarOndeEstava` passam a usar `OP.campanhas.rotaDeVolta`, ou uma lista local de regex se `OP.campanhas` não existir |
| `js/nuvem.js` | `estado.externa` ganha `origem: 'link' \| 'campanha'`, `url` (para conferir), `rota` (hash de volta à ficha), `campanhaId` e `campanhaNome`. Novo `abrirFichaDeCampanha(campanhaId, ref)`: baixa a ficha; se for `minha` e `OP.fichas.existe(ficha_id)`, devolve `{ redirecionar: ficha_id }`; senão abre com `OP.fichas.abrirExterna(fichaDaNuvem(dados, 'campanha-' + ref), true)`, modo `'ver'`. `conferirLink` passa a usar `e.url`; um 404 em campanha mostra "Esta ficha saiu da campanha ou você não tem mais acesso." Também: export de `garantirNaNuvem(id)`; a mensagem de `aoBloquear` para campanha é "Ficha de campanha: só para ver."; `textoDoStatus` mostra "Só visualização" |
| `js/ui-nuvem.js` | `desenharFaixa`: com origem campanha, título "Ficha de <dono> · <campanha>." e detalhe "Somente visualização."; esconde **Salvar uma cópia** e **Entrar para editar**; `#faixa-compartilhada-sair` mostra o texto "Voltar à campanha" e leva a `#/campanha/<id>` (no link de ficha, continua "Sair" para a Central) |
| `js/ui-app.js` | Rotas (§6.2), `VISTAS`, `TITULOS`, `hashDe`, `aplicarRota` e `atualizarNav`; `abrirCompartilhada` é generalizada em `abrirExterna(chave, abrir)` com o descarte de resposta atrasada (`refs.abrindoExterna`); o `hrefFicha` da ficha externa passa a usar `externa.rota` |
| `js/ui-paginas.js` | Ir para: o grupo Dossiê ganha **Campanhas** depois de Arquivo (sinônimos `mesa mestre convite jogadores campanha`) quando `OP.conta.estado.disponivel`. Numa ficha externa de campanha, "Ações da ficha" mostra **Voltar à campanha** no lugar de Salvar uma cópia e Sair |
| `js/ui-dossie.js` | `atualizarAcoes`: com origem campanha, esconde `data-acao-ficha="copia"` e troca o texto de `sair` para "Voltar à campanha" |
| `js/ui-fichas.js` | O miolo de `resumir` sai para `resumoDeFicha(ficha)`, que serve também às campanhas (o Arquivo continua idêntico). Exporta `OP.uiFichas.pecas = { resumoDeFicha, criarVitais, criarMonograma, criarTempo, nomeExibido }` |
| `js/main.js` | `OP.campanhas.montar(); OP.uiCampanhas.montar();` depois de `OP.uiNuvem.montar()` e antes de `OP.uiApp.montar()` |
| `index.html` | símbolo `ic-campanha`, item da barra, duas vistas, duas janelas, `<script>` de `js/campanhas.js` e `js/ui-campanhas.js` (depois de `ui-nuvem.js`) e de `js/tests-campanhas.js` (depois de `tests-atmosfera.js`) |
| `css/style.css` e `css/print.css` | §7.7; `print.css` passa a esconder `.vista--campanhas, .vista--campanha` |
| `js/tests.js` | concatena `OP.testesCampanhas()` |

### 6.2 Rotas (`js/ui-app.js`)

| Hash | `lerRota` devolve | O que acontece |
|---|---|---|
| `#/campanhas` | `{ vista: 'campanhas' }` | sai da ficha externa, se houver; `OP.uiCampanhas.mostrar(rota)`; `mostrarVista('campanhas')` |
| `#/campanha/<32hex>` | `{ vista: 'campanha', campanha: id }` | idem, com a vista `campanha` |
| `#/campanha/<32hex>/ficha/<ref>` | `{ vista: 'ficha', campanha: id, ref }` | abertura assíncrona como `abrirCompartilhada`. Erro: aviso e volta a `#/campanha/<id>`. Ficha própria que existe neste navegador: troca o hash por `#/ficha/<ficha_id>` |
| `#/convite/<48hex>` | `{ vista: 'campanha', convite: token }` | fluxo do §4 |
| id, ref ou token fora do formato | `{ vista: 'campanhas' }` | aviso "Este endereço de campanha não é válido." |

Outros pontos:
- `VISTAS = ['central', 'arquivo', 'campanhas', 'campanha', 'ficha']`.
- `TITULOS.campanhas = 'Campanhas · Dossiê'`. A vista `campanha` tem o título `'<nome> · Campanha · Dossiê'`, definido por `OP.uiCampanhas` com `document.title` depois de carregar.
- `atualizarNav`: o item `data-rota="campanhas"` recebe `aria-current="page"` nas vistas `campanhas` e `campanha`.
- Foco: cada vista nova tem um único H1 com `data-foco-tela tabindex="-1"`, e o `focarTela` atual já funciona.
- Atalho `/`: sem efeito nas duas vistas novas, que não têm busca. **A Ajuda de teclado não muda**: não há atalho novo.

### 6.3 Onde "Campanhas" aparece na navegação

| Largura | Onde | Por quê |
|---|---|---|
| ≥1024 (barra) | `<a class="nav-global__item" href="#/campanhas" data-rota="campanhas" id="nav-campanhas" hidden>` com `ic-campanha` e o rótulo "Campanhas", **entre Arquivo e Ficha** | É o pedido ("lá fora, no mesmo nível de Central e Arquivo") e segue A.2. Aparece com Worker, inclusive sem login, como a Conta. Em 1024 o "Ficha: <nome>" já encolhe com reticência (`flex: 0 1 auto`); o aceite é não haver rolagem horizontal em 1024×768. |
| ≤1023 (navegação inferior e trilho) | **Não entra.** Fica no Ir para › Dossiê › Campanhas (2 toques, a mesma meta da Conta em A.10, "preparação ≤2") | A.3 e a decisão 19 de `DECISOES.md` fixam 3 a 5 destinos rotulados (Central · Arquivo · Ficha · Rolagens · Ir para). Com 6, o rótulo "Campanhas" (~59 px em 12 px) não cabe em 390 px (sobram ~55 px por item) e o trilho em paisagem precisaria de 6×56 = 336 px em ~340 visíveis. Tirar Rolagens ou Ficha fere o princípio "rápida no meio da cena" (`PRODUCT.md`, A.10 Jogo 15 a 17). Quem chega por convite cai direto na campanha. |
| Tela da campanha (todas as larguras) | link "← Todas as campanhas" no topo | No celular é a volta à lista sem depender do Ir para. |

---

## 7. Telas e design

Convenções dos wireframes, as mesmas de C.6: `[ ]` botão, `( )` selo, `*` ponto do sobretítulo, `~` rola. Os textos são exemplos.

### 7.1 Lista "Campanhas"

**Anatomia do bloco** (`li.bloco-campanha`, com a mesma casca do `.cartao-agente`: `--tinta-2`, `linha-1`, `--raio-3`, `--sombra-2`, traço de 54×2 px em `--latao` no alto e a orelha dobrada no canto):
1. **Banner:**
   - `div.bloco-campanha__banner` com `aspect-ratio: 5 / 2` e `img` em `object-fit: cover` e `alt=""`. O nome está logo abaixo, então a imagem é decorativa.
   - Sem banner (`data-vazio="sim"`): fundo `--tinta-3` com `radial-gradient` de `--latao` a 7% e o `ic-campanha` de 40 px em `--papel-4` no centro.
   - Um degradê para `--tinta-2` no pé faz a junção com o texto.
2. **Nome:** `h3.bloco-campanha__nome > a.bloco-campanha__link`, em Cormorant 600, `--t-titulo-bloco` (24 px), no máximo duas linhas com reticência. O link se estende sobre o bloco inteiro (`::after`, `inset: 0`, `--z-elevado`), como `.cartao-agente__link`.
3. **Papel:**
   - mestre: selo **MESTRE** (`.cartao-agente__selo`: mono 12, caixa alta, contorno `--latao`);
   - jogador: "Mestre: Rafael Moura", em sans `--t-pequeno` `--papel-3`, sem caixa alta para nomes longos não quebrarem a regra B.2.5.
4. **Estados:** hover (só `hover: hover`) sobe 3 px e ganha `--sombra-3` e `--anel-selecao`; o foco vai no bloco por `:has(.bloco-campanha__link:focus-visible)` com `outline` de `--cor-foco`. **Não há botão "Acessar".**

**Grade:** `ul.campanhas__grade` com uma coluna até 767, duas de 768 a 1279 e três a partir de 1280, como `.arquivo__grade`. Ordem alfabética, vinda do servidor.

```
DESKTOP 1440×900
+------------------------------------------------------------------------------------------------+
| (selo) Dossiê  Central  Arquivo (4)  Campanhas*  Ficha: Marcos Valente  [Ir para… Ctrl K]       |
|                                                                        Conta  Aparência  Sobre |
+------------------------------------------------------------------------------------------------+
| * REGISTROS DA SUA CONTA                                                                       |
| Campanhas  (H1, --t-tela)                                                  [+ Nova campanha]   |
| 3 campanhas                                                                                    |
| ---------------------------------------------------------------------------------------------- |
| +----------------------------+ +----------------------------+ +----------------------------+   |
| |[  banner 5:2, cover       ]| |[  sem banner: tinta-3,    ]| |[  banner                  ]|   |
| |[                          ]| |[   estandarte papel-4     ]| |[                          ]|   |
| | A Ordem do Farol           | | Noite em Santo Berço       | | Projeto Ícaro              |   |
| | (MESTRE)                   | | Mestre: Rafael Moura       | | Mestre: Helena Prado       |   |
| +----------------------------+ +----------------------------+ +----------------------------+   |
| Ferramenta de fã, não oficial. Nenhum texto do livro de regras é reproduzido aqui.             |
+------------------------------------------------------------------------------------------------+
| Salvo às 12:00                                                faixa de avisos (36 px)          |
+------------------------------------------------------------------------------------------------+

CELULAR 390×844                              VAZIA · SEM LOGIN (celular)
+--------------------------------------+     +--------------------------------------+
| (selo) Dossiê                        |     | (selo) Dossiê                        |
+--------------------------------------+     +--------------------------------------+
| * REGISTROS DA SUA CONTA             |     | * REGISTROS DA SUA CONTA             |
| Campanhas                            |     | Campanhas                            |
| 3 campanhas                          |     |  (selo do estado vazio)              |
| [+ Nova campanha        (largura)]   |     | Entre com o Discord para criar       |
| +----------------------------------+ |     | campanhas e ver as fichas da sua     |
| |[ banner 5:2                    ]| |     | mesa.                                |
| | A Ordem do Farol                 | |     | [Entrar com o Discord   (largura)]  |
| | (MESTRE)                         | |     +--------------------------------------+
| +----------------------------------+ |     LOGADO, SEM CAMPANHAS:
| | …                                | |     "Nenhuma campanha ainda." /
| ~ demais blocos                      |     "Crie uma para a sua mesa ou abra o link
| Ferramenta de fã, não oficial. …     |     de convite que o mestre mandou."
+--------------------------------------+     [+ Nova campanha]
| Salvo às 12:00                       |
+--------------------------------------+
| [Central][Arquivo][Ficha][Rolagens][Ir para] |
+--------------------------------------+
```

Sobre "Nova campanha":
- O botão fica no cabeçalho, à direita no computador e em largura cheia no celular, no padrão de `.arquivo__acoes`, com `--acento: var(--latao)`.
- Com o servidor sem as tabelas, fica escondido.
- O estado vazio reaproveita a anatomia `.estado-vazio__conteudo`: selo, título e texto.

### 7.2 Janela Nova campanha / Editar campanha (`#dialogo-campanha`, `.dialogo--campanha`)

- **Apresentação (B.9.7):** tela cheia em ≤767 ou altura ≤500. Ela entra nas listas de tela cheia do bloco 33 do CSS e no ajuste do teclado aberto. No tablet e no computador é **janela M** (560 px).
- **Foco:** vai para Nome. Esc fecha e devolve o foco a quem abriu. Abre por `OP.ui.abrirDialogo`.
- **Fechar no fundo:** desligado (`data-fundo="manter"`), para não perder o que foi digitado. É a mesma regra da Conta.
- **Campos (B.9.8):**
  - **Nome**: rótulo visível, `maxlength="80"`, `autocomplete="off"`, `enterkeyhint="next"`;
  - **Banner (opcional)**: prévia com a mesma proporção 5:2 do bloco e "Sem banner" quando vazia; o input de arquivo escondido usa o padrão `.bio__arquivo` (label como botão "Escolher imagem") e há **[Remover]**; a ajuda fica num `role="status"`: "PNG, JPEG ou WEBP. A imagem é reduzida e aparece cortada nas bordas, como na prévia.";
  - **Descrição (opcional)**: `textarea` de 5 linhas, `maxlength="2000"`, com a ajuda "Aparece dentro da campanha, para o mestre e os jogadores. Até 2.000 caracteres."
- **Validação:** com Nome vazio, "Aviso: dê um nome à campanha." (`aria-invalid` e `aria-describedby`) e o foco volta ao campo. Um erro do servidor aparece em `.aviso-neutro.aviso-neutro--erro` no topo do corpo (D3).
- **Envio:** o botão fica no estado carregando de B.9.1 ("Criando…" ou "Salvando…", com `aria-busy`).
- **Rodapé:** [Cancelar] e **[Criar campanha]** (primário); ao editar, **[Salvar]**. Só ao editar aparece **[Excluir campanha]**, à esquerda, com ícone e texto em `--erro`; ele abre `OP.ui.confirmar({ perigo: true })`.
- **Depois de criar:** a janela fecha, vai para `#/campanha/<id>` e mostra o aviso "Campanha criada. Copie o link de convite e mande para os jogadores."

```
DESKTOP (janela M, 560 px)                          CELULAR (tela cheia)
+--------------------------------------------------+ +--------------------------------------+
| Nova campanha                               [X]  | | Nova campanha                   [X]  | preso
| NOME                                             | +--------------------------------------+
| [ A Ordem do Farol                            ]  | | NOME                                 |
| BANNER (OPCIONAL)                                | | [ A Ordem do Farol                ]  |
| +----------------------------------------------+ | | BANNER (OPCIONAL)                    |
| |            prévia 5:2 (cover)                | | | +----------------------------------+ |
| +----------------------------------------------+ | | |        prévia 5:2                | |
| [Escolher imagem]  [Remover]                     | | +----------------------------------+ |
| PNG, JPEG ou WEBP. A imagem é reduzida…          | | [Escolher imagem] [Remover]          |
| DESCRIÇÃO (OPCIONAL)                             | | PNG, JPEG ou WEBP…                   |
| [                                              ] | | DESCRIÇÃO (OPCIONAL)                 |
| [                                              ] | | [                                  ] |
| Aparece dentro da campanha… Até 2.000 caracteres.| | ~ rola                               |
|                       [Cancelar] [Criar campanha]| +--------------------------------------+
+--------------------------------------------------+ | [Criar campanha        (largura)]    | preso
 Editar: título "Editar campanha", [Salvar] e        | [Cancelar              (largura)]    |
 [Excluir campanha] (erro) à esquerda.               +--------------------------------------+
```

### 7.3 Tela da campanha (`#vista-campanha`)

> Revisto em `docs/cartoes-enxutos/PLANO.md`: o cartão de ficha da campanha passa a ser o cartão enxuto (sem "Atualizada há…"; Tirar da campanha como ícone).

**Capa:**
- **Banner:** em largura cheia (até 1440), `aspect-ratio: 4 / 1` com `max-height: 300px` no computador e `2 / 1` em ≤767; `object-fit: cover`, `alt=""`; um degradê decorativo para `--tinta-1` no pé. **O título fica abaixo do banner, não sobre ele**: assim o contraste não depende da imagem. Sem banner, a faixa some e a capa começa no sobretítulo.
- **Sobretítulo:** "Campanha", com o ponto em ouro.
- **H1:** o nome, em Cormorant 500, `--t-tela`.
- **Linha de papel:** `--t-pequeno` `--papel-2`. Mestre: "Você é o mestre desta campanha." Jogador: "Mestre: Rafael Moura. Você é jogador."
- **Descrição:** `--t-corpo` `--papel-2`, `white-space: pre-line`, `max-width: 70ch`. Some se estiver vazia.
- **Ações da capa** (grupo com `flex-wrap`, B.9.1):
  - mestre: **[Editar campanha]** (secundário);
  - jogador: **[+ Adicionar ficha]** (primário) e **[Sair da campanha]** (fantasma).

**Painel "Convite"** (só o mestre; `section` com H2 `.rotulo-bloco` "Convite"; painel `--tinta-2`, `linha-1`, `--raio-3`):
- "Link de convite" com o `input` só de leitura (mono) e **[Copiar]**, no padrão `.compartilhar__link`;
- o texto "Quem abrir o link e entrar com o Discord vira jogador desta campanha. Se o link vazar, gere um novo: o anterior para de funcionar (quem já entrou continua).";
- **[Gerar link novo]**;
- os retornos ("Link copiado.") num `role="status"`.

**Seção "Fichas":**
- H2 "Fichas" e a contagem "4 fichas".
- **Logo abaixo do título fica a visibilidade**, no mesmo lugar para os dois papéis:
  - mestre: o interruptor `.alternar-regra` com **"Jogadores veem as fichas uns dos outros"** e o texto menor "Desligado: só você vê as fichas. Ligado: cada jogador também abre as dos outros, só para ler.";
  - jogador: só texto, "As fichas dos outros jogadores estão visíveis." ou "O mestre deixou as fichas dos outros jogadores visíveis só para ele." e, se houver, "(3 fichas)".

**Cartão de ficha** (`li.cartao-agente.cartao-agente--campanha`: a mesma casca de pasta do Arquivo; o traço usa `--latao`, porque o tema elemental de outra pessoa não é conhecido):
- **Topo:** à esquerda, mono `--papel-4`, "Jogador: Marina" (nome do Discord do dono); à direita, o selo **SUA FICHA** quando `minha`.
- **Identidade:**
  - **retrato** de 64 px, circular (`--raio-circulo`), `object-fit: cover`, `alt=""`, borda de `--latao` a 55% e `--anel-selecao`, igual ao monograma, validado por `OP.calc.retratoValido`;
  - sem retrato, o **monograma** com as iniciais;
  - **nome** em `h3 > a.cartao-agente__link` (Cormorant, `--t-titulo-bloco`);
  - "Ocultista · NEX 35%" em mono (`.cartao-agente__classe`).
- **Vitais:** `mini-vitais` reaproveitado (PV, PE e SAN; com "Jogando sem Sanidade", PV e PD). Antes de os dados chegarem: "Carregando vitais…" em `--papel-3`. Com erro: "Não foi possível ler esta ficha."
- **Pé:** `carimbo-tempo` "Atualizada há 3 min" e, para o dono e o mestre, **[Tirar da campanha]** (`.botao--pequeno.botao--fantasma`, `position: relative; z-index: var(--z-elevado)` acima do link estendido).
- **O cartão inteiro abre a ficha**, sem botão "Abrir":
  - ficha de outra pessoa: `#/campanha/<id>/ficha/<ref>`, só leitura;
  - ficha própria que existe neste navegador: `#/ficha/<ficha_id>`, editável;
  - ficha própria que não existe aqui: só leitura.
- **Grade** `ul.campanha__grade`: uma coluna até 767, duas de 768 a 1279, três a partir de 1280. Ordem alfabética.
- **Atualização:** a cada 15 s com a aba visível, ao voltar para a aba e ao entrar na tela.

**Estados vazios** (texto e ação, em `.estado-vazio--compacto`):
- mestre sem fichas: "Nenhuma ficha na campanha ainda. Mande o link de convite: cada jogador entra e adiciona a própria ficha.";
- jogador sem fichas próprias: "Você ainda não pôs uma ficha nesta campanha." + [Adicionar ficha];
- campanha inexistente ou sem acesso: "Campanha não encontrada (ou você não participa dela)." + [Ver campanhas].

```
DESKTOP 1440×900 · MESTRE
+------------------------------------------------------------------------------------------------+
| barra (Campanhas ativa)                                                                        |
+------------------------------------------------------------------------------------------------+
| <- Todas as campanhas                                                                          |
| +--------------------------------------------------------------------------------------------+ |
| |                 banner 4:1 (máx. 300 px), cover, degradê para tinta-1 no pé                | |
| +--------------------------------------------------------------------------------------------+ |
| * CAMPANHA                                                                                     |
| A Ordem do Farol   (H1, --t-tela)                                         [Editar campanha]    |
| Você é o mestre desta campanha.                                                                |
| Descrição em papel-2, até 70ch, quebras de linha mantidas…                                     |
| +--------------------------------------------------------------------------------------------+ |
| | CONVITE                                                                                    | |
| | Link de convite                                                                            | |
| | [https://…/#/convite/3f9a…                                              ] [Copiar]         | |
| | Quem abrir o link e entrar com o Discord vira jogador… Se o link vazar, gere um novo…      | |
| | [Gerar link novo]                                                                          | |
| +--------------------------------------------------------------------------------------------+ |
| FICHAS   4 fichas                                                                              |
| [■ ] Jogadores veem as fichas uns dos outros                                                   |
|      Desligado: só você vê as fichas. Ligado: cada jogador também abre as dos outros…          |
| +----------------------------+ +----------------------------+ +----------------------------+   |
| | JOGADOR: MARINA            | | JOGADOR: DANTE             | | JOGADOR: HELENA            |   |
| | (retrato) Ana Lima         | | (DM) Dante Moreira         | | (retrato) Íris Vale        |   |
| |           OCULTISTA·NEX 35%| |      COMBATENTE · NEX 40%  | |           ESPECIALISTA·25% |   |
| | PV 10/20  PE 5/9  SAN 12/16| | PV 31/72  PD 9/24          | | PV ==  PE ==  SAN ==       |   |
| | Atualizada há 3 min        | | Atualizada ontem às 21:10  | | Atualizada há 2 dias       |   |
| |        [Tirar da campanha] | |        [Tirar da campanha] | |        [Tirar da campanha] |   |
| +----------------------------+ +----------------------------+ +----------------------------+   |
| Ferramenta de fã, não oficial. …                                                               |
+------------------------------------------------------------------------------------------------+
| Salvo às 12:00                                                faixa de avisos (36)             |
+------------------------------------------------------------------------------------------------+

DESKTOP · JOGADOR (diferenças)
| * CAMPANHA                                                                                     |
| A Ordem do Farol                                   [+ Adicionar ficha]  [Sair da campanha]     |
| Mestre: Rafael Moura. Você é jogador.                                                          |
| (sem painel Convite)                                                                           |
| FICHAS   1 ficha                                                                               |
| O mestre deixou as fichas dos outros jogadores visíveis só para ele. (3 fichas)                |
| +----------------------------+                                                                 |
| | JOGADOR: MARINA (SUA FICHA)| … [Tirar da campanha] só nos cartões dele                       |

CELULAR 390×844 · MESTRE                     CELULAR 390×844 · JOGADOR
+--------------------------------------+     +--------------------------------------+
| <- Todas as campanhas                |     | <- Todas as campanhas                |
| +----------------------------------+ |     | +----------------------------------+ |
| |      banner 2:1, cover           | |     | |      banner 2:1                  | |
| +----------------------------------+ |     | +----------------------------------+ |
| * CAMPANHA                           |     | * CAMPANHA                           |
| A Ordem do Farol  (H1 36 px)         |     | A Ordem do Farol                     |
| Você é o mestre desta campanha.      |     | Mestre: Rafael Moura. Você é jogador.|
| Descrição…                           |     | Descrição…                           |
| [Editar campanha        (largura)]   |     | [+ Adicionar ficha      (largura)]   |
| CONVITE                              |     | [Sair da campanha       (largura)]   |
| Link de convite                      |     | FICHAS   1 ficha                     |
| [https://…/#/convite/3f9a…       ]   |     | O mestre deixou as fichas dos outros |
| [Copiar]  [Gerar link novo]          |     | visíveis só para ele. (3 fichas)     |
| Quem abrir o link e entrar…          |     | +----------------------------------+ |
| FICHAS   4 fichas                    |     | | JOGADOR: MARINA      (SUA FICHA) | |
| [■ ] Jogadores veem as fichas…       |     | | (ret.) Ana Lima                  | |
| +----------------------------------+ |     | |        OCULTISTA · NEX 35%       | |
| | JOGADOR: MARINA                  | |     | | PV 10/20  PE 5/9  SAN 12/16      | |
| | (ret.) Ana Lima                  | |     | | Atualizada há 3 min              | |
| |        OCULTISTA · NEX 35%       | |     | | [Tirar da campanha]              | |
| | PV 10/20  PE 5/9  SAN 12/16      | |     | +----------------------------------+ |
| | Atualizada há 3 min              | |     +--------------------------------------+
| | [Tirar da campanha]              | |     | (status)              faixa (44)     |
| +----------------------------------+ |     +--------------------------------------+
| ~ demais cartões                     |     | [Central][Arquivo][Ficha][Rolagens][Ir para] |
+--------------------------------------+     +--------------------------------------+
| (status)              faixa (44)     |
+--------------------------------------+
| [Central][Arquivo][Ficha][Rolagens][Ir para] |
+--------------------------------------+
```

**Tablet (768–1023):** a mesma estrutura do celular, com as ações da capa numa linha e os cartões em duas colunas.

### 7.4 Convite (`#/convite/<token>`, na vista `campanha`)

```
CELULAR · SEM LOGIN                           DESKTOP · SEM LOGIN (coluna de leitura, máx. 720 px)
+--------------------------------------+      +------------------------------------------------+
| +----------------------------------+ |      | +--------------------------------------------+ |
| |      banner 2:1                  | |      | |            banner 4:1                      | |
| +----------------------------------+ |      | +--------------------------------------------+ |
| * CONVITE PARA CAMPANHA              |      | * CONVITE PARA CAMPANHA                        |
| A Ordem do Farol                     |      | A Ordem do Farol                               |
| Mestre: Rafael Moura                 |      | Mestre: Rafael Moura                           |
| Entre com o Discord para participar. |      | Entre com o Discord para participar. Depois,   |
| Depois, adicione a sua ficha para o  |      | adicione a sua ficha para o mestre ver.        |
| mestre ver.                          |      | [Entrar com o Discord]                         |
| [Entrar com o Discord   (largura)]   |      +------------------------------------------------+
+--------------------------------------+
 LOGADO: "Entrando na campanha…" (aria-busy) e, em seguida, replaceState para #/campanha/<id>.
 INVÁLIDO: "Este convite não existe mais: a campanha foi excluída ou o mestre gerou um link novo." [Ver campanhas]
```

### 7.5 Janela Adicionar ficha (`#dialogo-campanha-ficha`, `.dialogo--campanha-ficha`)

- **Apresentação:** é uma lista curta. Gaveta em ≤767 e altura ≤500 (entra nas listas de gaveta do bloco 33) e janela M no tablet e no computador.
- **Ao abrir:** "Conferindo suas fichas na conta…" e `await OP.nuvem.sincronizar()`.
- **Lista:** as fichas deste navegador (`OP.fichas.listar()`, sem o rascunho).
  - Cada linha é um **botão** de 52 px (44 px no mínimo) com monograma, nome e "Classe · NEX". Nome acessível: "Ana Lima, Ocultista NEX 35%, adicionar".
  - Uma ficha que já está na campanha aparece com `aria-disabled="true"` e o texto "Já está na campanha".
- **Ao escolher:** `OP.nuvem.garantirNaNuvem(id)` e depois `POST`. A janela fecha, aparece o aviso "Ficha "Ana Lima" adicionada à campanha." e a grade é atualizada. Com erro, a mensagem fica dentro da janela.
- **Aviso de privacidade, sempre visível no topo:** "O mestre vê a ficha inteira (biografia e diário também). Se ele liberar, os outros jogadores também veem, só para ler."
- **Bloqueios**, no padrão de `bloqueioDoCompartilhar`:
  - "Salvar minhas fichas na conta" desligado: texto e [Ligar e continuar];
  - sem fichas: "Você ainda não tem fichas neste navegador." + [Nova ficha] (`data-acao-app="nova-ficha"`).

```
DESKTOP (janela M)                                  CELULAR (gaveta)
+------------------------------------------------+  +--------------------------------------+
| Adicionar ficha                           [X]  |  | ==== (alça)                          |
| O mestre vê a ficha inteira (biografia e diário|  | Adicionar ficha                 [X]  |
| também). Se ele liberar, os outros jogadores   |  | O mestre vê a ficha inteira…         |
| também veem, só para ler.                      |  | +----------------------------------+ |
| +--------------------------------------------+ |  | | (MV) Marcos Valente              | |
| | (MV) Marcos Valente                        | |  | |      COMBATENTE · NEX 40%        | |
| |      COMBATENTE · NEX 40%                  | |  | +----------------------------------+ |
| +--------------------------------------------+ |  | | (AL) Ana Lima                    | |
| | (AL) Ana Lima         Já está na campanha  | |  | |      Já está na campanha         | |
| +--------------------------------------------+ |  | +----------------------------------+ |
| (status)                                       |  +--------------------------------------+
+------------------------------------------------+
```

### 7.6 Ficha aberta pela campanha (só leitura)

É a mesma apresentação da ficha compartilhada (C.6.8): campos desativados (`aplicarSomenteLeitura`) e a faixa no topo. No computador ela fica abaixo da barra; no celular fica no topo da página e rola.

```
| Ficha de Marina · A Ordem do Farol. Somente visualização.                    [Voltar à campanha] |
```

- "Ações da ficha" e o Ir para mostram "Voltar à campanha" e escondem "Salvar uma cópia", "Duplicar" e "Excluir".
- O status de salvamento mostra "Só visualização".

### 7.7 CSS: classes, tokens e cortes

- **Vistas:** `body[data-vista="campanhas"] .vista--campanhas, body[data-vista="campanha"] .vista--campanha { display: block; }`. O contêiner `.campanhas` e `.campanha` segue `.arquivo` (`max-width: var(--largura-app)`, `padding: var(--e10) var(--margem-pagina)`, e `--e6` no alto em ≤1023).
- **Classes novas:**
  - lista: `.campanhas__cabecalho`, `__titulos`, `__titulo` (como `.arquivo__titulo`), `__contagem`, `__acoes`, `__grade`;
  - bloco: `.bloco-campanha`, `__banner`, `__nome`, `__link`, `__papel`;
  - campanha: `.campanha__voltar` (`.link-seta.link-seta--voltar`, ícone com `scaleX(-1)`), `.campanha__capa`, `__banner`, `__titulo`, `__papel`, `__descricao`, `__acoes`, `__convite`, `__fichas`, `__fichas-topo`, `__visibilidade`, `__grade`;
  - cartão: `.cartao-agente--campanha`, `.retrato-mini` (64 px);
  - janelas: `.dialogo--campanha`, `.campanha-dlg__previa`, `.dialogo--campanha-ficha`, `.campanha-ficha__opcao`.
- **Atenção ao cartão:** o cartão de ficha **não** usa `.cartao-agente__acoes`. Em ≥1024 essa classe desenha o "Abrir" por `::before` e uma grade de 4 colunas. O pé é `.cartao-campanha__pe`.
- **Tokens permitidos:** só os que já existem: `--latao`/`--latao-claro` (Ouro de Arquivo), `--tinta-1` a `--tinta-4`, `--papel` a `--papel-4`, `--linha-1` a `--linha-3`, `--erro` (Excluir campanha), `--cor-pv`/`--cor-pe`/`--cor-san` (dentro de `mini-vitais`), `--raio-1` a `--raio-3`, `--raio-circulo`, `--sombra-2`/`--sombra-3`, `--anel-selecao`, `--e*`, `--t-*`, `--dur-*`. **Nenhum hex novo**, nenhuma cor fora do bloco de paletas e nenhum `font-size` literal.
- **Toque:** 44 px de alvo com `pointer: coarse` para botões, linhas da janela Adicionar ficha e o interruptor.
- **Movimento:** o bloco e o cartão sobem no hover só com `hover: hover`; em movimento reduzido não se deslocam.
- **Ícone:** `<symbol id="ic-campanha" viewBox="0 0 24 24"><path d="M5 21V3"/><path d="M5 4h12l-2.5 4L17 12H5"/></symbol>`, um estandarte no traço do sprite.

---

## 8. Acessibilidade e textos

**Títulos:** uma H1 por vista ("Campanhas"; o nome da campanha). H2 em "Suas campanhas" (escondido visualmente), "Convite" e "Fichas". H3 no nome de cada bloco e de cada cartão.

**Nomes acessíveis**, que começam pelo texto visível (A.7, P-12):
- bloco: "A Ordem do Farol, você é o mestre" ou "Noite em Santo Berço, mestre Rafael Moura";
- cartão de outra pessoa: "Ana Lima · Ocultista · NEX 35%, de Marina, abrir só para ler";
- cartão próprio: "…, sua ficha, abrir";
- botão de tirar: "Tirar Ana Lima da campanha";
- item da barra: "Campanhas".

**Foco:**
- entrar numa vista leva o foco ao H1;
- uma janela devolve o foco a quem a abriu;
- depois de **Tirar**, o foco vai ao cartão seguinte (ao anterior, se era o último; ao H2 "Fichas", se a lista ficou vazia), seguindo B.9.12;
- depois de **Sair** ou **Excluir**, vai para `#/campanhas` com aviso e o foco no H1.

**Regiões vivas:** contagens com `role="status"`; carregamento com `aria-busy="true"` na grade; avisos por `OP.uiApp.aviso` (faixa de avisos); copiar o link anuncia "Link copiado."

**Imagens:** o banner e o retrato no cartão têm `alt=""`, porque o nome é texto ao lado. A `src` só recebe data URL validada (`bannerValido`, `retratoValido`).

**Teclado:** tudo funciona por Tab, Enter e Espaço. Não há atalho novo e a Ajuda de teclado não muda.

**Textos da interface** (português; "jogador", não "player"; o verbo para tirar a ficha é sempre "Tirar da campanha"):

| Onde | Texto |
|---|---|
| Barra e Ir para | Campanhas |
| Sobretítulo da lista | Registros da sua conta |
| Contagem | 1 campanha / n campanhas |
| Botões | Nova campanha · Criar campanha · Salvar · Editar campanha · Excluir campanha · Adicionar ficha · Tirar da campanha · Sair da campanha · Copiar · Gerar link novo · Voltar à campanha · Todas as campanhas · Entrar com o Discord · Ver campanhas |
| Selos | MESTRE · SUA FICHA |
| Interruptor | Jogadores veem as fichas uns dos outros |
| Confirmar excluir | "Excluir a campanha "<nome>"?" / "As fichas continuam nas contas dos jogadores; só a campanha, o convite e a lista de jogadores somem. Não dá para desfazer." / [Excluir campanha] (perigo) |
| Confirmar tirar | "Tirar "<ficha>" da campanha?" / "A ficha continua na conta e no arquivo de quem a tem; só deixa de aparecer aqui." |
| Confirmar sair | "Sair da campanha "<nome>"?" / "Suas fichas saem da campanha. Para voltar, você vai precisar do link de convite." |
| Confirmar link novo | "Gerar um link novo?" / "O link atual para de funcionar. Quem já entrou continua na campanha." |

**A.7** ganha uma linha, registrada aqui e no `DESIGN.md`: "Tirar uma ficha de uma campanha → **Tirar da campanha**". "Excluir" continua reservado a apagar uma coisa inteira, ficha ou campanha.

---

## 9. Testes

### 9.1 Worker (`worker/tests/worker.test.mjs`, mesmo padrão: `ambiente()`, `entrar()`, `chamar()` e o SQLite em memória)

Constantes: `MESTRE = ADMIN`, `JOGADOR`, `OUTRO` e um quarto id, `TERCEIRO = '444444444444'`. Uma ficha de teste `FICHA` vai para a conta de cada jogador com `PUT /api/fichas/<id>`. Para o banner, um `BANNER = 'data:image/jpeg;base64,/9j/4AAQ'`.

1. **Login e `/api/eu`:** toda rota de campanha exige login (401), exceto `GET /api/convites/<t>`. `/api/eu` logado tem `campanhas: true`; o deslogado continua `{ configurado, conectado }`.
2. **Criar:** nome vazio, só espaços ou com 81 caracteres dá 400; descrição com 2001 dá 400; banner PNG, SVG, `javascript:` ou com 200.001 caracteres dá 400; corpo grande dá 413; a 11ª campanha dá 403. A resposta tem `papel: 'mestre'` e o `convite` com 48 hex.
3. **Listar:** o mestre e um jogador (que entrou pelo convite) veem a campanha com o papel certo; `OUTRO` não vê. `JSON.stringify` da resposta não contém nenhum `discord_id`. A ordem é alfabética com acento ("Álvaro" antes de "Bruno").
4. **Convite:**
   - sem login, `GET` devolve só `nome`, `banner`, `mestre`, `conectado: false` e `papel: null`, sem `id`;
   - token errado dá 404;
   - `POST` vira jogador; repetir não duplica;
   - o mestre recebe `papel: 'mestre'` e não entra em `campanha_membros`;
   - o 21º jogador e a 51ª participação dão 403.
5. **Gerar link novo:** só o mestre (jogador 403, `OUTRO` 404). O token antigo dá 404 e o novo funciona; os membros continuam.
6. **Ler e editar:**
   - o jogador não recebe `convite`;
   - `PATCH` parcial do mestre muda só o campo enviado, e `banner: ''` remove o banner;
   - `PATCH` do jogador dá 403 e o de `OUTRO` dá 404;
   - `fichas_abertas` que não é booleano dá 400;
   - `PATCH` de outra origem dá 403.
7. **Adicionar ficha:**
   - jogador com ficha da própria conta: 200 com `ref`;
   - ficha de outra conta ou inexistente: 404;
   - repetida: 409;
   - mestre: 403;
   - a 31ª ficha: 403.
8. **Visibilidade:**
   - chave desligada: o jogador lista só as próprias, com `ocultas` igual ao número das outras, e o `GET` na ficha de outro dá 404;
   - chave ligada: lista e lê todas;
   - o mestre sempre lista e lê todas.
   - `minha` e `ficha_id` só aparecem na própria ficha.
9. **Sempre atualizada:** depois de `PUT /api/fichas/<id>` com `baseRev`, a lista da campanha mostra o `rev` novo e o nome novo; `?rev=` igual devolve `{ igual: true }`.
10. **Tirar:** o dono tira a própria e o mestre tira qualquer uma; um jogador tirando a de outro dá 403 com a chave ligada e 404 com ela desligada. A ficha continua em `fichas_nuvem`.
11. **Sair:** o jogador sai e as fichas dele saem da campanha; depois disso, ler a campanha dá 404. O mestre recebe 400.
12. **Excluir campanha:** só o mestre. Depois disso `campanhas`, `campanha_membros` e `campanha_fichas` não têm nada dela, `fichas_nuvem` está intacta e o convite dá 404.
13. **Apagar a ficha da conta tira ela das campanhas:** `DELETE /api/fichas/<id>` não deixa linha em `campanha_fichas`. Num banco sem as tabelas de campanha (`DROP TABLE` das três), excluir a ficha continua dando 200.
14. **Sem as tabelas novas:** `/api/eu` dá `campanhas: false`, `GET /api/campanhas` dá 503 com a mensagem citando `schema.sql`, e `/api/fichas` continua funcionando.
15. **Formatos inválidos:** id de campanha com 31 hex ou com maiúsculas dá 400; `ref` "0" ou "abc" dá 400.

Comando, o de sempre: `node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs`. Aceite: todos os testes antigos passam sem mudar nenhuma expectativa.

### 9.2 Cliente sem servidor (`js/tests-campanhas.js`, `OP.testesCampanhas()`, chamado por `OP.runTests()`)

Os casos de `runTests` são síncronos (`obtido()` devolve o valor na hora), por isso só entram funções puras e checagens do DOM:
- **`OP.uiApp.lerRota`:** `#/campanhas`, `#/campanha/<32hex>`, `#/campanha/<id>/ficha/12`, `#/convite/<48hex>`; os formatos inválidos caem em `campanhas`; `#/central` e `#/compartilhada/<t>` continuam iguais.
- **`OP.campanhas.bannerValido`:** aceita JPEG em base64; recusa PNG, SVG, `javascript:`, `http:`, vazio e texto de 200.001 caracteres.
- **`dimensoesBanner`:** 4000×1000 dá 1200×300; 800×1600 dá 300×600; 600×200 fica igual.
- **`urlDoConvite(token)`:** termina em `#/convite/<token>`.
- **`rotaDeVolta`:** aceita as quatro formas de rota (§1) e recusa `#/ficha/x` e `javascript:`.
- **`OP.uiFichas.pecas.resumoDeFicha`:** numa ficha de teste com retrato válido, devolve nome, retrato e vitais PV/PE/SAN; com `regrasOpcionais.semSanidade`, devolve PV/PD e nenhum SAN; com retrato inválido, `retrato` vem `''`.
- **DOM:** `#vista-campanhas` e `#vista-campanha` têm exatamente uma H1 cada; `#nav-campanhas` fica escondido quando `OP.conta.estado.disponivel === false`; o Ir para não tem "Campanhas" sem Worker.

O `README.md` atualiza a contagem esperada de `OP.runTests()` (hoje 654).

### 9.3 UI sem Worker real: servidor local + roteiro

**`worker/tests/servidor-local.mjs`.** Fica dentro de `worker/`, que o `.assetsignore` já tira da publicação.
- Servidor `node:http` na porta `--porta` (padrão 8787).
- `/api/*` vai para o `fetch` do Worker de verdade (`worker/index.js`) com o banco `criarBanco()` em memória e `env = { DB, SEGREDO: 'local', DISCORD_CLIENT_ID: 'local', DISCORD_CLIENT_SECRET: 'local', ADMIN_DISCORD_ID: '111111111111' }`. Converte `IncomingMessage` em `Request` e devolve `Set-Cookie` com `headers.getSetCookie()`.
- O resto são arquivos estáticos da raiz do repositório, com o `content-type` pelo tipo de arquivo.
- **Rota só do servidor local, fora do Worker:** `GET /dev/entrar/<rafa|marina|dante>`. Ela cria o usuário e a sessão no banco (o hash do token em `sessoes`), devolve `Set-Cookie: __Host-sessao=…; Path=/; HttpOnly; Secure; SameSite=Lax` e redireciona para `/#/campanhas`.
  - O Chromium aceita cookie `Secure` vindo de `http://localhost`.
  - Se o navegador de teste recusar, o roteiro usa `context.setExtraHTTPHeaders({ cookie })`.
- Uso: `node --disable-warning=ExperimentalWarning worker/tests/servidor-local.mjs`, depois abrir `http://localhost:8787/dev/entrar/rafa`. Para testar duas pessoas ao mesmo tempo, usar dois perfis ou uma janela anônima.

**Roteiro Playwright** `docs/campanhas/tools/roteiro.mjs` (usa o `playwright` global, como `docs/redesign/tools/capturar.mjs`):
1. **Mestre (Rafa):** `#/campanhas` mostra o estado vazio. Nova campanha → nome e banner (`setInputFiles` com um PNG pequeno em buffer no próprio script) → criar. A tela da campanha tem o painel Convite; o roteiro guarda o link do input.
2. **Jogadora (Marina):** semear a fixture `docs/redesign/fixtures/ficha-ocultista.json` no `localStorage`, como o `capturar.mjs` faz → `/dev/entrar/marina` → aceitar "Salvar suas fichas na conta?" → abrir o link de convite: cai em `#/campanha/<id>` → Adicionar ficha → o cartão aparece com retrato ou monograma, vitais e "Sua ficha".
3. **Mestre:** recarregar → o cartão de Marina aparece → clicar abre `#/campanha/<id>/ficha/<ref>` com a faixa "Somente visualização", campos desativados, e sem "Salvar uma cópia" em Ações da ficha → **Voltar à campanha**.
4. **Jogador (Dante):** entrar pelo link → com a chave desligada, só o texto "(1 ficha)" e nenhum cartão de Marina → o mestre liga a chave → em até 15 s (ou ao recarregar) Dante vê o cartão de Marina e o abre só para ler.
5. **Marina** muda o PV na própria ficha → em até 15 s o cartão do mestre mostra o PV novo.
6. **Tirar, sair, excluir, link novo:** Marina tira a ficha; Dante sai; o mestre gera link novo (o antigo mostra "Este convite não existe mais") e exclui a campanha.
7. **Sem login:** abrir o convite numa janela limpa mostra a prévia e "Entrar com o Discord". O `op_voltar` é gravado com `#/convite/<token>`.
8. **Sem Worker:** `python3 -m http.server` → o item da barra não aparece; `#/campanhas` mostra "precisam do servidor".
9. **Medições** em 320×568, 390×844, 768×1024, 844×390, 1024×768 e 1440×900:
   - sem rolagem horizontal;
   - `OP.ui.auditarTitulos()`, `auditarAcessibilidade()` e `auditarAlvosToque()` sem falhas novas;
   - axe sem violações sérias ou críticas;
   - capturas das três telas e das duas janelas (salvas fora do git, como na decisão 8 de `DECISOES.md`).

---

## 10. Fora do escopo (não fazer)

- Chat, mensagens, notas do mestre, mural, agenda ou sessões marcadas.
- Rolagens compartilhadas ou histórico de dados da mesa, iniciativa, ordem de turno, rastreador de cena.
- Fichas de NPC ou ameaças do mestre; o mestre adicionar ficha.
- O mestre (ou outro jogador) **editar** a ficha de alguém pela campanha. Para isso existe o link "Visualizar e editar" da própria ficha.
- "Salvar uma cópia" da ficha de outro jogador a partir da campanha.
- Lista de jogadores, remover jogador, transferir o papel de mestre, comestres ou qualquer outro papel além de mestre e jogador.
- Convites por e-mail ou pelo Discord (bot, DM), convites com validade ou uso único, aprovação de entrada.
- Recortar ou reposicionar o banner, galeria de banners, banner animado, tema da campanha.
- Busca, filtros ou ordenação diferentes da alfabética na lista e na campanha; arquivar campanha; contagem de campanhas na navegação.
- Notificações, presença on-line ou "quem está vendo".
- Qualquer mudança no `.json` exportado, no `VERSAO_MODELO`, no `op_idx_v2`, nos `op_f_<id>`, no `op_prefs` ou no `op_nuvem`.

---

## 11. Ordem de implementação

Cada passo termina com `node … --test worker/tests/worker.test.mjs` e `OP.runTests()` passando, e com um commit.

| # | Passo | Arquivos | Aceite |
|---|---|---|---|
| 1 | **Banco e campanhas no Worker** (endpoints 1 a 7, 12 e 13; `/api/eu`; 503) | `worker/schema.sql`, `worker/index.js`, `worker/tests/worker.test.mjs` | Testes §9.1 de 1 a 6, 11, 12, 14 e 15 passam; os antigos, sem mudança. O schema continua sem comentários e é colável no Console. |
| 2 | **Fichas da campanha no Worker** (endpoints 8 a 11; limpeza em `apagarFichaNuvem`) | `worker/index.js`, `worker/tests/worker.test.mjs` | Testes §9.1 de 7 a 10 e 13 passam. |
| 3 | **Servidor local de teste** | `worker/tests/servidor-local.mjs`, `worker/LEIA-ME.md` (seção "Testar no navegador") | O site abre em `localhost:8787`; `/dev/entrar/rafa` loga; `/api/eu` tem `campanhas: true`; Central, Arquivo, Conta e link de ficha funcionam como antes. |
| 4 | **Dados no cliente** | `js/conta.js`, `js/campanhas.js` (novo), `js/ui-fichas.js` (`resumoDeFicha` e `pecas`), `js/nuvem.js` (export de `garantirNaNuvem`), `js/tests-campanhas.js` (novo), `js/tests.js`, `index.html` (scripts) | `OP.runTests()` 100%. Arquivo e Central idênticos (comparar capturas de 390 e 1440). Sem Worker nada muda. |
| 5 | **Rotas, navegação e vistas vazias** | `js/ui-app.js`, `js/ui-paginas.js` (Ir para), `js/main.js`, `js/ui-campanhas.js` (novo, só estados de servidor, login, carregando e sem tabelas), `index.html` (`ic-campanha`, `#nav-campanhas`, as duas `section.vista`), `css/style.css` (vistas e item), `css/print.css` | As 4 rotas abrem a vista certa; `aria-current` no item; título da aba; foco no H1; item e Ir para escondidos sem Worker; 1024×768 sem rolagem horizontal; Voltar do navegador funciona. |
| 6 | **Lista e janela Nova/Editar** | `js/ui-campanhas.js`, `index.html` (`#dialogo-campanha`), `css/style.css` (blocos, janela, listas do bloco 33) | Cria com e sem banner (prévia 5:2; imagem grande reduzida para ≤200 mil caracteres); validação do nome; blocos com MESTRE ou "Mestre: …"; estados vazios; tela cheia no celular e janela M no computador; teclado aberto ok (C.3). |
| 7 | **Convite e entrada** | `js/ui-campanhas.js`, `js/conta.js` (`entrar`, `rotaDeVolta`) | Prévia sem login; ida e volta do login (`op_voltar`); entrada automática com `replaceState`; mestre redirecionado; token inválido com mensagem. |
| 8 | **Tela da campanha** (capa, convite, interruptor, cartões, Adicionar ficha, Tirar, Sair, Excluir, atualização de 15 s) | `js/ui-campanhas.js`, `index.html` (`#dialogo-campanha-ficha`), `css/style.css` | Roteiro §9.3 passos 1 a 6 sem abrir ficha; ordem alfabética; foco depois de Tirar (§8); o polling para ao sair da tela e só baixa a ficha cujo `rev` mudou (conferir na aba Rede). |
| 9 | **Abrir ficha pela campanha (só leitura)** | `js/nuvem.js`, `js/ui-nuvem.js`, `js/ui-app.js`, `js/ui-dossie.js`, `js/ui-paginas.js` | Roteiro §9.3 passo 3; ficha própria local abre editável; sem "Salvar uma cópia"; "Voltar à campanha" na faixa, em Ações da ficha e no Ir para; o link de ficha (`#/compartilhada/…`) continua igual (testes do link e roteiro manual). |
| 10 | **Acabamento e documentação** | `docs/campanhas/tools/roteiro.mjs`, `README.md` ("O que dá para fazer", "Estrutura", contagem dos testes, "Conta e conteúdo protegido"), `worker/LEIA-ME.md` (seção Campanhas e ativação), `DESIGN.md` (Navigation: item Campanhas e Ir para no celular; blocos de campanha e capa; linha A.7) | Roteiro §9.3 inteiro; auditorias e axe sem pendência nova; textos conferidos com a tabela do §8. |

---

## 12. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| **Privacidade:** o mestre (e, com a chave, os jogadores) vê a ficha inteira, incluindo biografia e diário | A chave começa desligada; aviso na janela Adicionar ficha; o dono tira a ficha quando quiser; tudo checado no servidor (404 sem permissão); nenhum `discord_id` nas respostas; `ficha_id` só da própria ficha. |
| **Link de convite vazado:** um estranho entra e, com a chave ligada, vê as fichas | Token de 192 bits; **Gerar link novo** corta entradas novas; o mestre desliga a chave e tira fichas. Remover jogador fica para depois (ver "Decisões"). |
| **Banner pesado no D1 e na lista** | O cliente reduz (1200×600, JPEG); o servidor limita a 200 mil caracteres, só JPEG; até 10 campanhas por mestre; o banner não vai no polling. Se a lista ficar pesada, a evolução é um endpoint binário versionado (`/api/campanhas/<id>/banner?v=`). |
| **Ficha desatualizada na campanha** (sincronia desligada, aparelho sem rede) | O cartão mostra "Atualizada há …"; a janela Adicionar ficha exige "Salvar na conta" ligado. |
| **Máximos diferentes:** PV, PE e SAN máximos dependem dos efeitos do livro liberados para quem **vê**; um mestre sem o código pode ver máximos menores que os do jogador | É o mesmo limite do link de ficha hoje. Registrar no README; não calcular nada no servidor nesta versão. |
| **Excluir e Desfazer:** excluir a ficha propaga para a conta (`excluir-nuvem`) e tira a ficha da campanha; o Desfazer não a devolve | Fica documentado; o jogador adiciona de novo. |
| **Sessão vencida (14 dias) ou login no meio do fluxo** | 401 chama `OP.conta.recarregar()` e a vista mostra o convite para entrar; `op_voltar` devolve à campanha ou ao convite. |
| **Primeira carga com o hash da campanha antes de `/api/eu` responder** | `estado.carregado` e `OP.conta.aoMudar`: a vista mostra "Conferindo a conta…" e se redesenha. |
| **Tabelas ainda não criadas em produção** | `/api/eu` dá `campanhas: false`, as rotas dão 503 com instrução clara, e a limpeza em `apagarFichaNuvem` fica em `try`. Mesclar só depois de rodar o `schema.sql` (LEIA-ME). |
| **Carga do polling** (15 s por pessoa na tela) | Lista leve (só metadados) e `?rev=` por ficha; para fora da vista e com a aba oculta. Fica muito abaixo das leituras do plano gratuito do D1. |
| **Ficha externa generalizada em `js/nuvem.js` quebrar o link de ficha** | `origem` explícita e os testes atuais do link; roteiro manual do link de ficha no passo 9. |
| **Barra em 1024 px com mais um item** | O "Ficha: <nome>" encolhe primeiro; aceite de nenhuma rolagem horizontal em 1024×768 no passo 5. |

---

## Decisões que o usuário pode querer revisar

1. **No celular e no tablet, Campanhas não entrou na navegação inferior.** Os 5 destinos ficaram (Central · Arquivo · Ficha · Rolagens · Ir para) e Campanhas está no Ir para, a 2 toques. No computador está na barra.
2. **"Jogadores veem as fichas uns dos outros" começa desligado.**
3. **Quem já está logado entra na campanha só por abrir o link,** sem um botão "Participar".
4. **O mestre não adiciona fichas,** nem de NPC, e **ninguém edita a ficha de outro** pela campanha. É só leitura, e sem "Salvar uma cópia". *(Mudou depois: o mestre passou a editar as fichas da campanha; veja o README e worker/LEIA-ME.md.)*
5. **A ficha na campanha é a ficha da conta, sempre atualizada, e não uma cópia.** Exige "Salvar minhas fichas na conta" ligado; excluir a ficha da conta tira a ficha da campanha.
6. **Ciclo de vida mínimo:** "Excluir campanha" (mestre, sem Desfazer), "Sair da campanha" (jogador), "Tirar da campanha" (dono ou mestre) e "Gerar link novo". **Remover jogador ficou de fora.**
7. **Banner** só em JPEG reduzido (até 1200×600, 200 mil caracteres), sem recorte manual. Aparece cortado em 5:2 na lista e 4:1 na capa (2:1 no celular).
8. **Limites:** 10 campanhas criadas por conta, 50 participações, 20 jogadores e 30 fichas por campanha.
9. **O cartão mostra o nome do Discord do dono ("Jogador: …") e "Atualizada há …"**, além de nome, retrato e vitais. A tela se atualiza sozinha a cada 15 s.
10. **Lista de campanhas numa grade só, em ordem alfabética,** com o selo MESTRE ou "Mestre: <nome>", sem separar "que eu mestro" de "em que eu jogo".

---

### Critical Files for Implementation
- /home/user/fichas-op/worker/index.js
- /home/user/fichas-op/worker/schema.sql
- /home/user/fichas-op/js/ui-app.js
- /home/user/fichas-op/js/nuvem.js
- /home/user/fichas-op/index.html

Também, nesta ordem de importância: `/home/user/fichas-op/worker/tests/worker.test.mjs`, `/home/user/fichas-op/js/conta.js`, `/home/user/fichas-op/js/ui-fichas.js`, `/home/user/fichas-op/js/ui-nuvem.js`, `/home/user/fichas-op/js/ui-paginas.js`, `/home/user/fichas-op/js/ui-dossie.js`, `/home/user/fichas-op/css/style.css` (Arquivo em ~3237–3625 e ~17215–17293; navegação inferior em ~17553; janelas no bloco 33, ~18270–18515) e `/home/user/fichas-op/css/print.css` (~130–160).