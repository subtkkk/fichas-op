/* ==========================================================================
   worker/tests/servidor-local.mjs — servidor SÓ PARA TESTE NO PRÓPRIO COMPUTADOR
   --------------------------------------------------------------------------
   NUNCA publique nem sirva isto em produção. Ele tem logins falsos
   (/dev/entrar/<nome>) que abrem sessão sem o Discord: qualquer pessoa que
   alcançasse este servidor entraria como quem quisesse, inclusive como admin.
   Proteções:
     • fica em worker/, que o .assetsignore tira da publicação, e o Worker de
       verdade (worker/index.js, o "main" do wrangler.jsonc) não importa este arquivo;
     • escuta só em 127.0.0.1 (não aceita conexões de outra máquina);
     • se recusa a subir com NODE_ENV=production.
   O que faz: /api/*, / e os links curtos /f/* e /c/* vão para o Worker de
   verdade, com um SQLite em memória (some ao fechar) e os arquivos do site em
   env.ASSETS; o resto são os arquivos do site, como no Cloudflare.

   Uso:
     node --disable-warning=ExperimentalWarning worker/tests/servidor-local.mjs [--porta 8787]
     e abra http://localhost:8787/dev/entrar/rafa
   ========================================================================== */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import trabalhador from '../index.js';
import { criarBanco } from './d1-sqlite.mjs';

if (process.env.NODE_ENV === 'production') {
  console.error('servidor-local.mjs é só para teste no computador. Não rode com NODE_ENV=production.');
  process.exit(1);
}

const HOST = '127.0.0.1';
const RAIZ = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const indicePorta = process.argv.indexOf('--porta');
const PORTA = indicePorta > -1 ? Number(process.argv[indicePorta + 1]) : 8787;
if (!Number.isInteger(PORTA) || PORTA < 1 || PORTA > 65535) {
  console.error('Porta inválida. Use --porta 8787 (ou outro número de 1 a 65535).');
  process.exit(1);
}

/** Logins de teste (o primeiro é o admin, como ADMIN_DISCORD_ID abaixo). */
const PESSOAS = {
  rafa: { id: '111111111111', nome: 'Rafael Moura' },
  marina: { id: '222222222222', nome: 'Marina' },
  dante: { id: '333333333333', nome: 'Dante' },
  helena: { id: '444444444444', nome: 'Helena Prado' }
};
const SESSAO_SEGUNDOS = 14 * 86400;

const env = {
  DB: criarBanco(),
  SEGREDO: 'local',
  DISCORD_CLIENT_ID: 'local',
  DISCORD_CLIENT_SECRET: 'local',
  ADMIN_DISCORD_ID: PESSOAS.rafa.id
};

/* ---------- Arquivos estáticos (respeitando o .assetsignore, como na publicação) ---------- */

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

const IGNORADOS = readFileSync(path.join(RAIZ, '.assetsignore'), 'utf8').split('\n')
  .map(function (l) { return l.trim(); }).filter(function (l) { return l && !l.startsWith('#'); });

function ignorado(relativo) {
  const partes = relativo.split('/');
  return partes.some(function (p) { return p.startsWith('.'); }) || IGNORADOS.some(function (regra) {
    if (regra.startsWith('*.')) return relativo.endsWith(regra.slice(1));
    return partes[0] === regra || relativo === regra;
  });
}

/** Lê um arquivo do site com as regras da publicação (raiz, .assetsignore, "" → index.html): { status, tipo, corpo }. */
async function lerArquivoDoSite(caminhoUrl) {
  const naoAchado = { status: 404, tipo: 'text/plain; charset=utf-8', corpo: 'Não encontrado.' };
  let relativo;
  try { relativo = decodeURIComponent(caminhoUrl).replace(/^\/+/, ''); } catch (e) { relativo = null; }
  if (relativo === '') relativo = 'index.html';
  const absoluto = relativo === null ? null : path.resolve(RAIZ, relativo);
  // Nada fora da raiz do site nem o que não é publicado
  if (!absoluto || !absoluto.startsWith(RAIZ + path.sep) || ignorado(path.relative(RAIZ, absoluto).split(path.sep).join('/'))) return naoAchado;
  try {
    const info = await stat(absoluto);
    if (!info.isFile()) throw new Error('não é arquivo');
    return { status: 200, tipo: TIPOS[path.extname(absoluto).toLowerCase()] || 'application/octet-stream', corpo: await readFile(absoluto) };
  } catch (e) {
    return naoAchado;
  }
}

async function servirArquivo(caminhoUrl, res) {
  const a = await lerArquivoDoSite(caminhoUrl);
  res.writeHead(a.status, a.status === 200 ? { 'content-type': a.tipo, 'cache-control': 'no-store' } : { 'content-type': a.tipo });
  res.end(a.corpo);
}

// Os arquivos do site também para o Worker (env.ASSETS), como no Cloudflare
env.ASSETS = {
  async fetch(entrada) {
    const url = new URL(typeof entrada === 'string' ? entrada : entrada.url);
    const a = await lerArquivoDoSite(url.pathname);
    return new Response(a.corpo, { status: a.status, headers: { 'content-type': a.tipo, 'cache-control': 'no-store' } });
  }
};

/* ---------- Login de teste (só aqui; o Worker não tem nada disso) ---------- */

function sha256(texto) {
  return createHash('sha256').update(texto).digest('hex');
}

/** Cria a pessoa e a sessão no banco (só o hash do token, como o Worker) e devolve o cookie. */
async function entrarComo(apelido) {
  const pessoa = PESSOAS[apelido];
  const t = Math.floor(Date.now() / 1000);
  await env.DB.prepare(
    'INSERT INTO usuarios (discord_id, nome, avatar, criado_em, ultimo_acesso) VALUES (?, ?, NULL, ?, ?) ' +
    'ON CONFLICT(discord_id) DO UPDATE SET ultimo_acesso = excluded.ultimo_acesso'
  ).bind(pessoa.id, pessoa.nome, t, t).run();
  const token = randomBytes(32).toString('hex');
  await env.DB.prepare('INSERT INTO sessoes (token_hash, discord_id, criado_em, expira_em) VALUES (?, ?, ?, ?)')
    .bind(sha256(token), pessoa.id, t, t + SESSAO_SEGUNDOS).run();
  return '__Host-sessao=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + SESSAO_SEGUNDOS;
}

function paginaDeLogin() {
  const itens = Object.keys(PESSOAS).map(function (a) {
    return '<li><a href="/dev/entrar/' + a + '?volta">' + PESSOAS[a].nome + '</a></li>';
  }).join('');
  return '<!doctype html><meta charset="utf-8"><title>Login de teste</title>' +
    '<p>Servidor local de teste: o Discord não é usado. Entrar como:</p><ul>' + itens + '</ul>';
}

/* ---------- Ponte node:http → fetch do Worker ---------- */

async function lerCorpo(req) {
  const partes = [];
  for await (const parte of req) partes.push(parte);
  return Buffer.concat(partes);
}

async function chamarWorker(req, res, url) {
  const cabecalhos = new Headers();
  Object.entries(req.headers).forEach(function ([k, v]) {
    if (Array.isArray(v)) v.forEach(function (x) { cabecalhos.append(k, x); });
    else if (v !== undefined) cabecalhos.set(k, v);
  });
  const temCorpo = req.method !== 'GET' && req.method !== 'HEAD';
  const pedido = new Request(url, { method: req.method, headers: cabecalhos, body: temCorpo ? await lerCorpo(req) : undefined, redirect: 'manual' });
  const r = await trabalhador.fetch(pedido, env);
  const saida = {};
  r.headers.forEach(function (v, k) { if (k !== 'set-cookie') saida[k] = v; });
  const cookies = r.headers.getSetCookie();
  if (cookies.length) saida['set-cookie'] = cookies;
  res.writeHead(r.status, saida);
  res.end(Buffer.from(await r.arrayBuffer()));
}

const servidor = createServer(async function (req, res) {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || HOST + ':' + PORTA));
    const caminho = url.pathname;

    const login = caminho.match(/^\/dev\/entrar\/([a-z]+)\/?$/);
    if (req.method === 'GET' && login) {
      if (!PESSOAS[login[1]]) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end('Pessoa de teste desconhecida. Use: ' + Object.keys(PESSOAS).join(', '));
      }
      // ?volta imita a volta do Discord (/?conta=ok), que devolve ao endereço guardado em op_voltar
      const destino = url.searchParams.has('volta') ? '/?conta=ok' : '/#/campanhas';
      res.writeHead(302, { location: destino, 'set-cookie': await entrarComo(login[1]), 'cache-control': 'no-store' });
      return res.end();
    }
    // "Entrar com o Discord" no site cai aqui, em vez de ir ao Discord
    if (req.method === 'GET' && caminho.replace(/\/+$/, '') === '/api/auth/discord') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(paginaDeLogin());
    }
    // Como o run_worker_first do wrangler.jsonc: /api/*, a página inicial e os links curtos (/f/*, /c/*) vão ao Worker
    if (caminho.startsWith('/api/') || caminho === '/' || /^\/[fc]\//.test(caminho)) return await chamarWorker(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
      return res.end('Método não permitido.');
    }
    return await servirArquivo(caminho, res);
  } catch (e) {
    console.error('Erro no servidor local:', e);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Erro interno.');
  }
});

servidor.listen(PORTA, HOST, function () {
  console.log('Servidor local de TESTE (nunca use em produção): http://localhost:' + PORTA);
  console.log('Entrar como: ' + Object.keys(PESSOAS).map(function (a) { return 'http://localhost:' + PORTA + '/dev/entrar/' + a; }).join('  '));
  console.log('O banco é em memória: tudo some ao fechar (Ctrl+C).');
});
