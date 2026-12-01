/* ==========================================================================
   worker/index.js — API da conta (Cloudflare Workers + D1)
   --------------------------------------------------------------------------
   Roda no mesmo endereço do site: o Worker atende só /api/*; o resto são os
   arquivos estáticos (wrangler.jsonc). O que fica aqui:
     • login com o Discord (OAuth, escopo "identify"; o token do Discord não é guardado);
     • sessões por cookie HttpOnly (só o hash do token vai para o banco);
     • códigos de acesso de uso único e curta validade, que liberam "escopos"
       de conteúdo por X dias;
     • o conteúdo protegido (texto integral), entregue só a quem tem acesso;
     • as fichas na conta (nuvem) e o compartilhamento de uma ficha por link
       (só ver, ou ver e editar para quem entrou com o Discord);
     • rotas de admin (o dono, pelo ID do Discord em ADMIN_DISCORD_ID).
   Segredos (nunca no repositório): DISCORD_CLIENT_SECRET e SEGREDO (chave que
   amarra o hash dos códigos). Variáveis: DISCORD_CLIENT_ID e ADMIN_DISCORD_ID.
   ========================================================================== */

const DIA = 86400;
const SESSAO_DIAS = 14;
const COOKIE_SESSAO = '__Host-sessao';
const COOKIE_ESTADO = '__Host-estado';
const ALFABETO_CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem I, L, O, 0 e 1 (confundem)
const TENTATIVAS_POR_HORA = 8;
const LIMITE_TEXTO = 100000; // caracteres por item de conteúdo
const LIMITE_ITENS = 500;
const ESCOPO_VALIDO = /^[a-z0-9-]{1,40}$/;
const CHAVE_VALIDA = /^[a-zA-Z0-9._-]{1,80}$/;
const ID_FICHA_VALIDO = /^[A-Za-z0-9_-]{1,64}$/;
const TOKEN_LINK_VALIDO = /^[0-9a-f]{48}$/;
const LIMITE_FICHAS_NUVEM = 50;      // fichas por conta
const LIMITE_BYTES_FICHA = 1500000;  // tamanho da ficha em JSON (o retrato entra aí)
const MODOS_LINK = ['ver', 'editar'];

/* ------------------------------------------------------------------------
   Utilitários
   ------------------------------------------------------------------------ */

function agora(env) {
  return typeof env.relogio === 'function' ? env.relogio() : Math.floor(Date.now() / 1000);
}

function resposta(corpo, status, extras) {
  const cabecalhos = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  if (extras) Object.keys(extras).forEach(function (k) { cabecalhos.append(k, extras[k]); });
  return new Response(JSON.stringify(corpo), { status: status || 200, headers: cabecalhos });
}

function erro(status, mensagem) {
  return resposta({ erro: mensagem }, status);
}

function bytesParaHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

async function sha256(texto) {
  return bytesParaHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
}

async function hmac(segredo, texto) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return bytesParaHex(await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(texto)));
}

function aleatorioHex(bytes) {
  return bytesParaHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

/** Código no formato XXXX-XXXX-XXXX (sorteio sem viés, 31 símbolos). */
function gerarCodigo() {
  let letras = '';
  while (letras.length < 12) {
    const sorteio = crypto.getRandomValues(new Uint8Array(24));
    for (let i = 0; i < sorteio.length && letras.length < 12; i++) {
      if (sorteio[i] < 248) letras += ALFABETO_CODIGO[sorteio[i] % ALFABETO_CODIGO.length]; // 248 = 8 × 31
    }
  }
  return letras.slice(0, 4) + '-' + letras.slice(4, 8) + '-' + letras.slice(8, 12);
}

function normalizarCodigo(texto) {
  return String(texto || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function lerCookies(request) {
  const saida = {};
  (request.headers.get('cookie') || '').split(';').forEach(function (par) {
    const i = par.indexOf('=');
    if (i > 0) saida[par.slice(0, i).trim()] = par.slice(i + 1).trim();
  });
  return saida;
}

function cookie(nome, valor, segundos) {
  return nome + '=' + valor + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + segundos;
}

function ehAdmin(env, discordId) {
  return String(env.ADMIN_DISCORD_ID || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).indexOf(discordId) !== -1;
}

async function lerJson(request) {
  try {
    const corpo = await request.json();
    return corpo && typeof corpo === 'object' ? corpo : null;
  } catch (e) {
    return null;
  }
}

/* ------------------------------------------------------------------------
   Sessão
   ------------------------------------------------------------------------ */

async function usuarioDaSessao(request, env) {
  const token = lerCookies(request)[COOKIE_SESSAO];
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const linha = await env.DB.prepare(
    'SELECT u.discord_id, u.nome, u.avatar FROM sessoes s JOIN usuarios u ON u.discord_id = s.discord_id WHERE s.token_hash = ? AND s.expira_em > ?'
  ).bind(await sha256(token), agora(env)).first();
  return linha || null;
}

async function abrirSessao(env, discordId) {
  const token = aleatorioHex(32);
  const t = agora(env);
  await env.DB.prepare('INSERT INTO sessoes (token_hash, discord_id, criado_em, expira_em) VALUES (?, ?, ?, ?)')
    .bind(await sha256(token), discordId, t, t + SESSAO_DIAS * DIA).run();
  return token;
}

async function acessosAtivos(env, discordId) {
  const { results } = await env.DB.prepare('SELECT escopo, expira_em FROM acessos WHERE discord_id = ? AND expira_em > ? ORDER BY escopo')
    .bind(discordId, agora(env)).all();
  return results || [];
}

/* ------------------------------------------------------------------------
   Login com o Discord
   ------------------------------------------------------------------------ */

function urlDeRetorno(request) {
  return new URL(request.url).origin + '/api/auth/discord/retorno';
}

function iniciarLogin(request, env) {
  if (!env.DISCORD_CLIENT_ID) return erro(503, 'O login ainda não foi configurado.');
  const estado = aleatorioHex(16);
  const destino = new URL('https://discord.com/oauth2/authorize');
  destino.searchParams.set('client_id', env.DISCORD_CLIENT_ID);
  destino.searchParams.set('redirect_uri', urlDeRetorno(request));
  destino.searchParams.set('response_type', 'code');
  destino.searchParams.set('scope', 'identify');
  destino.searchParams.set('state', estado);
  destino.searchParams.set('prompt', 'none');
  return new Response(null, {
    status: 302,
    headers: { location: destino.toString(), 'set-cookie': cookie(COOKIE_ESTADO, estado, 600), 'cache-control': 'no-store' }
  });
}

async function concluirLogin(request, env) {
  const url = new URL(request.url);
  const estado = url.searchParams.get('state');
  const codigo = url.searchParams.get('code');
  if (!estado || !codigo || lerCookies(request)[COOKIE_ESTADO] !== estado) return erro(400, 'Pedido de login inválido ou expirado. Tente entrar de novo.');
  if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET) return erro(503, 'O login ainda não foi configurado.');

  const troca = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code: codigo,
      redirect_uri: urlDeRetorno(request)
    })
  });
  if (!troca.ok) return erro(502, 'O Discord recusou o login. Tente de novo.');
  const { access_token: acesso } = await troca.json();
  const perfilResposta = await fetch('https://discord.com/api/users/@me', { headers: { authorization: 'Bearer ' + acesso } });
  if (!perfilResposta.ok) return erro(502, 'Não foi possível ler o perfil do Discord.');
  const perfil = await perfilResposta.json();
  if (!perfil || !/^[0-9]{5,25}$/.test(String(perfil.id))) return erro(502, 'Resposta inesperada do Discord.');

  const t = agora(env);
  const nome = String(perfil.global_name || perfil.username || 'Jogador').slice(0, 80);
  await env.DB.prepare(
    'INSERT INTO usuarios (discord_id, nome, avatar, criado_em, ultimo_acesso) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(discord_id) DO UPDATE SET nome = excluded.nome, avatar = excluded.avatar, ultimo_acesso = excluded.ultimo_acesso'
  ).bind(String(perfil.id), nome, perfil.avatar ? String(perfil.avatar).slice(0, 80) : null, t, t).run();
  // Limpeza barata: sessões vencidas e tentativas antigas
  await env.DB.prepare('DELETE FROM sessoes WHERE expira_em < ?').bind(t).run();
  await env.DB.prepare('DELETE FROM tentativas WHERE criado_em < ?').bind(t - DIA).run();

  const token = await abrirSessao(env, String(perfil.id));
  const cabecalhos = new Headers({ location: '/?conta=ok', 'cache-control': 'no-store' });
  cabecalhos.append('set-cookie', cookie(COOKIE_SESSAO, token, SESSAO_DIAS * DIA));
  cabecalhos.append('set-cookie', cookie(COOKIE_ESTADO, '', 0));
  return new Response(null, { status: 302, headers: cabecalhos });
}

async function sair(request, env) {
  const token = lerCookies(request)[COOKIE_SESSAO];
  if (token && /^[0-9a-f]{64}$/.test(token)) {
    await env.DB.prepare('DELETE FROM sessoes WHERE token_hash = ?').bind(await sha256(token)).run();
  }
  return resposta({ ok: true }, 200, { 'set-cookie': cookie(COOKIE_SESSAO, '', 0) });
}

async function quemSou(request, env) {
  const usuario = await usuarioDaSessao(request, env);
  if (!usuario) return resposta({ configurado: !!env.DISCORD_CLIENT_ID, conectado: false });
  return resposta({
    configurado: true,
    conectado: true,
    nuvem: await nuvemAtiva(env),
    usuario: { id: usuario.discord_id, nome: usuario.nome, avatar: usuario.avatar },
    admin: ehAdmin(env, usuario.discord_id),
    acessos: await acessosAtivos(env, usuario.discord_id),
    campanhas: await campanhasAtivas(env)
  });
}

/* ------------------------------------------------------------------------
   Códigos de acesso
   ------------------------------------------------------------------------ */

async function resgatar(request, env, usuario) {
  const corpo = await lerJson(request);
  const normalizado = normalizarCodigo(corpo && corpo.codigo);
  if (normalizado.length !== 12) return erro(400, 'Digite o código completo (12 letras e números).');
  if (!env.SEGREDO) return erro(503, 'O servidor ainda não foi configurado.');

  const t = agora(env);
  const recentes = await env.DB.prepare('SELECT COUNT(*) AS n FROM tentativas WHERE discord_id = ? AND criado_em > ?')
    .bind(usuario.discord_id, t - 3600).first();
  if (recentes && recentes.n >= TENTATIVAS_POR_HORA) return erro(429, 'Muitas tentativas. Espere um pouco e tente de novo.');
  await env.DB.prepare('INSERT INTO tentativas (discord_id, criado_em) VALUES (?, ?)').bind(usuario.discord_id, t).run();

  const hash = await hmac(env.SEGREDO, normalizado);
  const linha = await env.DB.prepare('SELECT id, escopos, dias, para_discord_id, expira_em, usado_em, revogado FROM codigos WHERE hash = ?').bind(hash).first();
  // Mesma mensagem para código inexistente, usado, vencido ou de outra pessoa: não dá pista a quem chuta
  const invalido = erro(400, 'Código inválido, já usado ou vencido.');
  if (!linha || linha.revogado || linha.usado_em || linha.expira_em <= t) return invalido;
  if (linha.para_discord_id && linha.para_discord_id !== usuario.discord_id) return invalido;

  const reivindicado = await env.DB.prepare('UPDATE codigos SET usado_por = ?, usado_em = ? WHERE id = ? AND usado_em IS NULL AND revogado = 0')
    .bind(usuario.discord_id, t, linha.id).run();
  if (!reivindicado.meta || reivindicado.meta.changes !== 1) return invalido;

  const escopos = JSON.parse(linha.escopos);
  for (const escopo of escopos) {
    const atual = await env.DB.prepare('SELECT expira_em FROM acessos WHERE discord_id = ? AND escopo = ?').bind(usuario.discord_id, escopo).first();
    const base = atual && atual.expira_em > t ? atual.expira_em : t; // renovar soma aos dias que sobram
    await env.DB.prepare(
      'INSERT INTO acessos (discord_id, escopo, expira_em, origem_codigo) VALUES (?, ?, ?, ?) ' +
      'ON CONFLICT(discord_id, escopo) DO UPDATE SET expira_em = excluded.expira_em, origem_codigo = excluded.origem_codigo'
    ).bind(usuario.discord_id, escopo, base + linha.dias * DIA, linha.id).run();
  }
  return resposta({ ok: true, acessos: await acessosAtivos(env, usuario.discord_id) });
}

/* ------------------------------------------------------------------------
   Conteúdo protegido
   ------------------------------------------------------------------------ */

async function lerConteudo(env, usuario, escopo) {
  if (!ESCOPO_VALIDO.test(escopo)) return erro(400, 'Conteúdo inexistente.');
  let expira = null;
  if (ehAdmin(env, usuario.discord_id)) {
    expira = agora(env) + DIA; // o admin sempre lê (para conferir o que publicou)
  } else {
    const acesso = await env.DB.prepare('SELECT expira_em FROM acessos WHERE discord_id = ? AND escopo = ? AND expira_em > ?')
      .bind(usuario.discord_id, escopo, agora(env)).first();
    if (!acesso) return erro(403, 'Você não tem acesso a este conteúdo. Resgate um código válido.');
    expira = acesso.expira_em;
  }
  const { results } = await env.DB.prepare('SELECT chave, titulo, texto, ordem FROM conteudo WHERE escopo = ? ORDER BY ordem, chave').bind(escopo).all();
  return resposta({ escopo: escopo, expira_em: expira, itens: results || [] });
}

/* ------------------------------------------------------------------------
   Admin
   ------------------------------------------------------------------------ */

function inteiroEntre(valor, minimo, maximo, padrao) {
  const n = Number(valor);
  if (valor === undefined || valor === null || valor === '') return padrao;
  return Number.isInteger(n) && n >= minimo && n <= maximo ? n : NaN;
}

async function criarCodigo(request, env, usuario) {
  if (!env.SEGREDO) return erro(503, 'O servidor ainda não foi configurado.');
  const corpo = await lerJson(request);
  if (!corpo) return erro(400, 'Pedido inválido.');
  const escopos = Array.isArray(corpo.escopos) ? Array.from(new Set(corpo.escopos.map(String))) : [];
  if (!escopos.length || escopos.length > 20 || !escopos.every(function (e) { return ESCOPO_VALIDO.test(e); })) return erro(400, 'Informe de 1 a 20 conteúdos (letras minúsculas, números e hífen).');
  const dias = inteiroEntre(corpo.dias, 1, 365, 30);
  const horas = inteiroEntre(corpo.validadeHoras, 1, 168, 24);
  if (Number.isNaN(dias) || Number.isNaN(horas)) return erro(400, 'Dias (1 a 365) e validade do código (1 a 168 horas) precisam ser números inteiros.');
  const rotulo = String(corpo.rotulo || '').trim().slice(0, 80);
  if (!rotulo) return erro(400, 'Dê um nome para o código (para quem ele é).');
  const para = corpo.paraDiscordId ? String(corpo.paraDiscordId).trim() : null;
  if (para && !/^[0-9]{5,25}$/.test(para)) return erro(400, 'O ID do Discord deve ter só números.');

  const codigo = gerarCodigo();
  const t = agora(env);
  const resultado = await env.DB.prepare(
    'INSERT INTO codigos (hash, rotulo, escopos, dias, para_discord_id, criado_em, expira_em) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(await hmac(env.SEGREDO, normalizarCodigo(codigo)), rotulo, JSON.stringify(escopos), dias, para, t, t + horas * 3600).run();
  // O código em texto só aparece agora: no banco fica apenas o hash
  return resposta({ ok: true, id: resultado.meta.last_row_id, codigo: codigo, expira_em: t + horas * 3600, dias: dias, escopos: escopos });
}

async function listarCodigos(env) {
  const { results } = await env.DB.prepare(
    'SELECT c.id, c.rotulo, c.escopos, c.dias, c.para_discord_id, c.criado_em, c.expira_em, c.usado_em, c.revogado, u.nome AS usado_por_nome ' +
    'FROM codigos c LEFT JOIN usuarios u ON u.discord_id = c.usado_por ORDER BY c.id DESC LIMIT 100'
  ).all();
  return resposta({ codigos: (results || []).map(function (c) { return Object.assign({}, c, { escopos: JSON.parse(c.escopos) }); }) });
}

async function revogarCodigo(env, id) {
  const r = await env.DB.prepare('UPDATE codigos SET revogado = 1 WHERE id = ?').bind(id).run();
  return r.meta && r.meta.changes ? resposta({ ok: true }) : erro(404, 'Código não encontrado.');
}

async function listarAcessos(env) {
  const { results } = await env.DB.prepare(
    'SELECT a.discord_id, u.nome, a.escopo, a.expira_em FROM acessos a LEFT JOIN usuarios u ON u.discord_id = a.discord_id WHERE a.expira_em > ? ORDER BY u.nome, a.escopo'
  ).bind(agora(env)).all();
  return resposta({ acessos: results || [] });
}

async function revogarAcesso(request, env) {
  const corpo = await lerJson(request);
  if (!corpo || !/^[0-9]{5,25}$/.test(String(corpo.discordId)) || !ESCOPO_VALIDO.test(String(corpo.escopo))) return erro(400, 'Pedido inválido.');
  await env.DB.prepare('DELETE FROM acessos WHERE discord_id = ? AND escopo = ?').bind(String(corpo.discordId), String(corpo.escopo)).run();
  return resposta({ ok: true });
}

async function listarEscoposDeConteudo(env) {
  const { results } = await env.DB.prepare('SELECT escopo, COUNT(*) AS itens, MAX(atualizado_em) AS atualizado_em FROM conteudo GROUP BY escopo ORDER BY escopo').all();
  return resposta({ escopos: results || [] });
}

async function publicarConteudo(request, env, escopo) {
  if (!ESCOPO_VALIDO.test(escopo)) return erro(400, 'Nome de conteúdo inválido (use minúsculas, números e hífen).');
  const corpo = await lerJson(request);
  const itens = corpo && Array.isArray(corpo.itens) ? corpo.itens : null;
  if (!itens || itens.length > LIMITE_ITENS) return erro(400, 'Envie { "itens": [...] } com até ' + LIMITE_ITENS + ' itens.');
  const chaves = new Set();
  const limpos = [];
  for (let i = 0; i < itens.length; i++) {
    const it = itens[i] || {};
    const chave = String(it.chave || '');
    const titulo = String(it.titulo || '').slice(0, 200);
    const texto = String(it.texto || '');
    if (!CHAVE_VALIDA.test(chave) || chaves.has(chave) || !titulo || !texto || texto.length > LIMITE_TEXTO) {
      return erro(400, 'Item ' + (i + 1) + ' inválido: chave única (letras, números, ponto, hífen), título e texto (até ' + LIMITE_TEXTO + ' caracteres).');
    }
    chaves.add(chave);
    limpos.push({ chave: chave, titulo: titulo, texto: texto, ordem: Number.isInteger(it.ordem) ? it.ordem : i });
  }
  const t = agora(env);
  const comandos = [env.DB.prepare('DELETE FROM conteudo WHERE escopo = ?').bind(escopo)];
  limpos.forEach(function (it) {
    comandos.push(env.DB.prepare('INSERT INTO conteudo (escopo, chave, titulo, texto, ordem, atualizado_em) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(escopo, it.chave, it.titulo, it.texto, it.ordem, t));
  });
  await env.DB.batch(comandos);
  return resposta({ ok: true, itens: limpos.length });
}

async function apagarConteudo(env, escopo) {
  if (!ESCOPO_VALIDO.test(escopo)) return erro(400, 'Nome de conteúdo inválido.');
  const existente = await env.DB.prepare('SELECT COUNT(*) AS n FROM conteudo WHERE escopo = ?').bind(escopo).first();
  await env.DB.prepare('DELETE FROM conteudo WHERE escopo = ?').bind(escopo).run();
  return resposta({ ok: true, apagados: existente ? existente.n : 0 });
}

/* ------------------------------------------------------------------------
   Fichas na nuvem (da conta)
   ------------------------------------------------------------------------ */

const MSG_SEM_NUVEM = 'A nuvem ainda não foi ativada neste banco (rode o worker/schema.sql de novo no Console do D1).';

function tamanhoEmBytes(texto) {
  return new TextEncoder().encode(texto).length;
}

/** Lê { dados, baseRev } do corpo e confere o tamanho e o formato. Devolve { dados, texto, baseRev } ou { erro: Response }. */
async function lerFichaDoCorpo(request) {
  // Recusa antes de ler um corpo claramente grande demais
  if (Number(request.headers.get('content-length')) > LIMITE_BYTES_FICHA * 2) return { erro: erro(413, 'A ficha é grande demais para a nuvem.') };
  const bruto = await request.text();
  if (tamanhoEmBytes(bruto) > LIMITE_BYTES_FICHA + 1000) return { erro: erro(413, 'A ficha é grande demais para a nuvem (limite de ' + Math.round(LIMITE_BYTES_FICHA / 1000) + ' mil caracteres; o retrato pesa bastante).') };
  let corpo = null;
  try { corpo = JSON.parse(bruto); } catch (e) { corpo = null; }
  if (!corpo || typeof corpo !== 'object' || !corpo.dados || typeof corpo.dados !== 'object' || Array.isArray(corpo.dados)) return { erro: erro(400, 'Envie { "dados": { ...ficha }, "baseRev": número }.') };
  const baseRev = corpo.baseRev === undefined || corpo.baseRev === null ? 0 : Number(corpo.baseRev);
  if (!Number.isInteger(baseRev) || baseRev < 0) return { erro: erro(400, 'baseRev inválido.') };
  const texto = JSON.stringify(corpo.dados);
  if (tamanhoEmBytes(texto) > LIMITE_BYTES_FICHA) return { erro: erro(413, 'A ficha é grande demais para a nuvem (limite de ' + Math.round(LIMITE_BYTES_FICHA / 1000) + ' mil caracteres; o retrato pesa bastante).') };
  return { dados: corpo.dados, texto: texto, baseRev: baseRev };
}

/** Nome, classe e NEX para a lista (a ficha vem de fora: tudo cortado e conferido). */
function resumoDaFicha(dados) {
  const ident = dados && typeof dados.identificacao === 'object' && dados.identificacao ? dados.identificacao : {};
  const nex = Number(ident.nex);
  return {
    nome: String(ident.nome || '').slice(0, 200),
    classe: String(ident.classe || '').slice(0, 40),
    nex: Number.isFinite(nex) ? Math.max(0, Math.min(99, Math.trunc(nex))) : 0
  };
}

async function listarFichasNuvem(env, usuario) {
  const { results } = await env.DB.prepare(
    'SELECT f.id, f.nome, f.classe, f.nex, f.rev, f.atualizado_em, l.modo AS link_modo FROM fichas_nuvem f ' +
    'LEFT JOIN links_ficha l ON l.discord_id = f.discord_id AND l.ficha_id = f.id WHERE f.discord_id = ? ORDER BY f.atualizado_em DESC'
  ).bind(usuario.discord_id).all();
  return resposta({
    limite: LIMITE_FICHAS_NUVEM,
    fichas: (results || []).map(function (f) {
      return { id: f.id, nome: f.nome, classe: f.classe, nex: f.nex, rev: f.rev, atualizado_em: f.atualizado_em, link: f.link_modo || null };
    })
  });
}

async function lerFichaNuvem(env, usuario, id) {
  const f = await env.DB.prepare('SELECT id, dados, rev, atualizado_em FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(usuario.discord_id, id).first();
  if (!f) return erro(404, 'Ficha não encontrada na nuvem.');
  return resposta({ id: f.id, rev: f.rev, atualizado_em: f.atualizado_em, dados: JSON.parse(f.dados) });
}

/**
 * Grava uma ficha da conta com controle de versão: baseRev é a versão em que a
 * pessoa se baseou (0 = ficha nova). Se a versão da nuvem mudou, devolve 409 com
 * a versão atual (quem chama decide o que fazer, sem perder nada).
 * quemEditou: o id de quem gravou (o dono, ou quem editou pelo link).
 */
async function gravarFichaNuvem(env, donoId, id, entrada, quemEditou) {
  const t = agora(env);
  const atual = await env.DB.prepare('SELECT rev FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(donoId, id).first();
  const r = resumoDaFicha(entrada.dados);
  if (!atual) {
    if (entrada.baseRev !== 0) return resposta({ erro: 'Esta ficha não existe mais na nuvem.', apagada: true }, 409);
    const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM fichas_nuvem WHERE discord_id = ?').bind(donoId).first();
    if (total && total.n >= LIMITE_FICHAS_NUVEM) return erro(403, 'Limite de ' + LIMITE_FICHAS_NUVEM + ' fichas na nuvem atingido. Exclua alguma para enviar outra.');
    await env.DB.prepare(
      'INSERT INTO fichas_nuvem (discord_id, id, nome, classe, nex, dados, rev, criado_em, atualizado_em, atualizado_por) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)'
    ).bind(donoId, id, r.nome, r.classe, r.nex, entrada.texto, t, t, quemEditou).run();
    return resposta({ ok: true, rev: 1, atualizado_em: t });
  }
  // Só grava se ninguém mexeu desde a versão em que a pessoa se baseou (compara e troca num comando só)
  const feito = await env.DB.prepare(
    'UPDATE fichas_nuvem SET nome = ?, classe = ?, nex = ?, dados = ?, rev = rev + 1, atualizado_em = ?, atualizado_por = ? WHERE discord_id = ? AND id = ? AND rev = ?'
  ).bind(r.nome, r.classe, r.nex, entrada.texto, t, quemEditou, donoId, id, entrada.baseRev).run();
  if (!feito.meta || feito.meta.changes !== 1) {
    const agoraNaNuvem = await env.DB.prepare('SELECT rev, atualizado_em FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(donoId, id).first();
    return resposta({ erro: 'A ficha mudou na nuvem desde a última vez que você a leu.', conflito: true, rev: agoraNaNuvem ? agoraNaNuvem.rev : null, atualizado_em: agoraNaNuvem ? agoraNaNuvem.atualizado_em : null }, 409);
  }
  return resposta({ ok: true, rev: entrada.baseRev + 1, atualizado_em: t });
}

async function enviarFichaNuvem(request, env, usuario, id) {
  const entrada = await lerFichaDoCorpo(request);
  if (entrada.erro) return entrada.erro;
  return gravarFichaNuvem(env, usuario.discord_id, id, entrada, usuario.discord_id);
}

async function apagarFichaNuvem(env, usuario, id) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM links_ficha WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id),
    env.DB.prepare('DELETE FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(usuario.discord_id, id)
  ]);
  // A ficha sai das campanhas. Fora do batch e num try: sem as tabelas de campanha, excluir continua funcionando
  try {
    await env.DB.prepare('DELETE FROM campanha_fichas WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id).run();
  } catch (e) { /* tabelas de campanha ainda não criadas */ }
  return resposta({ ok: true });
}

/* ------------------------------------------------------------------------
   Link de compartilhamento ("ver" ou "editar")
   ------------------------------------------------------------------------ */

async function lerLinkDaFicha(env, usuario, id) {
  const l = await env.DB.prepare('SELECT token, modo, criado_em FROM links_ficha WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id).first();
  return resposta({ link: l ? { token: l.token, modo: l.modo, criado_em: l.criado_em } : null });
}

/** Liga o link (ou muda o modo). corpo.novo = true troca o token: o link antigo para de funcionar. */
async function definirLinkDaFicha(request, env, usuario, id) {
  const corpo = await lerJson(request);
  const modo = corpo && String(corpo.modo);
  if (MODOS_LINK.indexOf(modo) === -1) return erro(400, 'O modo do link é "ver" ou "editar".');
  const existe = await env.DB.prepare('SELECT 1 AS x FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(usuario.discord_id, id).first();
  if (!existe) return erro(404, 'Salve a ficha na nuvem antes de compartilhar.');
  const atual = await env.DB.prepare('SELECT token FROM links_ficha WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id).first();
  const t = agora(env);
  if (atual && !(corpo && corpo.novo === true)) {
    await env.DB.prepare('UPDATE links_ficha SET modo = ? WHERE token = ?').bind(modo, atual.token).run();
    return resposta({ link: { token: atual.token, modo: modo } });
  }
  const token = aleatorioHex(24);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM links_ficha WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id),
    env.DB.prepare('INSERT INTO links_ficha (token, discord_id, ficha_id, modo, criado_em) VALUES (?, ?, ?, ?, ?)').bind(token, usuario.discord_id, id, modo, t)
  ]);
  return resposta({ link: { token: token, modo: modo } });
}

async function apagarLinkDaFicha(env, usuario, id) {
  await env.DB.prepare('DELETE FROM links_ficha WHERE discord_id = ? AND ficha_id = ?').bind(usuario.discord_id, id).run();
  return resposta({ ok: true });
}

/** A ficha e o modo por trás de um token (ou null). */
async function acharLink(env, token) {
  if (!TOKEN_LINK_VALIDO.test(token)) return null;
  return env.DB.prepare(
    'SELECT l.modo, l.discord_id AS dono_id, l.ficha_id, f.dados, f.rev, f.atualizado_em, u.nome AS dono_nome ' +
    'FROM links_ficha l JOIN fichas_nuvem f ON f.discord_id = l.discord_id AND f.id = l.ficha_id LEFT JOIN usuarios u ON u.discord_id = l.discord_id WHERE l.token = ?'
  ).bind(token).first();
}

/** Qualquer pessoa com o link vê a ficha (sem login). ?rev=N devolve só { igual: true } se nada mudou. */
async function abrirLink(request, env, token) {
  const l = await acharLink(env, token);
  if (!l) return erro(404, 'Este link não existe mais ou foi desativado.');
  const usuario = await usuarioDaSessao(request, env);
  const seu = Boolean(usuario) && usuario.discord_id === l.dono_id;
  const visto = Number(new URL(request.url).searchParams.get('rev'));
  const base = { modo: l.modo, dono: l.dono_nome || 'Jogador', rev: l.rev, atualizado_em: l.atualizado_em, id: l.ficha_id, seu: seu, conectado: Boolean(usuario) };
  if (Number.isInteger(visto) && visto === l.rev) return resposta(Object.assign({ igual: true }, base));
  return resposta(Object.assign({ dados: JSON.parse(l.dados) }, base));
}

/** Edição por link: só com login e só se o dono liberou "editar". Segue a mesma regra de versão (409). */
async function editarPorLink(request, env, usuario, token) {
  const l = await acharLink(env, token);
  if (!l) return erro(404, 'Este link não existe mais ou foi desativado.');
  if (l.modo !== 'editar') return erro(403, 'Este link é só para visualizar.');
  const entrada = await lerFichaDoCorpo(request);
  if (entrada.erro) return entrada.erro;
  return gravarFichaNuvem(env, l.dono_id, l.ficha_id, entrada, usuario.discord_id);
}

async function nuvemAtiva(env) {
  try {
    await env.DB.prepare('SELECT 1 AS x FROM fichas_nuvem LIMIT 1').first();
    await env.DB.prepare('SELECT 1 AS x FROM links_ficha LIMIT 1').first();
    return true;
  } catch (e) {
    return false;
  }
}

/* ------------------------------------------------------------------------
   Campanhas
   Quem cria é o mestre (campanhas.mestre_id); quem entra pelo link de convite
   é jogador (campanha_membros). A ficha na campanha é uma referência à ficha
   da conta (fichas_nuvem), não uma cópia. Quem não participa recebe sempre o
   mesmo 404, e nenhuma resposta traz o discord_id de ninguém.
   ------------------------------------------------------------------------ */

const ID_CAMPANHA_VALIDO = /^[0-9a-f]{32}$/;
const TOKEN_CONVITE_VALIDO = /^[0-9a-f]{48}$/;
const REF_VALIDA = /^[1-9][0-9]{0,11}$/;
const BANNER_VALIDO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const LIMITE_NOME_CAMPANHA = 80;
const LIMITE_DESCRICAO = 2000;
const LIMITE_BANNER = 200000;
const LIMITE_BYTES_CAMPANHA = 300000;
const LIMITE_BYTES_PEDIDO_CURTO = 2000;  // { fichaId }
const LIMITE_CAMPANHAS_CRIADAS = 10;
const LIMITE_PARTICIPACOES = 50;
const LIMITE_JOGADORES = 20;
const LIMITE_FICHAS_CAMPANHA = 30;
const MSG_SEM_CAMPANHAS = 'As campanhas ainda não foram ativadas neste banco (rode o worker/schema.sql de novo no Console do D1).';
const MSG_CAMPANHA_NAO_ENCONTRADA = 'Campanha não encontrada (ou você não participa dela).';
const MSG_SO_MESTRE = 'Só o mestre pode fazer isso.';
const MSG_CONVITE_NAO_EXISTE = 'Este convite não existe mais: a campanha foi excluída ou o mestre gerou um link novo.';
const MSG_FICHA_CAMPANHA_NAO_ENCONTRADA = 'Ficha não encontrada nesta campanha.';
const CONTROLES = /[\u0000-\u0008\u000B-\u001F\u007F]/g; // caracteres de controle, menos tab e quebra de linha

/** Lê o corpo até `limite` bytes (para no meio se passar). Devolve o texto ou null se for grande demais. */
async function lerTextoLimitado(request, limite) {
  if (Number(request.headers.get('content-length')) > limite) return null;
  if (!request.body) return '';
  const leitor = request.body.getReader();
  const partes = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > limite) {
      await leitor.cancel();
      return null;
    }
    partes.push(value);
  }
  const junto = new Uint8Array(total);
  let pos = 0;
  partes.forEach(function (p) { junto.set(p, pos); pos += p.byteLength; });
  return new TextDecoder().decode(junto);
}

/** Lê um objeto JSON do corpo (padrão de lerFichaDoCorpo). Devolve { corpo } ou { erro: Response }. */
async function lerCorpoCampanha(request, limite) {
  const texto = await lerTextoLimitado(request, limite || LIMITE_BYTES_CAMPANHA);
  if (texto === null) return { erro: erro(413, 'O pedido é grande demais (o banner pesa bastante).') };
  let corpo = null;
  try { corpo = JSON.parse(texto); } catch (e) { corpo = null; }
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return { erro: erro(400, 'Pedido inválido.') };
  return { corpo: corpo };
}

/** Valida e normaliza nome, descrição, banner e (só ao editar) fichas_abertas. Devolve { campos } ou { erro }. */
function limparCamposCampanha(corpo, parcial) {
  const campos = {};
  if (!parcial || corpo.nome !== undefined) {
    if (typeof corpo.nome !== 'string') return { erro: erro(400, 'Dê um nome à campanha.') };
    const nome = corpo.nome.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!nome) return { erro: erro(400, 'Dê um nome à campanha.') };
    if (nome.length > LIMITE_NOME_CAMPANHA) return { erro: erro(400, 'O nome da campanha pode ter até ' + LIMITE_NOME_CAMPANHA + ' caracteres.') };
    campos.nome = nome;
  }
  if (corpo.descricao !== undefined) {
    if (typeof corpo.descricao !== 'string') return { erro: erro(400, 'A descrição precisa ser um texto.') };
    const descricao = corpo.descricao.replace(/\r\n?/g, '\n').replace(CONTROLES, '').trim();
    if (descricao.length > LIMITE_DESCRICAO) return { erro: erro(400, 'A descrição pode ter até 2.000 caracteres.') };
    campos.descricao = descricao;
  }
  if (corpo.banner !== undefined) {
    const banner = corpo.banner;
    if (typeof banner !== 'string' || (banner !== '' && (banner.length > LIMITE_BANNER || !BANNER_VALIDO.test(banner)))) {
      return { erro: erro(400, 'O banner precisa ser uma imagem JPEG reduzida (até ' + Math.round(LIMITE_BANNER / 1000) + ' mil caracteres).') };
    }
    campos.banner = banner;
  }
  if (parcial && corpo.fichas_abertas !== undefined) {
    if (typeof corpo.fichas_abertas !== 'boolean') return { erro: erro(400, 'fichas_abertas precisa ser verdadeiro ou falso.') };
    campos.fichas_abertas = corpo.fichas_abertas ? 1 : 0;
  }
  if (parcial && !Object.keys(campos).length) return { erro: erro(400, 'Nada para alterar.') };
  return { campos: campos };
}

/** Papel de quem pede na campanha: { c, papel: 'mestre' | 'jogador' } ou null (não existe ou não participa). */
async function acessoCampanha(env, usuario, id) {
  const c = await env.DB.prepare('SELECT id, mestre_id, nome, fichas_abertas FROM campanhas WHERE id = ?').bind(id).first();
  if (!c) return null;
  if (c.mestre_id === usuario.discord_id) return { c: c, papel: 'mestre' };
  const membro = await env.DB.prepare('SELECT 1 AS x FROM campanha_membros WHERE campanha_id = ? AND discord_id = ?').bind(id, usuario.discord_id).first();
  return membro ? { c: c, papel: 'jogador' } : null;
}

function campanhaParaResposta(linha, mestreNome) {
  return {
    id: linha.id,
    nome: linha.nome,
    descricao: linha.descricao,
    banner: linha.banner,
    fichas_abertas: !!linha.fichas_abertas,
    mestre: mestreNome || 'Jogador',
    criado_em: linha.criado_em,
    atualizado_em: linha.atualizado_em
  };
}

/** { campanha, papel } e, só para o mestre, o token do convite. */
async function respostaDaCampanha(env, id, papel) {
  const c = await env.DB.prepare(
    'SELECT c.id, c.nome, c.descricao, c.banner, c.convite, c.fichas_abertas, c.criado_em, c.atualizado_em, u.nome AS mestre_nome ' +
    'FROM campanhas c LEFT JOIN usuarios u ON u.discord_id = c.mestre_id WHERE c.id = ?'
  ).bind(id).first();
  if (!c) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  const saida = { campanha: campanhaParaResposta(c, c.mestre_nome), papel: papel };
  if (papel === 'mestre') saida.convite = c.convite;
  return resposta(saida);
}

async function campanhasAtivas(env) {
  try {
    await env.DB.prepare('SELECT 1 AS x FROM campanhas LIMIT 1').first();
    await env.DB.prepare('SELECT 1 AS x FROM campanha_membros LIMIT 1').first();
    await env.DB.prepare('SELECT 1 AS x FROM campanha_fichas LIMIT 1').first();
    return true;
  } catch (e) {
    return false;
  }
}

/** Ordem alfabética do português (acentos e maiúsculas não contam); nome vazio vai para o fim. */
function ordenarPorNome(lista, campo) {
  return lista.slice().sort(function (a, b) {
    const x = String(a[campo] || '');
    const y = String(b[campo] || '');
    if (!x || !y) return x ? -1 : (y ? 1 : 0);
    return x.localeCompare(y, 'pt-BR', { sensitivity: 'base' });
  });
}

async function listarCampanhas(env, usuario) {
  const { results } = await env.DB.prepare(
    'SELECT c.id, c.nome, c.banner, c.mestre_id, u.nome AS mestre_nome ' +
    'FROM campanhas c LEFT JOIN usuarios u ON u.discord_id = c.mestre_id ' +
    'WHERE c.mestre_id = ? OR c.id IN (SELECT campanha_id FROM campanha_membros WHERE discord_id = ?)'
  ).bind(usuario.discord_id, usuario.discord_id).all();
  const lista = (results || []).map(function (c) {
    return { id: c.id, nome: c.nome, banner: c.banner, papel: c.mestre_id === usuario.discord_id ? 'mestre' : 'jogador', mestre: c.mestre_nome || 'Jogador' };
  });
  return resposta({ campanhas: ordenarPorNome(lista, 'nome') });
}

async function criarCampanha(request, env, usuario) {
  const lido = await lerCorpoCampanha(request);
  if (lido.erro) return lido.erro;
  const limpo = limparCamposCampanha(lido.corpo, false);
  if (limpo.erro) return limpo.erro;
  const c = Object.assign({ descricao: '', banner: '' }, limpo.campos, {
    id: aleatorioHex(16), convite: aleatorioHex(24), fichas_abertas: 0, criado_em: agora(env)
  });
  c.atualizado_em = c.criado_em;
  // O limite é conferido no próprio INSERT: dois pedidos ao mesmo tempo não passam dele
  const feito = await env.DB.prepare(
    'INSERT INTO campanhas (id, mestre_id, nome, descricao, banner, convite, fichas_abertas, criado_em, atualizado_em) ' +
    'SELECT ?, ?, ?, ?, ?, ?, 0, ?, ? WHERE (SELECT COUNT(*) FROM campanhas WHERE mestre_id = ?) < ?'
  ).bind(c.id, usuario.discord_id, c.nome, c.descricao, c.banner, c.convite, c.criado_em, c.atualizado_em, usuario.discord_id, LIMITE_CAMPANHAS_CRIADAS).run();
  if (!feito.meta || feito.meta.changes !== 1) return erro(403, 'Limite de ' + LIMITE_CAMPANHAS_CRIADAS + ' campanhas criadas atingido. Exclua alguma para criar outra.');
  return resposta({ campanha: campanhaParaResposta(c, usuario.nome), papel: 'mestre', convite: c.convite });
}

async function lerCampanha(env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  return respostaDaCampanha(env, id, a.papel);
}

async function editarCampanha(request, env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel !== 'mestre') return erro(403, MSG_SO_MESTRE);
  const lido = await lerCorpoCampanha(request);
  if (lido.erro) return lido.erro;
  const limpo = limparCamposCampanha(lido.corpo, true);
  if (limpo.erro) return limpo.erro;
  // Os nomes das colunas vêm só de limparCamposCampanha (lista fixa), nunca do pedido
  const colunas = Object.keys(limpo.campos);
  const valores = colunas.map(function (k) { return limpo.campos[k]; });
  await env.DB.prepare('UPDATE campanhas SET ' + colunas.map(function (k) { return k + ' = ?'; }).join(', ') + ', atualizado_em = ? WHERE id = ? AND mestre_id = ?')
    .bind(...valores, agora(env), id, usuario.discord_id).run();
  return respostaDaCampanha(env, id, 'mestre');
}

async function excluirCampanha(env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel !== 'mestre') return erro(403, MSG_SO_MESTRE);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM campanha_fichas WHERE campanha_id = ?').bind(id),
    env.DB.prepare('DELETE FROM campanha_membros WHERE campanha_id = ?').bind(id),
    env.DB.prepare('DELETE FROM campanhas WHERE id = ? AND mestre_id = ?').bind(id, usuario.discord_id)
  ]);
  return resposta({ ok: true });
}

/** Gerar link novo: o token antigo para de valer; quem já entrou continua. */
async function novoConvite(env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel !== 'mestre') return erro(403, MSG_SO_MESTRE);
  const convite = aleatorioHex(24);
  await env.DB.prepare('UPDATE campanhas SET convite = ? WHERE id = ? AND mestre_id = ?').bind(convite, id, usuario.discord_id).run();
  return resposta({ convite: convite });
}

async function sairDaCampanha(env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel === 'mestre') return erro(400, 'O mestre não sai da campanha; para encerrá-la, exclua a campanha.');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM campanha_fichas WHERE campanha_id = ? AND discord_id = ?').bind(id, usuario.discord_id),
    env.DB.prepare('DELETE FROM campanha_membros WHERE campanha_id = ? AND discord_id = ?').bind(id, usuario.discord_id)
  ]);
  return resposta({ ok: true });
}

async function acharConvite(env, token) {
  if (!TOKEN_CONVITE_VALIDO.test(token)) return null;
  return env.DB.prepare(
    'SELECT c.id, c.mestre_id, c.nome, c.banner, u.nome AS mestre_nome FROM campanhas c LEFT JOIN usuarios u ON u.discord_id = c.mestre_id WHERE c.convite = ?'
  ).bind(token).first();
}

/** Prévia do convite, sem login (o token de 192 bits é a chave). O id só vai para quem já participa. */
async function verConvite(request, env, token) {
  const c = await acharConvite(env, token);
  if (!c) return erro(404, MSG_CONVITE_NAO_EXISTE);
  const usuario = await usuarioDaSessao(request, env);
  const a = usuario ? await acessoCampanha(env, usuario, c.id) : null;
  const saida = { nome: c.nome, banner: c.banner, mestre: c.mestre_nome || 'Jogador', conectado: Boolean(usuario), papel: a ? a.papel : null };
  if (a) saida.id = c.id;
  return resposta(saida);
}

/** Entrar pelo convite: vira jogador (idempotente). O mestre não entra na própria campanha. */
async function entrarPorConvite(env, usuario, token) {
  const c = await acharConvite(env, token);
  if (!c) return erro(404, MSG_CONVITE_NAO_EXISTE);
  if (c.mestre_id === usuario.discord_id) return resposta({ id: c.id, papel: 'mestre' });
  const jaMembro = async function () {
    return env.DB.prepare('SELECT 1 AS x FROM campanha_membros WHERE campanha_id = ? AND discord_id = ?').bind(c.id, usuario.discord_id).first();
  };
  if (await jaMembro()) return resposta({ id: c.id, papel: 'jogador' });
  // Os dois limites são conferidos no próprio INSERT
  const feito = await env.DB.prepare(
    'INSERT OR IGNORE INTO campanha_membros (campanha_id, discord_id, entrou_em) SELECT ?, ?, ? ' +
    'WHERE (SELECT COUNT(*) FROM campanha_membros WHERE campanha_id = ?) < ? AND (SELECT COUNT(*) FROM campanha_membros WHERE discord_id = ?) < ?'
  ).bind(c.id, usuario.discord_id, agora(env), c.id, LIMITE_JOGADORES, usuario.discord_id, LIMITE_PARTICIPACOES).run();
  if (feito.meta && feito.meta.changes === 1) return resposta({ id: c.id, papel: 'jogador' });
  if (await jaMembro()) return resposta({ id: c.id, papel: 'jogador' }); // entrou por outro pedido ao mesmo tempo
  const jogadores = await env.DB.prepare('SELECT COUNT(*) AS n FROM campanha_membros WHERE campanha_id = ?').bind(c.id).first();
  if (jogadores && jogadores.n >= LIMITE_JOGADORES) return erro(403, 'Esta campanha já tem ' + LIMITE_JOGADORES + ' jogadores.');
  return erro(403, 'Você já participa de ' + LIMITE_PARTICIPACOES + ' campanhas. Saia de alguma para entrar em outra.');
}

/* ---------- Fichas da campanha (referências às fichas da conta) ---------- */

/** O mestre vê todas; o jogador, as próprias e, com a chave ligada, as dos outros. */
function veFichaDaCampanha(a, usuario, donoId) {
  return a.papel === 'mestre' || donoId === usuario.discord_id || !!a.c.fichas_abertas;
}

async function listarFichasCampanha(env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  // O JOIN descarta referências a fichas que não existem mais na conta
  const { results } = await env.DB.prepare(
    'SELECT cf.id AS ref, cf.discord_id, cf.ficha_id, f.nome, f.classe, f.nex, f.rev, f.atualizado_em, u.nome AS dono ' +
    'FROM campanha_fichas cf JOIN fichas_nuvem f ON f.discord_id = cf.discord_id AND f.id = cf.ficha_id ' +
    'LEFT JOIN usuarios u ON u.discord_id = cf.discord_id WHERE cf.campanha_id = ?'
  ).bind(id).all();
  const fichas = [];
  let ocultas = 0;
  (results || []).forEach(function (f) {
    if (!veFichaDaCampanha(a, usuario, f.discord_id)) { ocultas++; return; }
    const minha = f.discord_id === usuario.discord_id;
    const item = { ref: f.ref, nome: f.nome, classe: f.classe, nex: f.nex, dono: f.dono || 'Jogador', minha: minha, rev: f.rev, atualizado_em: f.atualizado_em };
    if (minha) item.ficha_id = f.ficha_id;
    fichas.push(item);
  });
  return resposta({ fichas_abertas: !!a.c.fichas_abertas, fichas: ordenarPorNome(fichas, 'nome'), ocultas: ocultas });
}

/** Só o jogador adiciona, e só uma ficha da própria conta. */
async function adicionarFichaCampanha(request, env, usuario, id) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel === 'mestre') return erro(403, 'Só os jogadores adicionam fichas à campanha.');
  const lido = await lerCorpoCampanha(request, LIMITE_BYTES_PEDIDO_CURTO);
  if (lido.erro) return lido.erro;
  const fichaId = lido.corpo.fichaId;
  if (typeof fichaId !== 'string' || !ID_FICHA_VALIDO.test(fichaId)) return erro(400, 'Id de ficha inválido.');
  const foraDaConta = erro(404, 'Essa ficha não está na sua conta. Ligue "Salvar minhas fichas na conta" e tente de novo.');
  const naConta = async function () {
    return env.DB.prepare('SELECT 1 AS x FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(usuario.discord_id, fichaId).first();
  };
  if (!(await naConta())) return foraDaConta;
  const repetida = erro(409, 'Essa ficha já está na campanha.');
  if (await env.DB.prepare('SELECT 1 AS x FROM campanha_fichas WHERE campanha_id = ? AND discord_id = ? AND ficha_id = ?').bind(id, usuario.discord_id, fichaId).first()) return repetida;
  let feito;
  try {
    // O limite e a ficha na conta são conferidos no próprio INSERT
    feito = await env.DB.prepare(
      'INSERT INTO campanha_fichas (campanha_id, discord_id, ficha_id, adicionada_em) SELECT ?, ?, ?, ? ' +
      'WHERE (SELECT COUNT(*) FROM campanha_fichas WHERE campanha_id = ?) < ? AND EXISTS (SELECT 1 FROM fichas_nuvem WHERE discord_id = ? AND id = ?)'
    ).bind(id, usuario.discord_id, fichaId, agora(env), id, LIMITE_FICHAS_CAMPANHA, usuario.discord_id, fichaId).run();
  } catch (e) {
    if (/UNIQUE constraint failed/i.test(String(e && e.message))) return repetida;
    throw e;
  }
  if (!feito.meta || feito.meta.changes !== 1) {
    if (!(await naConta())) return foraDaConta;
    return erro(403, 'Esta campanha já tem ' + LIMITE_FICHAS_CAMPANHA + ' fichas. Tire alguma para pôr outra.');
  }
  return resposta({ ref: feito.meta.last_row_id });
}

/** A ficha, só para ler. ?rev=N devolve só { igual: true, rev } se nada mudou. */
async function lerFichaCampanha(request, env, usuario, id, ref) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  const f = await env.DB.prepare(
    'SELECT cf.id AS ref, cf.discord_id, cf.ficha_id, f.rev, f.atualizado_em, u.nome AS dono ' +
    'FROM campanha_fichas cf JOIN fichas_nuvem f ON f.discord_id = cf.discord_id AND f.id = cf.ficha_id ' +
    'LEFT JOIN usuarios u ON u.discord_id = cf.discord_id WHERE cf.campanha_id = ? AND cf.id = ?'
  ).bind(id, Number(ref)).first();
  if (!f || !veFichaDaCampanha(a, usuario, f.discord_id)) return erro(404, MSG_FICHA_CAMPANHA_NAO_ENCONTRADA);
  const visto = new URL(request.url).searchParams.get('rev');
  if (visto !== null && Number(visto) === f.rev) return resposta({ igual: true, rev: f.rev });
  const d = await env.DB.prepare('SELECT dados, rev, atualizado_em FROM fichas_nuvem WHERE discord_id = ? AND id = ?').bind(f.discord_id, f.ficha_id).first();
  if (!d) return erro(404, MSG_FICHA_CAMPANHA_NAO_ENCONTRADA);
  const minha = f.discord_id === usuario.discord_id;
  return resposta({ ref: f.ref, dono: f.dono || 'Jogador', minha: minha, ficha_id: minha ? f.ficha_id : null, rev: d.rev, atualizado_em: d.atualizado_em, dados: JSON.parse(d.dados) });
}

/** Tirar da campanha: o dono tira a própria; o mestre, qualquer uma. A ficha continua na conta. */
async function tirarFichaCampanha(env, usuario, id, ref) {
  const a = await acessoCampanha(env, usuario, id);
  if (!a) return erro(404, MSG_CAMPANHA_NAO_ENCONTRADA);
  const f = await env.DB.prepare('SELECT id, discord_id FROM campanha_fichas WHERE campanha_id = ? AND id = ?').bind(id, Number(ref)).first();
  if (!f) return erro(404, MSG_FICHA_CAMPANHA_NAO_ENCONTRADA);
  if (a.papel !== 'mestre' && f.discord_id !== usuario.discord_id) {
    // Quem não vê a ficha nem fica sabendo que ela existe
    return a.c.fichas_abertas ? erro(403, 'Só o dono da ficha ou o mestre pode tirá-la da campanha.') : erro(404, MSG_FICHA_CAMPANHA_NAO_ENCONTRADA);
  }
  await env.DB.prepare('DELETE FROM campanha_fichas WHERE campanha_id = ? AND id = ?').bind(id, f.id).run();
  return resposta({ ok: true });
}

/* ------------------------------------------------------------------------
   Roteador
   ------------------------------------------------------------------------ */

async function tratar(request, env) {
  const url = new URL(request.url);
  const metodo = request.method;
  const caminho = url.pathname.replace(/\/+$/, '') || '/';

  if (!caminho.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(request) : erro(404, 'Não encontrado.');
  if (!env.DB) return erro(503, 'O banco de dados ainda não foi ligado.');

  // Pedidos que mudam algo só valem se vierem do próprio site (contra CSRF)
  if (metodo !== 'GET' && metodo !== 'HEAD' && request.headers.get('origin') !== url.origin) return erro(403, 'Origem não permitida.');

  if (metodo === 'GET' && caminho === '/api/auth/discord') return iniciarLogin(request, env);
  if (metodo === 'GET' && caminho === '/api/auth/discord/retorno') return concluirLogin(request, env);
  if (metodo === 'GET' && caminho === '/api/eu') return quemSou(request, env);

  // Quem tem o link vê a ficha sem entrar (o token de 192 bits é a chave)
  let achado = caminho.match(/^\/api\/link\/([^/]+)$/);
  if (metodo === 'GET' && achado) return abrirLink(request, env, achado[1]);
  // Prévia do convite de campanha, também sem login (o token de 192 bits é a chave)
  achado = caminho.match(/^\/api\/convites\/([^/]+)$/);
  if (metodo === 'GET' && achado) return verConvite(request, env, achado[1]);

  const usuario = await usuarioDaSessao(request, env);
  if (!usuario) return erro(401, 'Entre com o Discord para continuar.');

  if (metodo === 'POST' && caminho === '/api/sair') return sair(request, env);
  if (metodo === 'POST' && caminho === '/api/resgatar') return resgatar(request, env, usuario);

  achado = caminho.match(/^\/api\/link\/([^/]+)$/);
  if (metodo === 'PUT' && achado) return editarPorLink(request, env, usuario, achado[1]);

  if (metodo === 'GET' && caminho === '/api/fichas') return listarFichasNuvem(env, usuario);
  achado = caminho.match(/^\/api\/fichas\/([^/]+)(\/link)?$/);
  if (achado) {
    if (!ID_FICHA_VALIDO.test(achado[1])) return erro(400, 'Id de ficha inválido.');
    if (!achado[2]) {
      if (metodo === 'GET') return lerFichaNuvem(env, usuario, achado[1]);
      if (metodo === 'PUT') return enviarFichaNuvem(request, env, usuario, achado[1]);
      if (metodo === 'DELETE') return apagarFichaNuvem(env, usuario, achado[1]);
    } else {
      if (metodo === 'GET') return lerLinkDaFicha(env, usuario, achado[1]);
      if (metodo === 'PUT') return definirLinkDaFicha(request, env, usuario, achado[1]);
      if (metodo === 'DELETE') return apagarLinkDaFicha(env, usuario, achado[1]);
    }
  }

  if (caminho === '/api/campanhas') {
    if (metodo === 'GET') return listarCampanhas(env, usuario);
    if (metodo === 'POST') return criarCampanha(request, env, usuario);
  }
  achado = caminho.match(/^\/api\/campanhas\/([^/]+)(?:\/(convite|sair|fichas)(?:\/([^/]+))?)?$/);
  if (achado) {
    const [, idCampanha, parte, ref] = achado;
    if (!ID_CAMPANHA_VALIDO.test(idCampanha)) return erro(400, 'Id de campanha inválido.');
    if (ref !== undefined && (parte !== 'fichas' || !REF_VALIDA.test(ref))) return erro(400, 'Ficha da campanha inválida.');
    if (!parte) {
      if (metodo === 'GET') return lerCampanha(env, usuario, idCampanha);
      if (metodo === 'PATCH') return editarCampanha(request, env, usuario, idCampanha);
      if (metodo === 'DELETE') return excluirCampanha(env, usuario, idCampanha);
    }
    if (parte === 'convite' && metodo === 'POST') return novoConvite(env, usuario, idCampanha);
    if (parte === 'sair' && metodo === 'POST') return sairDaCampanha(env, usuario, idCampanha);
    if (parte === 'fichas' && ref === undefined) {
      if (metodo === 'GET') return listarFichasCampanha(env, usuario, idCampanha);
      if (metodo === 'POST') return adicionarFichaCampanha(request, env, usuario, idCampanha);
    }
    if (parte === 'fichas' && ref !== undefined) {
      if (metodo === 'GET') return lerFichaCampanha(request, env, usuario, idCampanha, ref);
      if (metodo === 'DELETE') return tirarFichaCampanha(env, usuario, idCampanha, ref);
    }
  }
  achado = caminho.match(/^\/api\/convites\/([^/]+)$/);
  if (metodo === 'POST' && achado) return entrarPorConvite(env, usuario, achado[1]);

  achado = caminho.match(/^\/api\/conteudo\/([^/]+)$/);
  if (metodo === 'GET' && achado) return lerConteudo(env, usuario, achado[1]);

  if (caminho.startsWith('/api/admin/')) {
    if (!ehAdmin(env, usuario.discord_id)) return erro(403, 'Só o administrador pode fazer isso.');
    if (metodo === 'GET' && caminho === '/api/admin/codigos') return listarCodigos(env);
    if (metodo === 'POST' && caminho === '/api/admin/codigos') return criarCodigo(request, env, usuario);
    achado = caminho.match(/^\/api\/admin\/codigos\/(\d+)\/revogar$/);
    if (metodo === 'POST' && achado) return revogarCodigo(env, Number(achado[1]));
    if (metodo === 'GET' && caminho === '/api/admin/acessos') return listarAcessos(env);
    if (metodo === 'POST' && caminho === '/api/admin/acessos/revogar') return revogarAcesso(request, env);
    if (metodo === 'GET' && caminho === '/api/admin/conteudo') return listarEscoposDeConteudo(env);
    achado = caminho.match(/^\/api\/admin\/conteudo\/([^/]+)$/);
    if (metodo === 'PUT' && achado) return publicarConteudo(request, env, achado[1]);
    if (metodo === 'DELETE' && achado) return apagarConteudo(env, achado[1]);
  }
  return erro(404, 'Não encontrado.');
}

export default {
  async fetch(request, env) {
    try {
      return await tratar(request, env);
    } catch (e) {
      console.error('Erro no Worker:', e && e.message);
      if (/no such table: (fichas_nuvem|links_ficha)/i.test(String(e && e.message))) return erro(503, MSG_SEM_NUVEM);
      if (/no such table: (campanhas|campanha_membros|campanha_fichas)\b/i.test(String(e && e.message))) return erro(503, MSG_SEM_CAMPANHAS);
      return erro(500, 'Erro interno. Tente de novo.');
    }
  }
};

export { gerarCodigo, normalizarCodigo, ehAdmin };
