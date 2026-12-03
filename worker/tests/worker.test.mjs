// Rode com: node --test worker/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import trabalhador from '../index.js';
import { gerarCodigo, normalizarCodigo, gerarCodigoCurto, escaparHtml, textoCurto, SITE_NOME, TEXTO_SITE } from '../index.js';
import { criarBanco } from './d1-sqlite.mjs';
import { readFileSync } from 'node:fs';

const ORIGEM = 'https://fichas.exemplo.workers.dev';
const ADMIN = '111111111111';
const JOGADOR = '222222222222';
const OUTRO = '333333333333';

function ambiente(extras) {
  const banco = criarBanco();
  const env = Object.assign({
    DB: banco, SEGREDO: 'segredo-de-teste', DISCORD_CLIENT_ID: 'cliente', DISCORD_CLIENT_SECRET: 'cliente-segredo',
    ADMIN_DISCORD_ID: ADMIN, relogio: () => 1000000
  }, extras);
  env.agora = (s) => { env.relogio = () => s; };
  return env;
}

async function chamar(env, metodo, caminho, opcoes) {
  const o = opcoes || {};
  const cabecalhos = new Headers(o.cabecalhos || {});
  if (o.cookie) cabecalhos.set('cookie', o.cookie);
  if (metodo !== 'GET') cabecalhos.set('origin', o.origem === undefined ? ORIGEM : o.origem);
  const corpo = o.json ? JSON.stringify(o.json) : undefined;
  if (corpo) cabecalhos.set('content-type', 'application/json');
  return trabalhador.fetch(new Request(ORIGEM + caminho, { method: metodo, headers: cabecalhos, body: corpo, redirect: 'manual' }), env);
}

async function entrar(env, discordId, nome) {
  const t = env.relogio();
  await env.DB.prepare('INSERT OR REPLACE INTO usuarios (discord_id, nome, avatar, criado_em, ultimo_acesso) VALUES (?, ?, NULL, ?, ?)').bind(discordId, nome, t, t).run();
  // abre a sessão pelo caminho real do OAuth, com o Discord simulado
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes('/oauth2/token')) return new Response(JSON.stringify({ access_token: 'x' }), { status: 200 });
    return new Response(JSON.stringify({ id: discordId, username: nome, global_name: nome, avatar: null }), { status: 200 });
  };
  try {
    const r = await chamar(env, 'GET', '/api/auth/discord/retorno?code=abc&state=EST', { cookie: '__Host-estado=EST' });
    assert.equal(r.status, 302);
    const sessao = r.headers.getSetCookie().find((c) => c.startsWith('__Host-sessao=') && !c.includes('Max-Age=0'));
    return sessao.split(';')[0];
  } finally {
    globalThis.fetch = original;
  }
}

test('código: formato, alfabeto sem ambíguos e normalização', () => {
  const c = gerarCodigo();
  assert.match(c, /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
  assert.equal(normalizarCodigo(' ab12-cd34 ef56 '), 'AB12CD34EF56');
  const varios = new Set(Array.from({ length: 200 }, gerarCodigo));
  assert.equal(varios.size, 200);
});

test('rotas de /api exigem login e a origem do próprio site para mudar algo', async () => {
  const env = ambiente();
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades')).status, 401);
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { json: { codigo: 'x' }, origem: 'https://mal.exemplo' })).status, 403);
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { json: { codigo: 'x' }, origem: null })).status, 403);
  const eu = await (await chamar(env, 'GET', '/api/eu')).json();
  assert.deepEqual(eu, { configurado: true, conectado: false });
});

test('login: o estado do cookie precisa bater e a sessão guarda só o hash', async () => {
  const env = ambiente();
  const ruim = await chamar(env, 'GET', '/api/auth/discord/retorno?code=abc&state=OUTRO', { cookie: '__Host-estado=EST' });
  assert.equal(ruim.status, 400);
  const inicio = await chamar(env, 'GET', '/api/auth/discord');
  assert.equal(inicio.status, 302);
  const destino = new URL(inicio.headers.get('location'));
  assert.equal(destino.searchParams.get('redirect_uri'), ORIGEM + '/api/auth/discord/retorno');
  assert.equal(destino.searchParams.get('scope'), 'identify');
  assert.match(inicio.headers.get('set-cookie'), /^__Host-estado=[0-9a-f]{32}; .*HttpOnly; Secure; SameSite=Lax/);

  const cookie = await entrar(env, JOGADOR, 'Marina');
  const token = cookie.split('=')[1];
  const linha = env.DB.bruto.prepare('SELECT token_hash FROM sessoes').get();
  assert.notEqual(linha.token_hash, token);
  assert.equal(linha.token_hash.length, 64);
  const eu = await (await chamar(env, 'GET', '/api/eu', { cookie })).json();
  assert.equal(eu.conectado, true);
  assert.equal(eu.usuario.nome, 'Marina');
  assert.equal(eu.admin, false);
});

test('sair apaga a sessão; sessão vencida não vale', async () => {
  const env = ambiente();
  const cookie = await entrar(env, JOGADOR, 'Marina');
  env.agora(1000000 + 15 * 86400);
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie })).status, 401);
  env.agora(1000000);
  assert.equal((await chamar(env, 'GET', '/api/eu', { cookie })).status, 200);
  assert.equal((await chamar(env, 'POST', '/api/sair', { cookie })).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie })).status, 401);
});

test('admin: só o admin cria códigos, publica conteúdo e vê listas', async () => {
  const env = ambiente();
  const jogador = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'POST', '/api/admin/codigos', { cookie: jogador, json: { rotulo: 'x', escopos: ['habilidades'] } })).status, 403);
  assert.equal((await chamar(env, 'GET', '/api/admin/codigos', { cookie: jogador })).status, 403);
  assert.equal((await chamar(env, 'PUT', '/api/admin/conteudo/habilidades', { cookie: jogador, json: { itens: [] } })).status, 403);
  const admin = await entrar(env, ADMIN, 'Dono');
  assert.equal((await chamar(env, 'GET', '/api/admin/codigos', { cookie: admin })).status, 200);
  const ruim = await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json: { rotulo: 'x', escopos: ['Habilidades!'] } });
  assert.equal(ruim.status, 400);
  const semRotulo = await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json: { rotulo: ' ', escopos: ['habilidades'] } });
  assert.equal(semRotulo.status, 400);
  const diasRuins = await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json: { rotulo: 'x', escopos: ['habilidades'], dias: 9999 } });
  assert.equal(diasRuins.status, 400);
});

async function publicar(env, admin, escopo, itens) {
  const r = await chamar(env, 'PUT', '/api/admin/conteudo/' + escopo, { cookie: admin, json: { itens } });
  assert.equal(r.status, 200);
}

test('fluxo completo: código de uso único libera o conteúdo por X dias e depois vence', async () => {
  const env = ambiente();
  const admin = await entrar(env, ADMIN, 'Dono');
  const jogador = await entrar(env, JOGADOR, 'Marina');
  await publicar(env, admin, 'habilidades', [{ chave: 'a1', titulo: 'Texto A', texto: 'Conteúdo integral A' }, { chave: 'a2', titulo: 'Texto B', texto: 'Conteúdo B', ordem: -1 }]);

  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: jogador })).status, 403);

  const criado = await (await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json: { rotulo: 'Marina', escopos: ['habilidades'], dias: 10, validadeHoras: 24 } })).json();
  assert.match(criado.codigo, /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  // no banco só existe o hash, nunca o código
  const gravado = JSON.stringify(env.DB.bruto.prepare('SELECT * FROM codigos').all());
  assert.ok(!gravado.includes(normalizarCodigo(criado.codigo)));

  const resgate = await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: criado.codigo.toLowerCase().replace(/-/g, ' ') } });
  assert.equal(resgate.status, 200);
  const lido = await (await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: jogador })).json();
  assert.deepEqual(lido.itens.map((i) => i.chave), ['a2', 'a1']); // respeita a ordem
  assert.equal(lido.expira_em, 1000000 + 10 * 86400);

  // uso único: o mesmo código não serve de novo, nem para outra pessoa
  const outro = await entrar(env, OUTRO, 'Rafa');
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: criado.codigo } })).status, 400);
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: outro, json: { codigo: criado.codigo } })).status, 400);
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: outro })).status, 403);

  // vence depois de X dias
  env.agora(1000000 + 10 * 86400 + 1);
  const jogador2 = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: jogador2 })).status, 403);
});

test('renovar soma aos dias que sobram; código vencido, revogado ou de outra pessoa não vale', async () => {
  const env = ambiente();
  const admin = await entrar(env, ADMIN, 'Dono');
  const jogador = await entrar(env, JOGADOR, 'Marina');
  const novo = async (json) => (await (await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json })).json());

  const c1 = await novo({ rotulo: 'm', escopos: ['habilidades'], dias: 10 });
  await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: c1.codigo } });
  const c2 = await novo({ rotulo: 'm2', escopos: ['habilidades'], dias: 5 });
  const r2 = await (await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: c2.codigo } })).json();
  assert.equal(r2.acessos[0].expira_em, 1000000 + 15 * 86400);

  const c3 = await novo({ rotulo: 'revogado', escopos: ['habilidades'], validadeHoras: 24 });
  await chamar(env, 'POST', '/api/admin/codigos/' + c3.id + '/revogar', { cookie: admin });
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: c3.codigo } })).status, 400);

  const c4 = await novo({ rotulo: 'vence', escopos: ['habilidades'], validadeHoras: 1 });
  env.agora(1000000 + 3601);
  const jog = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jog, json: { codigo: c4.codigo } })).status, 400);

  env.agora(1000000);
  const c5 = await novo({ rotulo: 'só do Rafa', escopos: ['habilidades'], paraDiscordId: OUTRO });
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: c5.codigo } })).status, 400);
  const rafa = await entrar(env, OUTRO, 'Rafa');
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: rafa, json: { codigo: c5.codigo } })).status, 200);
});

test('revogar o acesso tira o conteúdo na hora; o admin sempre lê', async () => {
  const env = ambiente();
  const admin = await entrar(env, ADMIN, 'Dono');
  const jogador = await entrar(env, JOGADOR, 'Marina');
  await publicar(env, admin, 'habilidades', [{ chave: 'a1', titulo: 'A', texto: 'texto' }]);
  const c = await (await chamar(env, 'POST', '/api/admin/codigos', { cookie: admin, json: { rotulo: 'm', escopos: ['habilidades'] } })).json();
  await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: c.codigo } });
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: jogador })).status, 200);
  const lista = await (await chamar(env, 'GET', '/api/admin/acessos', { cookie: admin })).json();
  assert.equal(lista.acessos.length, 1);
  await chamar(env, 'POST', '/api/admin/acessos/revogar', { cookie: admin, json: { discordId: JOGADOR, escopo: 'habilidades' } });
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: jogador })).status, 403);
  assert.equal((await chamar(env, 'GET', '/api/conteudo/habilidades', { cookie: admin })).status, 200);
});

test('limite de tentativas de resgate por hora', async () => {
  const env = ambiente();
  const jogador = await entrar(env, JOGADOR, 'Marina');
  for (let i = 0; i < 8; i++) {
    assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: 'AAAA-AAAA-AAAA' } })).status, 400);
  }
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador, json: { codigo: 'AAAA-AAAA-AAAA' } })).status, 429);
  env.agora(1000000 + 3601);
  const jogador2 = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'POST', '/api/resgatar', { cookie: jogador2, json: { codigo: 'AAAA-AAAA-AAAA' } })).status, 400);
});

test('publicar conteúdo valida itens e escopo', async () => {
  const env = ambiente();
  const admin = await entrar(env, ADMIN, 'Dono');
  const p = (escopo, itens) => chamar(env, 'PUT', '/api/admin/conteudo/' + escopo, { cookie: admin, json: { itens } });
  assert.equal((await p('Maiúsculo', [])).status, 400);
  assert.equal((await p('ok', [{ chave: 'a', titulo: 'T', texto: 'x' }, { chave: 'a', titulo: 'T', texto: 'y' }])).status, 400);
  assert.equal((await p('ok', [{ chave: 'a b', titulo: 'T', texto: 'x' }])).status, 400);
  assert.equal((await p('ok', [{ chave: 'a', titulo: 'T', texto: 'x'.repeat(100001) }])).status, 400);
  assert.equal((await p('ok', [{ chave: 'a', titulo: 'T', texto: 'x' }])).status, 200);
  assert.equal((await p('ok', [{ chave: 'b', titulo: 'T2', texto: 'y' }])).status, 200); // substitui o anterior
  const lido = await (await chamar(env, 'GET', '/api/conteudo/ok', { cookie: admin })).json();
  assert.deepEqual(lido.itens.map((i) => i.chave), ['b']);
});

test('apagar conteúdo: só o administrador, só aquele nome, e o acesso concedido continua', async () => {
  const env = ambiente();
  const admin = await entrar(env, ADMIN, 'Dono');
  const jogador = await entrar(env, JOGADOR, 'Rita');
  const p = (escopo, chave) => chamar(env, 'PUT', '/api/admin/conteudo/' + escopo, { cookie: admin, json: { itens: [{ chave, titulo: 'T', texto: 'x' }] } });
  await p('um', 'a');
  await p('dois', 'b');
  assert.equal((await chamar(env, 'DELETE', '/api/admin/conteudo/um', { cookie: jogador })).status, 403);
  assert.equal((await chamar(env, 'DELETE', '/api/admin/conteudo/Maiúsculo', { cookie: admin })).status, 400);
  const r = await chamar(env, 'DELETE', '/api/admin/conteudo/um', { cookie: admin });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).apagados, 1);
  const lista = await (await chamar(env, 'GET', '/api/admin/conteudo', { cookie: admin })).json();
  assert.deepEqual(lista.escopos.map((e) => e.escopo), ['dois']);
  assert.equal((await (await chamar(env, 'GET', '/api/conteudo/um', { cookie: admin })).json()).itens.length, 0);
});

test('sem configuração, a API avisa em vez de quebrar; fora de /api vão os arquivos estáticos', async () => {
  const semId = ambiente({ DISCORD_CLIENT_ID: '' });
  assert.equal((await chamar(semId, 'GET', '/api/auth/discord')).status, 503);
  assert.deepEqual(await (await chamar(semId, 'GET', '/api/eu')).json(), { configurado: false, conectado: false });
  const semBanco = ambiente({ DB: undefined });
  assert.equal((await chamar(semBanco, 'GET', '/api/eu')).status, 503);
  const estaticos = ambiente({ ASSETS: { fetch: async () => new Response('pagina') } });
  assert.equal(await (await chamar(estaticos, 'GET', '/index.html')).text(), 'pagina');
  assert.equal(await (await chamar(estaticos, 'GET', '/f')).text(), 'pagina');
});

/* ---------- Fichas na nuvem e link de compartilhamento ---------- */

const FICHA = { identificacao: { nome: 'Marina Lopes', classe: 'ocultista', nex: 35 }, recursos: { pv: { atual: 10 } } };

test('nuvem: salvar, listar, ler e apagar a própria ficha (com controle de versão)', async () => {
  const env = ambiente();
  const jogador = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'GET', '/api/fichas')).status, 401);
  const eu = await (await chamar(env, 'GET', '/api/eu', { cookie: jogador })).json();
  assert.equal(eu.nuvem, true);

  const nova = await chamar(env, 'PUT', '/api/fichas/ficha-1', { cookie: jogador, json: { dados: FICHA, baseRev: 0 } });
  assert.equal(nova.status, 200);
  assert.equal((await nova.json()).rev, 1);
  const lista = await (await chamar(env, 'GET', '/api/fichas', { cookie: jogador })).json();
  assert.deepEqual(lista.fichas.map((f) => [f.id, f.nome, f.classe, f.nex, f.rev, f.link]), [['ficha-1', 'Marina Lopes', 'ocultista', 35, 1, null]]);
  assert.equal(lista.limite, 50);

  const lida = await (await chamar(env, 'GET', '/api/fichas/ficha-1', { cookie: jogador })).json();
  assert.deepEqual(lida.dados, FICHA);

  const v2 = await chamar(env, 'PUT', '/api/fichas/ficha-1', { cookie: jogador, json: { dados: Object.assign({}, FICHA, { identificacao: { nome: 'Marina 2', classe: 'ocultista', nex: 40 } }), baseRev: 1 } });
  assert.equal((await v2.json()).rev, 2);

  // versão velha: 409 com a versão atual, sem gravar
  const velha = await chamar(env, 'PUT', '/api/fichas/ficha-1', { cookie: jogador, json: { dados: FICHA, baseRev: 1 } });
  assert.equal(velha.status, 409);
  const corpoVelha = await velha.json();
  assert.equal(corpoVelha.conflito, true);
  assert.equal(corpoVelha.rev, 2);
  assert.equal((await (await chamar(env, 'GET', '/api/fichas', { cookie: jogador })).json()).fichas[0].nome, 'Marina 2');
  // ficha nova com baseRev diferente de 0 num id que não existe: avisa que foi apagada
  const fantasma = await chamar(env, 'PUT', '/api/fichas/outra', { cookie: jogador, json: { dados: FICHA, baseRev: 3 } });
  assert.equal(fantasma.status, 409);
  assert.equal((await fantasma.json()).apagada, true);

  assert.equal((await chamar(env, 'DELETE', '/api/fichas/ficha-1', { cookie: jogador })).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/fichas/ficha-1', { cookie: jogador })).status, 404);
});

test('nuvem: cada conta só vê e mexe nas próprias fichas; confere id, formato, tamanho e limite', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  const outro = await entrar(env, OUTRO, 'Outro');
  await chamar(env, 'PUT', '/api/fichas/f1', { cookie: marina, json: { dados: FICHA, baseRev: 0 } });
  assert.equal((await chamar(env, 'GET', '/api/fichas/f1', { cookie: outro })).status, 404);
  assert.deepEqual((await (await chamar(env, 'GET', '/api/fichas', { cookie: outro })).json()).fichas, []);
  // o mesmo id em outra conta é outra ficha
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1', { cookie: outro, json: { dados: FICHA, baseRev: 0 } })).status, 200);
  await chamar(env, 'DELETE', '/api/fichas/f1', { cookie: outro });
  assert.equal((await chamar(env, 'GET', '/api/fichas/f1', { cookie: marina })).status, 200);

  assert.equal((await chamar(env, 'PUT', '/api/fichas/' + 'x'.repeat(65), { cookie: marina, json: { dados: FICHA } })).status, 400);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/ok', { cookie: marina, json: { dados: [1] } })).status, 400);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/ok', { cookie: marina, json: { dados: FICHA, baseRev: -1 } })).status, 400);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/ok', { cookie: marina, json: { dados: { lixo: 'x'.repeat(1600000) } } })).status, 413);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/ok', { cookie: marina, origem: 'https://mal.exemplo', json: { dados: FICHA } })).status, 403);

  for (let i = 0; i < 49; i++) assert.equal((await chamar(env, 'PUT', '/api/fichas/lote' + i, { cookie: marina, json: { dados: FICHA, baseRev: 0 } })).status, 200);
  const cheio = await chamar(env, 'PUT', '/api/fichas/passou', { cookie: marina, json: { dados: FICHA, baseRev: 0 } });
  assert.equal(cheio.status, 403);
  // atualizar uma que já existe continua valendo com a conta cheia
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1', { cookie: marina, json: { dados: FICHA, baseRev: 1 } })).status, 200);
});

test('link: só ver (sem login), trocar o modo, gerar link novo e parar de compartilhar', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } })).status, 404); // ainda não está na nuvem
  await chamar(env, 'PUT', '/api/fichas/f1', { cookie: marina, json: { dados: FICHA, baseRev: 0 } });
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'qualquer' } })).status, 400);
  assert.deepEqual((await (await chamar(env, 'GET', '/api/fichas/f1/link', { cookie: marina })).json()).link, null);

  const criado = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } })).json()).link;
  assert.match(criado.token, /^[0-9a-f]{48}$/);
  assert.equal(criado.modo, 'ver');

  // qualquer pessoa, sem login, vê; não vê o id do dono; o cabeçalho impede cache
  const publico = await chamar(env, 'GET', '/api/link/' + criado.token);
  assert.equal(publico.status, 200);
  assert.equal(publico.headers.get('cache-control'), 'no-store');
  const corpo = await publico.json();
  assert.equal(corpo.modo, 'ver');
  assert.equal(corpo.dono, 'Marina');
  assert.equal(corpo.seu, false);
  assert.deepEqual(corpo.dados, FICHA);
  assert.equal(JSON.stringify(corpo).includes(JOGADOR), false);
  // com rev igual: só avisa que nada mudou
  const igual = await (await chamar(env, 'GET', '/api/link/' + criado.token + '?rev=' + corpo.rev)).json();
  assert.equal(igual.igual, true);
  assert.equal(igual.dados, undefined);
  // o dono reconhece o próprio link
  assert.equal((await (await chamar(env, 'GET', '/api/link/' + criado.token, { cookie: marina })).json()).seu, true);

  // só ver: ninguém grava, nem logado
  const outro = await entrar(env, OUTRO, 'Outro');
  assert.equal((await chamar(env, 'PUT', '/api/link/' + criado.token, { cookie: outro, json: { dados: FICHA, baseRev: 1 } })).status, 403);

  // trocar o modo mantém o token; "novo" troca o token e o antigo morre
  const editar = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'editar' } })).json()).link;
  assert.equal(editar.token, criado.token);
  assert.equal(editar.modo, 'editar');
  const novo = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'editar', novo: true } })).json()).link;
  assert.notEqual(novo.token, criado.token);
  assert.equal((await chamar(env, 'GET', '/api/link/' + criado.token)).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/link/' + novo.token)).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/link/curto')).status, 404);

  // parar de compartilhar; apagar a ficha também derruba o link
  assert.equal((await chamar(env, 'DELETE', '/api/fichas/f1/link', { cookie: marina })).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/link/' + novo.token)).status, 404);
  const de_novo = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } })).json()).link;
  await chamar(env, 'DELETE', '/api/fichas/f1', { cookie: marina });
  assert.equal((await chamar(env, 'GET', '/api/link/' + de_novo.token)).status, 404);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM links_ficha').get().n, 0);
});

test('link: editar exige login, grava na ficha do dono com controle de versão e mostra a lista do dono com o link', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  const editor = await entrar(env, OUTRO, 'Editor');
  await chamar(env, 'PUT', '/api/fichas/f1', { cookie: marina, json: { dados: FICHA, baseRev: 0 } });
  const { token } = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'editar' } })).json()).link;
  assert.equal((await (await chamar(env, 'GET', '/api/fichas', { cookie: marina })).json()).fichas[0].link, 'editar');

  assert.equal((await chamar(env, 'PUT', '/api/link/' + token, { json: { dados: FICHA, baseRev: 1 } })).status, 401); // sem login
  assert.equal((await chamar(env, 'PUT', '/api/link/' + token, { cookie: editor, origem: 'https://mal.exemplo', json: { dados: FICHA, baseRev: 1 } })).status, 403);

  const editada = Object.assign({}, FICHA, { recursos: { pv: { atual: 3 } } });
  const ok = await chamar(env, 'PUT', '/api/link/' + token, { cookie: editor, json: { dados: editada, baseRev: 1 } });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).rev, 2);
  const naNuvem = await (await chamar(env, 'GET', '/api/fichas/f1', { cookie: marina })).json();
  assert.equal(naNuvem.rev, 2);
  assert.equal(naNuvem.dados.recursos.pv.atual, 3);
  assert.equal(env.DB.bruto.prepare('SELECT atualizado_por FROM fichas_nuvem').get().atualizado_por, OUTRO);

  // o editor com versão velha leva 409; o dono também (a ficha mudou por link)
  assert.equal((await chamar(env, 'PUT', '/api/link/' + token, { cookie: editor, json: { dados: FICHA, baseRev: 1 } })).status, 409);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1', { cookie: marina, json: { dados: FICHA, baseRev: 1 } })).status, 409);
  // o editor não consegue ler nem apagar a ficha pela rota da conta
  assert.equal((await chamar(env, 'GET', '/api/fichas/f1', { cookie: editor })).status, 404);
  assert.equal((await chamar(env, 'DELETE', '/api/fichas/f1', { cookie: editor })).status, 200); // apaga a "dele" (inexistente): nada acontece
  assert.equal((await chamar(env, 'GET', '/api/fichas/f1', { cookie: marina })).status, 200);
});

test('nuvem sem as tabelas novas: a API avisa que falta rodar o schema (e /api/eu diz nuvem: false)', async () => {
  const env = ambiente();
  env.DB.bruto.exec('DROP TABLE fichas_nuvem; DROP TABLE links_ficha;');
  const jogador = await entrar(env, JOGADOR, 'Marina');
  assert.equal((await (await chamar(env, 'GET', '/api/eu', { cookie: jogador })).json()).nuvem, false);
  const r = await chamar(env, 'GET', '/api/fichas', { cookie: jogador });
  assert.equal(r.status, 503);
  assert.match((await r.json()).erro, /schema\.sql/);
});

/* ---------- Campanhas ---------- */

const MESTRE = ADMIN;
const TERCEIRO = '444444444444';
const BANNER = 'data:image/jpeg;base64,/9j/4AAQ';
const IDS = [MESTRE, JOGADOR, OUTRO, TERCEIRO];

/** Nenhum discord_id de teste aparece no corpo. */
function semDiscordId(corpo) {
  const texto = JSON.stringify(corpo);
  IDS.forEach((id) => assert.equal(texto.includes(id), false, 'a resposta expôs um discord_id'));
}

async function json(r) {
  return { status: r.status, corpo: await r.json() };
}

async function criarCampanhaTeste(env, cookie, campos) {
  const r = await json(await chamar(env, 'POST', '/api/campanhas', { cookie, json: Object.assign({ nome: 'A Ordem do Farol' }, campos) }));
  assert.equal(r.status, 200, JSON.stringify(r.corpo));
  return r.corpo;
}

/** Mestre com uma campanha; Marina (JOGADOR) e Dante (OUTRO) entram pelo convite; Helena (TERCEIRO) fica de fora. */
async function mesa(env) {
  const mestre = await entrar(env, MESTRE, 'Rafael Moura');
  const marina = await entrar(env, JOGADOR, 'Marina');
  const dante = await entrar(env, OUTRO, 'Dante');
  const fora = await entrar(env, TERCEIRO, 'Helena');
  const criada = await criarCampanhaTeste(env, mestre, { descricao: 'Sessões às sextas.', banner: BANNER });
  const id = criada.campanha.id;
  assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: marina })).status, 200);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: dante })).status, 200);
  return { mestre, marina, dante, fora, id, convite: criada.convite };
}

test('campanhas: toda rota exige login (menos a prévia do convite); /api/eu diz campanhas: true', async () => {
  const env = ambiente();
  const { id, convite, marina } = await mesa(env);
  const rotas = [
    ['GET', '/api/campanhas'], ['POST', '/api/campanhas'],
    ['GET', '/api/campanhas/' + id], ['PATCH', '/api/campanhas/' + id], ['DELETE', '/api/campanhas/' + id],
    ['POST', '/api/campanhas/' + id + '/convite'], ['POST', '/api/campanhas/' + id + '/sair'],
    ['GET', '/api/campanhas/' + id + '/fichas'], ['POST', '/api/campanhas/' + id + '/fichas'],
    ['GET', '/api/campanhas/' + id + '/fichas/1'], ['PUT', '/api/campanhas/' + id + '/fichas/1'], ['DELETE', '/api/campanhas/' + id + '/fichas/1'],
    ['POST', '/api/convites/' + convite]
  ];
  for (const [metodo, caminho] of rotas) {
    assert.equal((await chamar(env, metodo, caminho, { json: metodo === 'GET' || metodo === 'DELETE' ? undefined : {} })).status, 401, metodo + ' ' + caminho);
  }
  assert.equal((await chamar(env, 'GET', '/api/convites/' + convite)).status, 200);
  const eu = await (await chamar(env, 'GET', '/api/eu', { cookie: marina })).json();
  assert.equal(eu.campanhas, true);
  assert.deepEqual(await (await chamar(env, 'GET', '/api/eu')).json(), { configurado: true, conectado: false });
});

test('campanhas: criar valida nome, descrição, banner, tamanho e o limite de 10', async () => {
  const env = ambiente();
  const mestre = await entrar(env, MESTRE, 'Rafael Moura');
  const criar = (corpo, extras) => chamar(env, 'POST', '/api/campanhas', Object.assign({ cookie: mestre, json: corpo }, extras));
  assert.equal((await criar({ nome: '' })).status, 400);
  assert.equal((await criar({ nome: '   \n\t ' })).status, 400);
  assert.equal((await criar({})).status, 400);
  assert.equal((await criar({ nome: 42 })).status, 400);
  assert.equal((await criar({ nome: ['x'] })).status, 400);
  assert.equal((await criar({ nome: 'x'.repeat(81) })).status, 400);
  assert.equal((await criar({ nome: 'ok', descricao: 'x'.repeat(2001) })).status, 400);
  assert.equal((await criar({ nome: 'ok', descricao: { a: 1 } })).status, 400);
  for (const banner of [
    'data:image/png;base64,iVBORw0KGgo=', 'data:image/svg+xml;base64,PHN2Zz4=', 'javascript:alert(1)',
    'data:image/jpeg;base64,' + 'A'.repeat(200001 - 23), 'data:image/jpeg;base64,abc"onerror=x', 'http://exemplo.com/a.jpg', 7
  ]) {
    assert.equal((await criar({ nome: 'ok', banner })).status, 400, String(banner).slice(0, 30));
  }
  // corpo grande: 413 pelo content-length e pelo texto lido
  assert.equal((await criar({ nome: 'ok', descricao: 'x'.repeat(300001) })).status, 413);
  const grandeSemTamanho = new Request(ORIGEM + '/api/campanhas', {
    method: 'POST', headers: { cookie: mestre, origin: ORIGEM },
    body: new ReadableStream({ start(c) { for (let i = 0; i < 40; i++) c.enqueue(new TextEncoder().encode('x'.repeat(10000))); c.close(); } }),
    duplex: 'half'
  });
  assert.equal((await trabalhador.fetch(grandeSemTamanho, env)).status, 413);
  // JSON inválido ou que não é objeto
  for (const bruto of ['{nome:', 'null', '[1]', '"texto"', '']) {
    const r = await chamar(env, 'POST', '/api/campanhas', { cookie: mestre, cabecalhos: { 'content-type': 'application/json' } });
    assert.equal(r.status, 400);
    const r2 = await trabalhador.fetch(new Request(ORIGEM + '/api/campanhas', { method: 'POST', headers: { cookie: mestre, origin: ORIGEM }, body: bruto || undefined }), env);
    assert.equal(r2.status, 400, bruto);
  }
  // outra origem
  assert.equal((await criar({ nome: 'ok' }, { origem: 'https://mal.exemplo' })).status, 403);

  // nome normalizado; descrição com CRLF vira LF
  const ok = await criarCampanhaTeste(env, mestre, { nome: '  A   Ordem\tdo  Farol ', descricao: 'linha 1\r\nlinha 2', banner: BANNER });
  assert.equal(ok.campanha.nome, 'A Ordem do Farol');
  assert.equal(ok.campanha.descricao, 'linha 1\nlinha 2');
  assert.equal(ok.campanha.banner, BANNER);
  assert.equal(ok.campanha.fichas_abertas, false);
  assert.equal(ok.campanha.mestre, 'Rafael Moura');
  assert.equal(ok.papel, 'mestre');
  assert.match(ok.convite, /^[0-9a-f]{48}$/);
  assert.match(ok.campanha.id, /^[0-9a-f]{32}$/);
  semDiscordId(ok);
  // 80 caracteres passam; criar com fichas_abertas não liga a chave
  const longa = await criarCampanhaTeste(env, mestre, { nome: 'y'.repeat(80), fichas_abertas: true });
  assert.equal(longa.campanha.fichas_abertas, false);
  for (let i = 0; i < 8; i++) await criarCampanhaTeste(env, mestre, { nome: 'Campanha ' + i });
  const cheia = await criar({ nome: 'A 11ª' });
  assert.equal(cheia.status, 403);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanhas').get().n, 10);
  // tokens fortes e únicos
  const linhas = env.DB.bruto.prepare('SELECT id, convite FROM campanhas').all();
  assert.equal(new Set(linhas.map((l) => l.convite)).size, 10);
  assert.equal(new Set(linhas.map((l) => l.id)).size, 10);
});

test('campanhas: lista do mestre e do jogador, em ordem alfabética e sem discord_id', async () => {
  const env = ambiente();
  const { mestre, marina, fora, id } = await mesa(env);
  await criarCampanhaTeste(env, mestre, { nome: 'Bruno e o Farol' });
  await criarCampanhaTeste(env, mestre, { nome: 'Álvaro' });
  const outraMesa = await criarCampanhaTeste(env, marina, { nome: 'Mesa da Marina' });

  const doMestre = await json(await chamar(env, 'GET', '/api/campanhas', { cookie: mestre }));
  assert.deepEqual(doMestre.corpo.campanhas.map((c) => [c.nome, c.papel]), [['A Ordem do Farol', 'mestre'], ['Álvaro', 'mestre'], ['Bruno e o Farol', 'mestre']]);
  semDiscordId(doMestre.corpo);

  const daMarina = await json(await chamar(env, 'GET', '/api/campanhas', { cookie: marina }));
  assert.deepEqual(daMarina.corpo.campanhas.map((c) => [c.id, c.papel, c.mestre]), [[id, 'jogador', 'Rafael Moura'], [outraMesa.campanha.id, 'mestre', 'Marina']]);
  assert.equal(daMarina.corpo.campanhas[0].banner, BANNER);
  assert.equal(daMarina.corpo.campanhas[0].convite, undefined);
  semDiscordId(daMarina.corpo);

  assert.deepEqual((await json(await chamar(env, 'GET', '/api/campanhas', { cookie: fora }))).corpo.campanhas, []);
});

test('convite: prévia sem login, entrada idempotente, o mestre não vira membro', async () => {
  const env = ambiente();
  const mestre = await entrar(env, MESTRE, 'Rafael Moura');
  const marina = await entrar(env, JOGADOR, 'Marina');
  const criada = await criarCampanhaTeste(env, mestre, { descricao: 'segredo da mesa', banner: BANNER });

  const previa = await json(await chamar(env, 'GET', '/api/convites/' + criada.convite));
  assert.equal(previa.status, 200);
  assert.deepEqual(previa.corpo, { nome: 'A Ordem do Farol', banner: BANNER, mestre: 'Rafael Moura', conectado: false, papel: null });
  // logado e ainda de fora: sem id e sem descrição
  const previaLogada = await json(await chamar(env, 'GET', '/api/convites/' + criada.convite, { cookie: marina }));
  assert.deepEqual(previaLogada.corpo, { nome: 'A Ordem do Farol', banner: BANNER, mestre: 'Rafael Moura', conectado: true, papel: null });

  assert.equal((await chamar(env, 'GET', '/api/convites/' + 'a'.repeat(48))).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/convites/curto')).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/convites/' + criada.convite.toUpperCase())).status, 404);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + 'a'.repeat(48), { cookie: marina })).status, 404);
  // não serve usar o id da campanha como convite
  assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.campanha.id, { cookie: marina })).status, 404);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: marina, origem: 'https://mal.exemplo' })).status, 403);

  const entrou = await json(await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: marina }));
  assert.deepEqual(entrou.corpo, { id: criada.campanha.id, papel: 'jogador' });
  const repetiu = await json(await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: marina }));
  assert.deepEqual(repetiu.corpo, { id: criada.campanha.id, papel: 'jogador' });
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_membros').get().n, 1);
  const depois = await json(await chamar(env, 'GET', '/api/convites/' + criada.convite, { cookie: marina }));
  assert.equal(depois.corpo.papel, 'jogador');
  assert.equal(depois.corpo.id, criada.campanha.id);

  const doMestre = await json(await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: mestre }));
  assert.deepEqual(doMestre.corpo, { id: criada.campanha.id, papel: 'mestre' });
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_membros WHERE discord_id = ?').get(MESTRE).n, 0);
  assert.equal((await json(await chamar(env, 'GET', '/api/convites/' + criada.convite, { cookie: mestre }))).corpo.papel, 'mestre');
});

test('convite: limite de 20 jogadores por campanha e de 50 participações por conta', async () => {
  const env = ambiente();
  const mestre = await entrar(env, MESTRE, 'Rafael Moura');
  const criada = await criarCampanhaTeste(env, mestre);
  for (let i = 0; i < 20; i++) {
    const c = await entrar(env, String(900000000000 + i), 'J' + i);
    assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: c })).status, 200);
  }
  const vigesimoPrimeiro = await entrar(env, '990000000000', 'J20');
  assert.equal((await chamar(env, 'POST', '/api/convites/' + criada.convite, { cookie: vigesimoPrimeiro })).status, 403);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_membros WHERE campanha_id = ?').get(criada.campanha.id).n, 20);

  // 51 campanhas de 6 mestres; a 51ª participação é recusada
  const marina = await entrar(env, JOGADOR, 'Marina');
  const convites = [];
  for (let m = 0; m < 6; m++) {
    const mm = await entrar(env, String(800000000000 + m), 'Mestre ' + m);
    for (let i = 0; i < 10 && convites.length < 51; i++) convites.push((await criarCampanhaTeste(env, mm, { nome: 'C' + m + '-' + i })).convite);
  }
  for (let i = 0; i < 50; i++) assert.equal((await chamar(env, 'POST', '/api/convites/' + convites[i], { cookie: marina })).status, 200);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + convites[50], { cookie: marina })).status, 403);
  // quem já participa continua "entrando" (idempotente) mesmo com a conta cheia
  assert.equal((await chamar(env, 'POST', '/api/convites/' + convites[0], { cookie: marina })).status, 200);
});

test('convite: gerar link novo só o mestre; o antigo morre e os membros continuam', async () => {
  const env = ambiente();
  const { mestre, marina, fora, id, convite } = await mesa(env);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: marina })).status, 403);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: fora })).status, 404);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: mestre, origem: 'https://mal.exemplo' })).status, 403);
  const novo = await json(await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: mestre }));
  assert.match(novo.corpo.convite, /^[0-9a-f]{48}$/);
  assert.notEqual(novo.corpo.convite, convite);
  assert.equal((await chamar(env, 'GET', '/api/convites/' + convite)).status, 404);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + convite, { cookie: fora })).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/convites/' + novo.corpo.convite)).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: marina })).status, 200);
  assert.equal((await chamar(env, 'POST', '/api/convites/' + novo.corpo.convite, { cookie: fora })).status, 200);
});

test('campanhas: ler e editar (o jogador não vê o convite; só o mestre edita)', async () => {
  const env = ambiente();
  const { mestre, marina, fora, id, convite } = await mesa(env);
  const doMestre = await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }));
  assert.equal(doMestre.corpo.papel, 'mestre');
  assert.equal(doMestre.corpo.convite, convite);
  assert.equal(doMestre.corpo.campanha.descricao, 'Sessões às sextas.');
  const daMarina = await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: marina }));
  assert.equal(daMarina.corpo.papel, 'jogador');
  assert.equal(daMarina.corpo.convite, undefined);
  assert.equal(JSON.stringify(daMarina.corpo).includes(convite), false);
  semDiscordId(daMarina.corpo);
  semDiscordId(doMestre.corpo);
  const deFora = await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: fora }));
  assert.equal(deFora.status, 404);
  // a mesma resposta para "não existe" e "não é seu"
  const inexistente = await json(await chamar(env, 'GET', '/api/campanhas/' + 'f'.repeat(32), { cookie: fora }));
  assert.deepEqual(inexistente, deFora);

  const editar = (cookie, corpo, extras) => chamar(env, 'PATCH', '/api/campanhas/' + id, Object.assign({ cookie, json: corpo }, extras));
  env.agora(1000500);
  const so = await json(await editar(mestre, { nome: 'Novo nome' }));
  assert.equal(so.status, 200);
  assert.equal(so.corpo.campanha.nome, 'Novo nome');
  assert.equal(so.corpo.campanha.descricao, 'Sessões às sextas.');
  assert.equal(so.corpo.campanha.banner, BANNER);
  assert.equal(so.corpo.campanha.atualizado_em, 1000500);
  assert.equal(so.corpo.convite, convite);
  const semBanner = await json(await editar(mestre, { banner: '' }));
  assert.equal(semBanner.corpo.campanha.banner, '');
  assert.equal(semBanner.corpo.campanha.nome, 'Novo nome');
  const aberta = await json(await editar(mestre, { fichas_abertas: true }));
  assert.equal(aberta.corpo.campanha.fichas_abertas, true);
  assert.equal((await editar(mestre, { fichas_abertas: 1 })).status, 400);
  assert.equal((await editar(mestre, { fichas_abertas: 'true' })).status, 400);
  assert.equal((await editar(mestre, { nome: '' })).status, 400);
  assert.equal((await editar(mestre, { banner: 'javascript:alert(1)' })).status, 400);
  assert.equal((await editar(mestre, {})).status, 400);
  assert.equal((await editar(mestre, { mestre_id: JOGADOR, convite: 'a'.repeat(48), id: 'x' })).status, 400); // campos fora da lista não entram
  assert.equal((await editar(mestre, { descricao: 'x'.repeat(300001) })).status, 413);
  assert.equal((await editar(mestre, { nome: 'Outro' }, { origem: 'https://mal.exemplo' })).status, 403);
  assert.equal((await editar(marina, { nome: 'Tomada' })).status, 403);
  assert.equal((await editar(fora, { nome: 'Tomada' })).status, 404);
  const final = env.DB.bruto.prepare('SELECT nome, mestre_id, convite FROM campanhas WHERE id = ?').get(id);
  assert.deepEqual({ ...final }, { nome: 'Novo nome', mestre_id: MESTRE, convite });
});

test('campanhas: sair (jogador) e excluir (mestre)', async () => {
  const env = ambiente();
  const { mestre, marina, dante, fora, id, convite } = await mesa(env);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/sair', { cookie: fora })).status, 404);
  const doMestre = await json(await chamar(env, 'POST', '/api/campanhas/' + id + '/sair', { cookie: mestre }));
  assert.equal(doMestre.status, 400);
  assert.match(doMestre.corpo.erro, /exclua a campanha/);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/sair', { cookie: marina, origem: 'https://mal.exemplo' })).status, 403);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/sair', { cookie: marina })).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: marina })).status, 404);
  assert.deepEqual((await (await chamar(env, 'GET', '/api/campanhas', { cookie: marina })).json()).campanhas, []);

  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: dante })).status, 403);
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: fora })).status, 404);
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: mestre, origem: 'https://mal.exemplo' })).status, 403);
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: mestre })).status, 200);
  for (const tabela of ['campanhas', 'campanha_membros', 'campanha_fichas']) {
    assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM ' + tabela).get().n, 0, tabela);
  }
  assert.equal((await chamar(env, 'GET', '/api/convites/' + convite)).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre })).status, 404);
});

test('campanhas sem as tabelas novas: /api/eu diz campanhas: false, as rotas dão 503 e as fichas continuam', async () => {
  const env = ambiente();
  env.DB.bruto.exec('DROP TABLE campanhas; DROP TABLE campanha_membros; DROP TABLE campanha_fichas;');
  const jogador = await entrar(env, JOGADOR, 'Marina');
  const eu = await (await chamar(env, 'GET', '/api/eu', { cookie: jogador })).json();
  assert.equal(eu.campanhas, false);
  assert.equal(eu.nuvem, true);
  const r = await chamar(env, 'GET', '/api/campanhas', { cookie: jogador });
  assert.equal(r.status, 503);
  assert.match((await r.json()).erro, /schema\.sql/);
  assert.equal((await chamar(env, 'POST', '/api/campanhas', { cookie: jogador, json: { nome: 'x' } })).status, 503);
  assert.equal((await chamar(env, 'GET', '/api/convites/' + 'a'.repeat(48))).status, 503);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + 'a'.repeat(32), { cookie: jogador })).status, 503);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f1', { cookie: jogador, json: { dados: FICHA, baseRev: 0 } })).status, 200);
  assert.equal((await chamar(env, 'GET', '/api/fichas', { cookie: jogador })).status, 200);
});

test('campanhas: formatos inválidos de id e de ref dão 400', async () => {
  const env = ambiente();
  const { mestre, id } = await mesa(env);
  for (const ruim of ['a'.repeat(31), 'A'.repeat(32), id.toUpperCase(), 'g'.repeat(32), 'a'.repeat(33), 'a'.repeat(31) + '%41']) {
    assert.equal((await chamar(env, 'GET', '/api/campanhas/' + ruim, { cookie: mestre })).status, 400, ruim);
    assert.equal((await chamar(env, 'GET', '/api/campanhas/' + ruim + '/fichas', { cookie: mestre })).status, 400, ruim);
  }
  for (const ref of ['0', 'abc', '-1', '01', '1.5', '1234567890123', '1e3']) {
    assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + ref, { cookie: mestre })).status, 400, ref);
    assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id + '/fichas/' + ref, { cookie: mestre })).status, 400, ref);
    assert.equal((await chamar(env, 'PUT', '/api/campanhas/' + id + '/fichas/' + ref, { cookie: mestre, json: { dados: FICHA, baseRev: 1 } })).status, 400, ref);
  }
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/convite/1', { cookie: mestre })).status, 400);
  assert.equal((await chamar(env, 'PUT', '/api/campanhas/' + id, { cookie: mestre, json: { nome: 'x' } })).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id + '/outra', { cookie: mestre })).status, 404);
});

/* ---------- Fichas da campanha ---------- */

const fichaDe = (nome, pv) => ({ identificacao: { nome, classe: 'ocultista', nex: 35 }, recursos: { pv: { atual: pv || 10 } } });

async function porNaConta(env, cookie, id, dados) {
  assert.equal((await chamar(env, 'PUT', '/api/fichas/' + id, { cookie, json: { dados, baseRev: 0 } })).status, 200);
}

async function adicionar(env, cookie, campanha, fichaId) {
  return json(await chamar(env, 'POST', '/api/campanhas/' + campanha + '/fichas', { cookie, json: { fichaId } }));
}

test('fichas da campanha: só o jogador adiciona, e só fichas da própria conta', async () => {
  const env = ambiente();
  const { mestre, marina, dante, fora, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana Lima'));
  await porNaConta(env, dante, 'f-dante', fichaDe('Dante Moreira'));
  await porNaConta(env, mestre, 'f-mestre', fichaDe('NPC'));
  await porNaConta(env, fora, 'f-fora', fichaDe('Intrusa'));

  const ok = await adicionar(env, marina, id, 'f-marina');
  assert.equal(ok.status, 200);
  assert.match(String(ok.corpo.ref), /^[1-9][0-9]*$/);
  assert.equal((await adicionar(env, marina, id, 'f-marina')).status, 409);
  // ficha de outra conta (o id existe, mas na conta do Dante) ou inexistente
  const alheia = await adicionar(env, marina, id, 'f-dante');
  assert.equal(alheia.status, 404);
  assert.match(alheia.corpo.erro, /Salvar minhas fichas na conta/);
  assert.equal((await adicionar(env, marina, id, 'nao-existe')).status, 404);
  assert.equal((await adicionar(env, mestre, id, 'f-mestre')).status, 403);
  assert.equal((await adicionar(env, fora, id, 'f-fora')).status, 404);
  for (const ruim of [undefined, '', 'x'.repeat(65), 'a b', 12, ['f-marina'], { id: 'f' }]) {
    assert.equal((await adicionar(env, dante, id, ruim)).status, 400, JSON.stringify(ruim));
  }
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/fichas', { cookie: dante, json: { fichaId: 'f-dante', lixo: 'x'.repeat(3000) } })).status, 413);
  const invalido = await trabalhador.fetch(new Request(ORIGEM + '/api/campanhas/' + id + '/fichas', { method: 'POST', headers: { cookie: dante, origin: ORIGEM }, body: '{fichaId' }), env);
  assert.equal(invalido.status, 400);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/fichas', { cookie: dante, origem: 'https://mal.exemplo', json: { fichaId: 'f-dante' } })).status, 403);
  assert.equal((await adicionar(env, dante, id, 'f-dante')).status, 200);
  const linhas = env.DB.bruto.prepare('SELECT discord_id, ficha_id FROM campanha_fichas ORDER BY id').all().map((l) => [l.discord_id, l.ficha_id]);
  assert.deepEqual(linhas, [[JOGADOR, 'f-marina'], [OUTRO, 'f-dante']]);
});

test('fichas da campanha: limite de 30 fichas', async () => {
  const env = ambiente();
  const { marina, dante, id } = await mesa(env);
  for (let i = 0; i < 30; i++) {
    await porNaConta(env, marina, 'f' + i, fichaDe('F' + i));
    assert.equal((await adicionar(env, marina, id, 'f' + i)).status, 200);
  }
  await porNaConta(env, dante, 'f-dante', fichaDe('Dante'));
  const cheia = await adicionar(env, dante, id, 'f-dante');
  assert.equal(cheia.status, 403);
  assert.match(cheia.corpo.erro, /30 fichas/);
});

test('fichas da campanha: visibilidade (chave desligada, ligada e o mestre); referência de outra campanha não vale', async () => {
  const env = ambiente();
  const { mestre, marina, dante, fora, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana Lima'));
  await porNaConta(env, dante, 'f-dante', fichaDe('Bruno Dante'));
  await porNaConta(env, dante, 'f-dante2', fichaDe('Álvaro'));
  const refMarina = (await adicionar(env, marina, id, 'f-marina')).corpo.ref;
  const refDante = (await adicionar(env, dante, id, 'f-dante')).corpo.ref;
  await adicionar(env, dante, id, 'f-dante2');
  const listar = async (cookie) => json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas', { cookie }));
  const ler = async (cookie, ref, q) => json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + ref + (q || ''), { cookie }));

  // chave desligada
  const daMarina = await listar(marina);
  assert.equal(daMarina.corpo.fichas_abertas, false);
  assert.deepEqual(daMarina.corpo.fichas.map((f) => [f.nome, f.minha, f.ficha_id, f.dono]), [['Ana Lima', true, 'f-marina', 'Marina']]);
  assert.equal(daMarina.corpo.ocultas, 2);
  semDiscordId(daMarina.corpo);
  assert.equal((await ler(marina, refDante)).status, 404);
  assert.equal((await ler(marina, refMarina)).status, 200);
  assert.equal((await listar(fora)).status, 404);
  assert.equal((await ler(fora, refMarina)).status, 404);

  // o mestre sempre vê e lê todas, em ordem alfabética; ficha_id só na própria (ele não tem nenhuma)
  const doMestre = await listar(mestre);
  assert.deepEqual(doMestre.corpo.fichas.map((f) => f.nome), ['Álvaro', 'Ana Lima', 'Bruno Dante']);
  assert.equal(doMestre.corpo.ocultas, 0);
  doMestre.corpo.fichas.forEach((f) => { assert.equal(f.minha, false); assert.equal('ficha_id' in f, false); });
  semDiscordId(doMestre.corpo);
  const lidaMestre = await ler(mestre, refMarina);
  assert.equal(lidaMestre.status, 200);
  assert.deepEqual(lidaMestre.corpo.dados, fichaDe('Ana Lima'));
  assert.equal(lidaMestre.corpo.minha, false);
  assert.equal(lidaMestre.corpo.ficha_id, null);
  assert.equal(lidaMestre.corpo.dono, 'Marina');
  semDiscordId(lidaMestre.corpo);
  const propria = await ler(marina, refMarina);
  assert.equal(propria.corpo.minha, true);
  assert.equal(propria.corpo.ficha_id, 'f-marina');

  // chave ligada: o jogador lista e lê todas, mas ficha_id só da própria
  assert.equal((await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { fichas_abertas: true } })).status, 200);
  const aberta = await listar(marina);
  assert.equal(aberta.corpo.fichas_abertas, true);
  assert.equal(aberta.corpo.ocultas, 0);
  assert.deepEqual(aberta.corpo.fichas.map((f) => [f.nome, f.minha, f.ficha_id]), [['Álvaro', false, undefined], ['Ana Lima', true, 'f-marina'], ['Bruno Dante', false, undefined]]);
  const outra = await ler(marina, refDante);
  assert.equal(outra.status, 200);
  assert.equal(outra.corpo.ficha_id, null);
  semDiscordId(outra.corpo);

  // ref de outra campanha: 404 mesmo para quem é mestre das duas
  const segunda = await criarCampanhaTeste(env, mestre, { nome: 'Segunda' });
  assert.equal((await json(await chamar(env, 'GET', '/api/campanhas/' + segunda.campanha.id + '/fichas/' + refMarina, { cookie: mestre }))).status, 404);
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + segunda.campanha.id + '/fichas/' + refMarina, { cookie: mestre })).status, 404);
  assert.equal((await ler(mestre, 999)).status, 404);
});

test('fichas da campanha: sempre atualizada (rev e nome novos; ?rev= igual não manda os dados)', async () => {
  const env = ambiente();
  const { mestre, marina, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana Lima'));
  const ref = (await adicionar(env, marina, id, 'f-marina')).corpo.ref;
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f-marina', { cookie: marina, json: { dados: fichaDe('Ana Lima Souza', 3), baseRev: 1 } })).status, 200);
  const lista = await json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas', { cookie: mestre }));
  assert.deepEqual(lista.corpo.fichas.map((f) => [f.nome, f.rev]), [['Ana Lima Souza', 2]]);
  const igual = await json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + ref + '?rev=2', { cookie: mestre }));
  assert.deepEqual(igual.corpo, { igual: true, rev: 2 });
  const velha = await json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + ref + '?rev=1', { cookie: mestre }));
  assert.equal(velha.corpo.rev, 2);
  assert.equal(velha.corpo.dados.recursos.pv.atual, 3);
  assert.equal(velha.corpo.editavel, true); // o mestre edita
});

test('fichas da campanha: o mestre edita a ficha do jogador (vai para a conta do dono, com controle de versão)', async () => {
  const env = ambiente();
  const { mestre, marina, dante, fora, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana Lima', 10));
  await porNaConta(env, dante, 'f-dante', fichaDe('Dante', 10));
  const ref = (await adicionar(env, marina, id, 'f-marina')).corpo.ref;
  const refDante = (await adicionar(env, dante, id, 'f-dante')).corpo.ref;
  const editar = (cookie, r, corpo, extras) => chamar(env, 'PUT', '/api/campanhas/' + id + '/fichas/' + r, Object.assign({ cookie, json: corpo }, extras));
  const ler = async (cookie, r) => json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + r, { cookie }));

  // só o mestre recebe editavel: true
  assert.equal((await ler(mestre, ref)).corpo.editavel, true);
  assert.equal((await ler(marina, ref)).corpo.editavel, false);

  // o mestre grava: a ficha da conta de Marina muda, e fica registrado quem editou
  const ok = await editar(mestre, ref, { dados: Object.assign({ id: 'campanha-' + ref }, fichaDe('Ana Lima', 4)), baseRev: 1 });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).rev, 2);
  const naConta = await json(await chamar(env, 'GET', '/api/fichas/f-marina', { cookie: marina }));
  assert.equal(naConta.corpo.rev, 2);
  assert.equal(naConta.corpo.dados.recursos.pv.atual, 4);
  assert.equal(naConta.corpo.dados.id, 'f-marina'); // o id provisório da tela do mestre não vai para a conta
  assert.equal(env.DB.bruto.prepare("SELECT atualizado_por FROM fichas_nuvem WHERE id = 'f-marina'").get().atualizado_por, MESTRE);
  assert.equal(env.DB.bruto.prepare("SELECT COUNT(*) AS n FROM fichas_nuvem WHERE discord_id = ?").get(MESTRE).n, 0); // nada vai para a conta do mestre

  // versão velha: 409 para o mestre; a jogadora com a versão velha também leva 409 (nada se perde)
  const velha = await editar(mestre, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 1 });
  assert.equal(velha.status, 409);
  assert.equal((await velha.json()).rev, 2);
  assert.equal((await chamar(env, 'PUT', '/api/fichas/f-marina', { cookie: marina, json: { dados: fichaDe('Ana Lima', 9), baseRev: 1 } })).status, 409);
  // baseRev 0 nunca cria ficha na conta de outra pessoa
  assert.equal((await editar(mestre, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 0 })).status, 400);
  assert.equal((await editar(mestre, ref, { dados: fichaDe('Ana Lima', 1) })).status, 400);

  // jogadores não editam pela campanha: a própria (403) nem a dos outros (404 com a chave desligada, 403 ligada)
  assert.equal((await editar(marina, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 2 })).status, 403);
  assert.equal((await editar(marina, refDante, { dados: fichaDe('Dante', 1), baseRev: 1 })).status, 404);
  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { fichas_abertas: true } });
  assert.equal((await editar(marina, refDante, { dados: fichaDe('Dante', 1), baseRev: 1 })).status, 403);
  // quem não participa, sem login ou de outra origem
  assert.equal((await editar(fora, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 2 })).status, 404);
  assert.equal((await chamar(env, 'PUT', '/api/campanhas/' + id + '/fichas/' + ref, { json: { dados: fichaDe('Ana Lima', 1), baseRev: 2 } })).status, 401);
  assert.equal((await editar(mestre, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 2 }, { origem: 'https://mal.exemplo' })).status, 403);
  // corpo inválido ou grande demais
  assert.equal((await editar(mestre, ref, { dados: 'x', baseRev: 2 })).status, 400);
  assert.equal((await editar(mestre, ref, { dados: { texto: 'x'.repeat(1600000) }, baseRev: 2 })).status, 413);
  // ref de outra campanha do mesmo mestre, ou que não existe
  const segunda = await criarCampanhaTeste(env, mestre, { nome: 'Segunda' });
  assert.equal((await chamar(env, 'PUT', '/api/campanhas/' + segunda.campanha.id + '/fichas/' + ref, { cookie: mestre, json: { dados: fichaDe('Ana Lima', 1), baseRev: 2 } })).status, 404);
  assert.equal((await editar(mestre, 999, { dados: fichaDe('Ana Lima', 1), baseRev: 2 })).status, 404);
  // nenhuma das tentativas recusadas mudou a ficha
  assert.equal((await json(await chamar(env, 'GET', '/api/fichas/f-marina', { cookie: marina }))).corpo.dados.recursos.pv.atual, 4);

  // tirada da campanha, o mestre não edita mais
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id + '/fichas/' + ref, { cookie: marina })).status, 200);
  assert.equal((await editar(mestre, ref, { dados: fichaDe('Ana Lima', 1), baseRev: 2 })).status, 404);
});

test('fichas da campanha: tirar (o dono a própria, o mestre qualquer uma) e sair leva as fichas junto', async () => {
  const env = ambiente();
  const { mestre, marina, dante, fora, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana'));
  await porNaConta(env, marina, 'f-marina2', fichaDe('Ana 2'));
  await porNaConta(env, dante, 'f-dante', fichaDe('Dante'));
  const refMarina = (await adicionar(env, marina, id, 'f-marina')).corpo.ref;
  const refMarina2 = (await adicionar(env, marina, id, 'f-marina2')).corpo.ref;
  const refDante = (await adicionar(env, dante, id, 'f-dante')).corpo.ref;
  const tirar = (cookie, ref, extras) => chamar(env, 'DELETE', '/api/campanhas/' + id + '/fichas/' + ref, Object.assign({ cookie }, extras));

  assert.equal((await tirar(dante, refMarina)).status, 404); // chave desligada: nem sabe que existe
  assert.equal((await tirar(fora, refMarina)).status, 404);
  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { fichas_abertas: true } });
  assert.equal((await tirar(dante, refMarina)).status, 403);
  assert.equal((await tirar(marina, refMarina, { origem: 'https://mal.exemplo' })).status, 403);
  assert.equal((await tirar(marina, refMarina)).status, 200);
  assert.equal((await tirar(marina, refMarina)).status, 404);
  assert.equal((await tirar(mestre, refDante)).status, 200);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM fichas_nuvem').get().n, 3); // as fichas continuam nas contas

  // sair: a participação e as fichas dela na campanha saem
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_fichas WHERE id = ?').get(refMarina2).n, 1);
  assert.equal((await chamar(env, 'POST', '/api/campanhas/' + id + '/sair', { cookie: marina })).status, 200);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_fichas').get().n, 0);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas', { cookie: marina })).status, 404);
  assert.equal((await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas/' + refMarina2, { cookie: marina })).status, 404);
  assert.equal((await adicionar(env, marina, id, 'f-marina')).status, 404);
});

test('excluir a campanha apaga as fichas dela, mas não as fichas da conta', async () => {
  const env = ambiente();
  const { mestre, marina, id } = await mesa(env);
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana'));
  await adicionar(env, marina, id, 'f-marina');
  assert.equal((await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: mestre })).status, 200);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_fichas').get().n, 0);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM campanha_membros').get().n, 0);
  assert.equal((await chamar(env, 'GET', '/api/fichas/f-marina', { cookie: marina })).status, 200);
});

test('apagar a ficha da conta tira ela das campanhas; sem as tabelas de campanha, apagar continua dando 200', async () => {
  const env = ambiente();
  const { mestre, marina, id } = await mesa(env);
  const outra = await criarCampanhaTeste(env, mestre, { nome: 'Outra' });
  await chamar(env, 'POST', '/api/convites/' + outra.convite, { cookie: marina });
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana'));
  await porNaConta(env, marina, 'f-fica', fichaDe('Fica'));
  await adicionar(env, marina, id, 'f-marina');
  await adicionar(env, marina, outra.campanha.id, 'f-marina');
  await adicionar(env, marina, id, 'f-fica');
  assert.equal((await chamar(env, 'DELETE', '/api/fichas/f-marina', { cookie: marina })).status, 200);
  assert.deepEqual(env.DB.bruto.prepare('SELECT ficha_id FROM campanha_fichas').all().map((l) => l.ficha_id), ['f-fica']);
  // enviar de novo com o mesmo id não traz a ficha de volta à campanha
  await porNaConta(env, marina, 'f-marina', fichaDe('Ana'));
  assert.deepEqual((await json(await chamar(env, 'GET', '/api/campanhas/' + id + '/fichas', { cookie: mestre }))).corpo.fichas.map((f) => f.nome), ['Fica']);

  const semTabelas = ambiente();
  const jog = await entrar(semTabelas, JOGADOR, 'Marina');
  await porNaConta(semTabelas, jog, 'f1', FICHA);
  semTabelas.DB.bruto.exec('DROP TABLE campanhas; DROP TABLE campanha_membros; DROP TABLE campanha_fichas;');
  assert.equal((await chamar(semTabelas, 'DELETE', '/api/fichas/f1', { cookie: jog })).status, 200);
  assert.equal((await chamar(semTabelas, 'GET', '/api/fichas/f1', { cookie: jog })).status, 404);
});

/* ---------- Links curtos e card de prévia ---------- */

const RAIZ = new URL('../../', import.meta.url);
const ZEROS = '0'.repeat(48);
const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const JPEG_MINIMO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';

/** ASSETS que lê do repositório só "/" (index.html), /data/*.js e /img/*.png. */
function assetsDoDisco() {
  return {
    async fetch(entrada) {
      const caminho = new URL(typeof entrada === 'string' ? entrada : entrada.url).pathname;
      let arquivo = null;
      let tipo = '';
      if (caminho === '/') { arquivo = 'index.html'; tipo = 'text/html; charset=utf-8'; }
      else if (/^\/data\/[a-z0-9-]+\.js$/.test(caminho)) { arquivo = caminho.slice(1); tipo = 'text/javascript; charset=utf-8'; }
      else if (/^\/img\/[a-z0-9-]+\.png$/.test(caminho)) { arquivo = caminho.slice(1); tipo = 'image/png'; }
      if (!arquivo) return new Response('não', { status: 404 });
      try {
        return new Response(readFileSync(new URL(arquivo, RAIZ)), { status: 200, headers: { 'content-type': tipo, etag: '"teste"' } });
      } catch (e) {
        return new Response('não', { status: 404 });
      }
    }
  };
}

/** As meta tags no formato <meta property|name="X" content="Y">, com o escape desfeito. */
function metas(html) {
  const saida = {};
  for (const m of html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)) {
    saida[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }
  return saida;
}

function semScript(html) {
  return html.replace(/<script[\s\S]*?<\/script>/, '');
}

/** Põe a ficha na conta, liga o link e abre /f/<código>. */
async function cardDe(env, cookie, id, dados) {
  await porNaConta(env, cookie, id, dados);
  const link = (await (await chamar(env, 'PUT', '/api/fichas/' + id + '/link', { cookie, json: { modo: 'ver' } })).json()).link;
  const r = await chamar(env, 'GET', '/f/' + link.codigo);
  const html = await r.text();
  return { r, html, m: metas(html), codigo: link.codigo, token: link.token };
}

test('código curto: formato e sorteio; textoCurto e escaparHtml', () => {
  assert.match(gerarCodigoCurto(), /^[0-9A-Za-z]{10}$/);
  assert.equal(new Set(Array.from({ length: 1000 }, gerarCodigoCurto)).size, 1000);
  assert.equal(textoCurto('a\u0000b‎c‮d⁦e\n f', 100), 'a b c d e f');
  assert.equal(textoCurto(null, 10), '');
  const cortado = textoCurto('palavra '.repeat(50), 30);
  assert.ok(cortado.endsWith('…'));
  assert.ok(Array.from(cortado).length <= 30);
  const emoji = textoCurto('😀'.repeat(300), 200);
  assert.equal(Array.from(emoji).length, 200);
  assert.doesNotMatch(emoji, /[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
  assert.equal(escaparHtml('& < > " \''), '&amp; &lt; &gt; &quot; &#39;');
});

test('link curto da ficha: criado uma vez, reaproveitado, trocado com o token e derrubado ao desligar ou excluir', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  await porNaConta(env, marina, 'f1', FICHA);
  const criado = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } })).json()).link;
  assert.match(criado.codigo, /^[0-9A-Za-z]{10}$/);
  const lido = (await (await chamar(env, 'GET', '/api/fichas/f1/link', { cookie: marina })).json()).link;
  assert.equal(lido.codigo, criado.codigo);
  const editar = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'editar' } })).json()).link;
  assert.equal(editar.codigo, criado.codigo);
  assert.equal(env.DB.bruto.prepare('SELECT COUNT(*) AS n FROM links_curtos').get().n, 1);

  const novo = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver', novo: true } })).json()).link;
  assert.notEqual(novo.codigo, criado.codigo);
  assert.equal((await chamar(env, 'GET', '/f/' + criado.codigo)).status, 404);
  assert.equal((await chamar(env, 'GET', '/f/' + novo.codigo)).status, 200);

  await chamar(env, 'DELETE', '/api/fichas/f1/link', { cookie: marina });
  assert.equal((await chamar(env, 'GET', '/f/' + novo.codigo)).status, 404);
  const religado = (await (await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } })).json()).link;
  assert.equal((await chamar(env, 'GET', '/f/' + religado.codigo)).status, 200);
  await chamar(env, 'DELETE', '/api/fichas/f1', { cookie: marina });
  assert.equal((await chamar(env, 'GET', '/f/' + religado.codigo)).status, 404);
});

test('convite curto: só o mestre recebe; link novo troca o código; excluir derruba', async () => {
  const env = ambiente();
  const { mestre, marina, id } = await mesa(env);
  const a = (await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }))).corpo;
  assert.match(a.convite_codigo, /^[0-9A-Za-z]{10}$/);
  const b = (await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }))).corpo;
  assert.equal(b.convite_codigo, a.convite_codigo);
  const editada = (await json(await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { nome: 'Outro nome' } }))).corpo;
  assert.equal(editada.convite_codigo, a.convite_codigo);
  const doJogador = (await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: marina }))).corpo;
  assert.equal(doJogador.convite_codigo, undefined);
  assert.equal(JSON.stringify(doJogador).includes(a.convite_codigo), false);

  const novo = (await json(await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: mestre }))).corpo;
  assert.match(novo.convite_codigo, /^[0-9A-Za-z]{10}$/);
  assert.notEqual(novo.convite_codigo, a.convite_codigo);
  const velho = await chamar(env, 'GET', '/c/' + a.convite_codigo);
  assert.equal(velho.status, 404);
  assert.ok((await velho.text()).includes(JSON.stringify('/#/convite/' + ZEROS)));
  assert.equal((await chamar(env, 'GET', '/c/' + novo.convite_codigo)).status, 200);

  await chamar(env, 'DELETE', '/api/campanhas/' + id, { cookie: mestre });
  assert.equal((await chamar(env, 'GET', '/c/' + novo.convite_codigo)).status, 404);
});

test('card da ficha: título, jogador, classe, origem e progressão (nomes lidos dos arquivos do site)', async () => {
  const env = ambiente({ ASSETS: assetsDoDisco() });
  const marina = await entrar(env, JOGADOR, 'Marina');
  const bia = await cardDe(env, marina, 'b1', { identificacao: { nome: 'Bia Ferraz', jogador: 'Bia', classe: 'ocultista', origem: 'academico', nex: 35 } });
  assert.equal(bia.r.status, 200);
  assert.equal(bia.m['og:description'], 'Jogador Bia · Ocultista · origem Acadêmico · NEX 35%');
  assert.equal(bia.m['og:title'], 'Bia Ferraz');
  assert.ok(bia.html.includes('<title>Bia Ferraz · Dossiê</title>'));
  assert.equal(bia.m['og:url'], ORIGEM + '/f/' + bia.codigo);
  assert.equal(bia.m['og:image'], ORIGEM + '/img/card.png');
  assert.equal(bia.m['og:image:width'], '1200');
  assert.equal(bia.m['og:image:height'], '630');
  assert.equal(bia.m['twitter:card'], 'summary_large_image');
  assert.ok(bia.html.includes(JSON.stringify('/#/compartilhada/' + bia.token)));

  const semNada = await cardDe(env, marina, 'b2', { identificacao: { nome: 'Sem Classe', nex: 5 } });
  assert.equal(semNada.m['og:description'], 'Jogador Marina · NEX 5%');
  const leo = await cardDe(env, marina, 'b3', { identificacao: { nome: 'Leo', jogador: 'Leo', classe: 'sobrevivente', origem: 'policial', estagio: 2, nex: 0 } });
  assert.equal(leo.m['og:description'], 'Jogador Leo · Sobrevivente · origem Policial · Estágio 2');
  const nivel = await cardDe(env, marina, 'b4', { identificacao: { nome: 'Leo', jogador: 'Leo', classe: 'especialista', origem: 'agente-de-saude', nivel: 7, nex: 35 }, config: { nexENivel: true } });
  assert.equal(nivel.m['og:description'], 'Jogador Leo · Especialista · origem Agente de Saúde · Nível 7 · NEX 35%');
  const estranha = await cardDe(env, marina, 'b5', { identificacao: { nome: '', jogador: 'Leo', classe: 'xyz', origem: 'nao-existe', nex: 10 } });
  assert.equal(estranha.m['og:description'], 'Jogador Leo · NEX 10%');
  assert.equal(estranha.m['og:title'], 'Ficha sem nome');

  const semAssets = ambiente();
  const m2 = await entrar(semAssets, JOGADOR, 'Marina');
  const semNomes = await cardDe(semAssets, m2, 'b1', { identificacao: { nome: 'Bia Ferraz', jogador: 'Bia', classe: 'ocultista', origem: 'academico', nex: 35 } });
  assert.equal(semNomes.m['og:description'], 'Jogador Bia · NEX 35%');
});

test('card do convite: descrição (cortada e numa linha), texto padrão, banner e card padrão', async () => {
  const env = ambiente();
  const { mestre, id } = await mesa(env);
  const codigo = (await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }))).corpo.convite_codigo;
  const ler = async () => { const html = await (await chamar(env, 'GET', '/c/' + codigo)).text(); return { html, m: metas(html) }; };
  let c = await ler();
  assert.equal(c.m['og:title'], 'A Ordem do Farol');
  assert.equal(c.m['og:description'], 'Sessões às sextas.');
  assert.equal(c.m['og:image'], ORIGEM + '/c/' + codigo + '/imagem?v=1000000');
  assert.equal(c.m['og:image:width'], undefined);
  assert.equal(c.m['og:image:alt'], 'Banner da campanha A Ordem do Farol');
  assert.equal(c.m['twitter:card'], 'summary_large_image');
  const img = await chamar(env, 'GET', '/c/' + codigo + '/imagem');
  assert.equal(img.headers.get('content-type'), 'image/jpeg');
  const bytes = new Uint8Array(await img.arrayBuffer());
  assert.deepEqual([bytes[0], bytes[1]], [0xFF, 0xD8]);

  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { descricao: 'linha 1\nlinha 2' } });
  assert.equal((await ler()).m['og:description'], 'linha 1 linha 2');
  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { descricao: 'palavra '.repeat(250).trim() } });
  const longa = (await ler()).m['og:description'];
  assert.ok(Array.from(longa).length <= 200);
  assert.ok(longa.endsWith('…'));
  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { descricao: '', banner: '' } });
  c = await ler();
  assert.equal(c.m['og:description'], 'Convite de Rafael Moura para uma campanha de Ordem Paranormal no Dossiê. Entre com o Discord para participar e adicionar a sua ficha.');
  assert.equal(c.m['og:image'], ORIGEM + '/img/card.png');
  assert.equal(c.m['og:image:width'], '1200');
  assert.ok(c.html.includes('<title>A Ordem do Farol · Campanha · Dossiê</title>'));
});

test('imagem do retrato: PNG e JPEG leves viram a imagem do card; WEBP e pesada ficam com o card padrão', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  const png = await cardDe(env, marina, 'r1', { identificacao: { nome: 'Com Retrato', nex: 5 }, biografia: { retrato: PNG_1X1 } });
  assert.equal(png.m['twitter:card'], 'summary');
  assert.equal(png.m['og:image'], ORIGEM + '/f/' + png.codigo + '/imagem?v=1');
  assert.equal(png.m['og:image:alt'], 'Retrato de Com Retrato');
  const img = await chamar(env, 'GET', '/f/' + png.codigo + '/imagem');
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.deepEqual(Array.from(new Uint8Array(await img.arrayBuffer())).slice(0, 4), [0x89, 0x50, 0x4E, 0x47]);
  const cabeca = await chamar(env, 'HEAD', '/f/' + png.codigo + '/imagem');
  assert.equal(cabeca.status, 200);
  assert.equal((await cabeca.text()), '');

  const jpeg = await cardDe(env, marina, 'r2', { identificacao: { nome: 'JPEG', nex: 5 }, biografia: { retrato: JPEG_MINIMO } });
  assert.equal((await chamar(env, 'GET', '/f/' + jpeg.codigo + '/imagem')).headers.get('content-type'), 'image/jpeg');
  const webp = await cardDe(env, marina, 'r3', { identificacao: { nome: 'WEBP', nex: 5 }, biografia: { retrato: 'data:image/webp;base64,UklGRg==' } });
  assert.equal(webp.m['og:image'], ORIGEM + '/img/card.png');
  const pesada = await cardDe(env, marina, 'r4', { identificacao: { nome: 'Pesada', nex: 5 }, biografia: { retrato: 'data:image/jpeg;base64,' + 'A'.repeat(300000) } });
  assert.equal(pesada.m['og:image'], ORIGEM + '/img/card.png');
  assert.equal(pesada.m['twitter:card'], 'summary_large_image');

  const semRetrato = await cardDe(env, marina, 'r5', { identificacao: { nome: 'Sem', nex: 5 } });
  assert.equal((await chamar(env, 'GET', '/f/' + semRetrato.codigo + '/imagem')).status, 404);
  assert.equal((await chamar(env, 'GET', '/f/naoexiste1/imagem')).status, 404);
  assert.equal((await chamar(env, 'GET', '/f/x%22/imagem')).status, 404);

  await chamar(env, 'PUT', '/api/fichas/r1', { cookie: marina, json: { dados: { identificacao: { nome: 'Com Retrato', nex: 10 }, biografia: { retrato: PNG_1X1 } }, baseRev: 1 } });
  assert.equal(metas(await (await chamar(env, 'GET', '/f/' + png.codigo)).text())['og:image'], ORIGEM + '/f/' + png.codigo + '/imagem?v=2');
});

test('card: todo texto de usuário sai escapado; nenhum token fora do script nem discord_id', async () => {
  const env = ambiente();
  const mal = '"><script>alert(1)</script><img src=x onerror=alert(2)> & \'aspas\'';
  const marina = await entrar(env, JOGADOR, 'Marina');
  const f = await cardDe(env, marina, 'm1', { identificacao: { nome: mal, jogador: mal, classe: 'ocultista', origem: 'outra', origemTexto: mal, nex: 5 } });
  for (const html of [f.html]) {
    assert.equal(html.includes('<script>alert'), false);
    assert.equal(html.includes('<img src=x'), false);
    assert.equal(html.split('<script').length - 1, 1);
  }
  assert.equal(f.m['og:title'], textoCurto(mal, 80));
  assert.equal(f.m['og:description'], 'Jogador ' + textoCurto(mal, 60) + ' · origem ' + textoCurto(mal, 60) + ' · NEX 5%');
  semDiscordId(f.html);
  assert.equal(semScript(f.html).includes(f.token), false);

  const { mestre, id, convite } = await mesa(env);
  await chamar(env, 'PATCH', '/api/campanhas/' + id, { cookie: mestre, json: { nome: '<b>"Farol"</b> & cia', descricao: mal } });
  const codigo = (await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }))).corpo.convite_codigo;
  const html = await (await chamar(env, 'GET', '/c/' + codigo)).text();
  const m = metas(html);
  assert.equal(html.includes('<b>'), false);
  assert.equal(html.includes('<script>alert'), false);
  assert.equal(html.includes('<img src=x'), false);
  assert.equal(html.split('<script').length - 1, 1);
  assert.equal(m['og:title'], textoCurto('<b>"Farol"</b> & cia', 80));
  assert.equal(m['og:description'], textoCurto(mal, 200));
  semDiscordId(html);
  assert.equal(semScript(html).includes(convite), false);
});

test('link curto inexistente, métodos e cabeçalhos', async () => {
  const env = ambiente();
  const marina = await entrar(env, JOGADOR, 'Marina');
  const f = await cardDe(env, marina, 'h1', FICHA);
  for (const caminho of ['/f/abc', '/f/' + 'a'.repeat(11), '/c/aaaaaaaaaa', '/c/' + f.codigo]) {
    const r = await chamar(env, 'GET', caminho);
    assert.equal(r.status, 404, caminho);
    const html = await r.text();
    const m = metas(html);
    assert.equal(m['og:title'], SITE_NOME);
    assert.equal(m['og:description'], TEXTO_SITE);
    assert.ok(html.includes(ZEROS), caminho);
  }
  const post = await chamar(env, 'POST', '/f/' + f.codigo);
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
  const cabeca = await chamar(env, 'HEAD', '/f/' + f.codigo);
  assert.equal(cabeca.status, 200);
  assert.equal(await cabeca.text(), '');
  assert.match(cabeca.headers.get('content-type'), /^text\/html/);
  const r = await chamar(env, 'GET', '/f/' + f.codigo);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal(r.headers.get('x-robots-tag'), 'noindex');
  assert.equal(r.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  const nonce = r.headers.get('content-security-policy').match(/script-src 'nonce-([0-9a-f]+)'/)[1];
  assert.ok((await r.text()).includes('<script nonce="' + nonce + '">'));
  const semBanco = ambiente({ DB: undefined, ASSETS: assetsDoDisco() });
  const sb = await chamar(semBanco, 'GET', '/f/aaaaaaaaaa');
  assert.equal(sb.status, 404);
  assert.equal(metas(await sb.text())['og:title'], SITE_NOME);
});

test('sem a tabela links_curtos: o site recebe código null e /f/ dá o card genérico, sem 5xx', async () => {
  const env = ambiente();
  const { mestre, id } = await mesa(env);
  const marina = await entrar(env, JOGADOR, 'Marina');
  await porNaConta(env, marina, 'f1', FICHA);
  env.DB.bruto.exec('DROP TABLE links_curtos');
  const link = await chamar(env, 'PUT', '/api/fichas/f1/link', { cookie: marina, json: { modo: 'ver' } });
  assert.equal(link.status, 200);
  assert.equal((await link.json()).link.codigo, null);
  assert.equal((await (await chamar(env, 'GET', '/api/fichas/f1/link', { cookie: marina })).json()).link.codigo, null);
  assert.equal((await json(await chamar(env, 'GET', '/api/campanhas/' + id, { cookie: mestre }))).corpo.convite_codigo, null);
  const novo = await json(await chamar(env, 'POST', '/api/campanhas/' + id + '/convite', { cookie: mestre }));
  assert.equal(novo.status, 200);
  assert.equal(novo.corpo.convite_codigo, null);
  const r = await chamar(env, 'GET', '/f/aaaaaaaaaa');
  assert.equal(r.status, 404);
  assert.equal(metas(await r.text())['og:title'], SITE_NOME);
  assert.equal((await chamar(env, 'GET', '/c/aaaaaaaaaa/imagem')).status, 404);
});

test('página inicial: o Worker põe o endereço completo da imagem do card (mesmo texto do Worker)', async () => {
  const env = ambiente({ ASSETS: assetsDoDisco() });
  const r = await chamar(env, 'GET', '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /^text\/html/);
  assert.equal(r.headers.get('etag'), '"teste"');
  const html = await r.text();
  assert.ok(html.includes('content="https://fichas.exemplo.workers.dev/img/card.png"'));
  assert.equal(html.includes('content="img/card.png"'), false);
  const m = metas(html);
  assert.equal(m['og:description'], TEXTO_SITE);
  assert.equal(m['og:title'], SITE_NOME);
});

test('página inicial: outros casos passam iguais (texto, HEAD, 304, HTML sem a marca)', async () => {
  const comMarca = '<meta property="og:image" content="img/card.png">';
  const falso = (corpo, status, tipo) => ambiente({ ASSETS: { fetch: async () => new Response(status === 304 ? null : corpo, { status, headers: { 'content-type': tipo } }) } });
  assert.equal(await (await chamar(falso(comMarca, 200, 'text/plain'), 'GET', '/')).text(), comMarca);
  const cabeca = await chamar(falso(comMarca, 200, 'text/html'), 'HEAD', '/');
  assert.equal(cabeca.status, 200);
  assert.equal((await chamar(falso(comMarca, 304, 'text/html'), 'GET', '/')).status, 304);
  assert.equal(await (await chamar(falso('<p>sem marca</p>', 200, 'text/html'), 'GET', '/')).text(), '<p>sem marca</p>');
});

test('nomes do site com dados inválidos: o card sai sem classe e sem origem, com 200', async () => {
  const lixo = { fetch: async () => new Response('OP.data.classes = { nada aqui', { status: 200 }) };
  const env = ambiente({ ASSETS: lixo });
  const marina = await entrar(env, JOGADOR, 'Marina');
  const f = await cardDe(env, marina, 'l1', { identificacao: { nome: 'Bia', jogador: 'Bia', classe: 'ocultista', origem: 'academico', nex: 35 } });
  assert.equal(f.r.status, 200);
  assert.equal(f.m['og:description'], 'Jogador Bia · NEX 35%');
});
