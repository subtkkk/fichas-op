CREATE TABLE IF NOT EXISTS usuarios (
  discord_id    TEXT PRIMARY KEY,
  nome          TEXT NOT NULL,
  avatar        TEXT,
  criado_em     INTEGER NOT NULL,
  ultimo_acesso INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessoes (
  token_hash TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  criado_em  INTEGER NOT NULL,
  expira_em  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessoes_expira ON sessoes (expira_em);

CREATE TABLE IF NOT EXISTS codigos (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  hash            TEXT NOT NULL UNIQUE,
  rotulo          TEXT NOT NULL,
  escopos         TEXT NOT NULL,
  dias            INTEGER NOT NULL,
  para_discord_id TEXT,
  criado_em       INTEGER NOT NULL,
  expira_em       INTEGER NOT NULL,
  usado_por       TEXT,
  usado_em        INTEGER,
  revogado        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS acessos (
  discord_id    TEXT NOT NULL,
  escopo        TEXT NOT NULL,
  expira_em     INTEGER NOT NULL,
  origem_codigo INTEGER,
  PRIMARY KEY (discord_id, escopo)
);

CREATE TABLE IF NOT EXISTS conteudo (
  escopo        TEXT NOT NULL,
  chave         TEXT NOT NULL,
  titulo        TEXT NOT NULL,
  texto         TEXT NOT NULL,
  ordem         INTEGER NOT NULL DEFAULT 0,
  atualizado_em INTEGER NOT NULL,
  PRIMARY KEY (escopo, chave)
);

CREATE TABLE IF NOT EXISTS tentativas (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  discord_id TEXT NOT NULL,
  criado_em  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tentativas ON tentativas (discord_id, criado_em);

CREATE TABLE IF NOT EXISTS fichas_nuvem (
  discord_id     TEXT NOT NULL,
  id             TEXT NOT NULL,
  nome           TEXT NOT NULL,
  classe         TEXT NOT NULL,
  nex            INTEGER NOT NULL DEFAULT 0,
  dados          TEXT NOT NULL,
  rev            INTEGER NOT NULL,
  criado_em      INTEGER NOT NULL,
  atualizado_em  INTEGER NOT NULL,
  atualizado_por TEXT,
  PRIMARY KEY (discord_id, id)
);

CREATE TABLE IF NOT EXISTS links_ficha (
  token      TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  ficha_id   TEXT NOT NULL,
  modo       TEXT NOT NULL,
  criado_em  INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_links_ficha ON links_ficha (discord_id, ficha_id);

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

CREATE TABLE IF NOT EXISTS links_curtos (
  codigo    TEXT PRIMARY KEY,
  tipo      TEXT NOT NULL,
  token     TEXT NOT NULL UNIQUE,
  criado_em INTEGER NOT NULL
);
