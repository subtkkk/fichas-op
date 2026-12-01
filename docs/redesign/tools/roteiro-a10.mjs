// Roteiro A.10 do Dossiê OP (redesign): toques até cada uma das 66 funções e roteiro de teclado.
// Só lê o site (servidor local); escreve apenas em --saida. Rotas em rotas-a10.json (ver LEIA-ME.md).
// Uso:
//   node roteiro-a10.mjs --saida <pasta> [--etapa 02] [--so jogo-1,rara-3] [--com-futuras] [--base URL] [--paralelo 4]
//   node roteiro-a10.mjs --teclado --saida <pasta>
// Saída: <saida>/a10.json + a10.md (ou a10-teclado.json + a10-teclado.md com --teclado).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { semente } from './capturar.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..');

/* ------------------------------ CLI ------------------------------ */
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const prox = process.argv[i + 1];
    if (prox === undefined || prox.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = prox; i++; }
  }
}
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const SAIDA = path.resolve(args.saida || path.join(RAIZ, 'evidencias', 'teste-a10'));
const PARALELO = Number(args.paralelo || 4);
const ROTAS = path.resolve(args.rotas || path.join(aqui, 'rotas-a10.json'));
const PLANO = path.resolve(args.plano || path.join(RAIZ, '03-plano.md'));
const FIXTURES = path.resolve(args.fixtures || path.join(RAIZ, 'fixtures'));
const VIEWPORTS = { d: { nome: '1440x900', w: 1440, h: 900, mobile: false, rotulo: 'desktop' }, m: { nome: '390x844', w: 390, h: 844, mobile: true, rotulo: 'celular' } };

/* ------------------------------ ambiente ------------------------------ */
function lerFixtures() {
  const mapa = {};
  for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) mapa[f] = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'ficha-' + f + '.json'), 'utf8'));
  return mapa;
}

async function novaPagina(browser, vp, fixtures, opcoes = {}) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile,
    reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block'
  });
  const conjunto = opcoes.conjunto || 'cheio';
  let fx = fixtures;
  if (opcoes.patch) { // estado pré-ajustado da ficha (não conta toque): { 'recursos.pv.atual': 0 }
    fx = JSON.parse(JSON.stringify(fixtures));
    for (const [caminho, valor] of Object.entries(opcoes.patch)) {
      const partes = caminho.split('.'); let o = fx.combatente.ficha;
      for (const k of partes.slice(0, -1)) o = o[k];
      o[partes[partes.length - 1]] = valor;
    }
  }
  const itens = semente(fx, conjunto, 'escuro', opcoes.fx || 'combatente');
  await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
  const page = await ctx.newPage();
  page.on('dialog', d => d.dismiss().catch(() => {}));
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  return { ctx, page };
}

async function carregar(page, fixtures, rota) {
  const alvo = rota || ('#/ficha/' + fixtures.combatente.ficha.id);
  if (page.url() === 'about:blank') await page.goto(BASE + alvo, { waitUntil: 'load' });
  else { await page.goto(BASE + alvo, { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' }); } // reload: estado e semente zerados
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
}

/* ------------------------------ passos ------------------------------ */
// Estado do controle no navegador: existe? visível? habilitado? dentro da janela e sem nada por cima?
const ESTADO = (sel) => {
  const alvos = Array.from(document.querySelectorAll(sel));
  const IW = window.innerWidth, IH = window.innerHeight;
  const infos = alvos.map((el) => {
    const visivel = el.checkVisibility && el.checkVisibility({ checkVisibilityCSS: true }) && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
    if (!visivel) return { visivel: false };
    const habilitado = !el.disabled && el.getAttribute('aria-disabled') !== 'true' && !el.closest('fieldset:disabled') && !el.closest('[inert]');
    const r = el.getBoundingClientRect();
    // pontos de teste: centro e quatro pontos a 25% das bordas; vale o primeiro com o controle por cima (o toque cai ali)
    const pts = [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.25], [0.5, 0.75]].map(([fx, fy]) => [fx, fy, r.left + r.width * fx, r.top + r.height * fy]);
    const dentro = pts.filter(p => p[2] >= 0 && p[2] < IW && p[3] >= 0 && p[3] < IH);
    const naJanela = dentro.length > 0;
    let livre = false, ponto = null, coberto = null;
    for (const p of dentro) {
      const topo = document.elementFromPoint(p[2], p[3]);
      const ok = Boolean(topo) && (el.contains(topo) || (topo.contains(el) && topo !== document.body && topo !== document.documentElement && topo.tagName !== 'MAIN'));
      if (ok) { livre = true; ponto = { x: Math.round(r.width * p[0]), y: Math.round(r.height * p[1]) }; break; }
      if (!coberto && topo) coberto = topo.tagName.toLowerCase() + (topo.id ? '#' + topo.id : typeof topo.className === 'string' && topo.className ? '.' + topo.className.split(/\s+/)[0] : '');
    }
    return { visivel: true, habilitado, naJanela, livre, ponto, coberto };
  });
  return { total: alvos.length, infos };
};

/** Resolve o primeiro controle que atende (visível, habilitado, na janela, livre). Se nenhum e algum só precisa rolar, rola até ele (conta +r). */
async function resolver(page, sel, ctxRota, { habilitado = true } = {}) {
  const ler = () => page.evaluate(ESTADO, sel);
  let est = await ler();
  const ok = (i) => i.visivel && (!habilitado || i.habilitado) && i.naJanela && i.livre;
  let idx = est.infos.findIndex(ok);
  if (idx < 0 && est.infos.some(i => i.visivel)) { await page.waitForTimeout(300); est = await ler(); idx = est.infos.findIndex(ok); } // transição de aba ou diálogo ainda assentando
  if (idx >= 0) return { idx, rolou: false, ponto: est.infos[idx].ponto };
  // algum visível e habilitado, mas fora da janela ou coberto: tenta rolar até ele
  const cand = est.infos.findIndex(i => i.visivel && (!habilitado || i.habilitado));
  if (cand < 0) {
    const motivo = est.total === 0 ? 'seletor sem elemento' : est.infos.some(i => i.visivel) ? 'visível mas desabilitado' : 'existe mas não está visível';
    throw new Error(motivo + ': ' + sel);
  }
  await page.evaluate(([s, i]) => document.querySelectorAll(s)[i].scrollIntoView({ block: 'center', inline: 'nearest' }), [sel, cand]);
  await page.waitForTimeout(200);
  est = await ler();
  idx = est.infos.findIndex(ok);
  if (idx < 0) { const i = est.infos[cand]; throw new Error('rolou mas continua ' + (i.naJanela ? 'coberto por ' + i.coberto : 'fora da janela') + ': ' + sel); }
  ctxRota.r++; ctxRota.rolagemAuto++;
  return { idx, rolou: true, ponto: est.infos[idx].ponto };
}

async function executarPasso(page, passo, vp, c, fixtures) {
  if (passo.clicar === null) throw new Error('seletor da UI nova ainda não definido (rota futura)');
  if (passo.js !== undefined) {
    await page.evaluate(passo.js); c.passosFeitos.push('js'); await page.waitForTimeout(passo.esperar || 300);
  } else if (passo.clicar !== undefined) {
    const { idx, ponto } = await resolver(page, passo.clicar, c);
    const loc = page.locator(passo.clicar).nth(idx);
    const opc = { timeout: 4000, position: ponto || undefined };
    if (vp.mobile) await loc.tap(opc); else await loc.click(opc);
    c.toques++; c.passosFeitos.push('clicar ' + passo.clicar);
    await page.waitForTimeout(260);
  } else if (passo.tecla !== undefined) {
    await page.keyboard.press(passo.tecla);
    c.teclas++; c.passosFeitos.push('tecla ' + passo.tecla);
    await page.waitForTimeout(260);
  } else if (passo.rolar !== undefined) {
    const n = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return 0; e.scrollIntoView({ block: 'center' }); return 1; }, passo.rolar);
    if (!n) throw new Error('rolar: seletor sem elemento: ' + passo.rolar);
    c.r++; c.passosFeitos.push('rolar ' + passo.rolar);
    await page.waitForTimeout(200);
  } else if (passo.buscarIrPara !== undefined) {
    // Ir para (futuro): abre por Ctrl K, digita o termo, Enter na primeira entrada. Custa 2 toques (A.10: abrir + escolher).
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(250);
    await page.keyboard.type(String(passo.buscarIrPara), { delay: 10 });
    await page.waitForTimeout(200);
    await page.keyboard.press('Enter');
    c.toques += 2; c.passosFeitos.push('buscarIrPara ' + passo.buscarIrPara);
    await page.waitForTimeout(300);
  } else throw new Error('passo desconhecido: ' + JSON.stringify(passo));
}

async function executarRota(page, rota, vp, fixtures) {
  const c = { toques: 0, r: 0, teclas: 0, rolagemAuto: 0, passosFeitos: [] };
  try {
    await carregar(page, fixtures, rota.rotaInicial);
    for (const p of rota.passos || []) await executarPasso(page, p, vp, c, fixtures);
    if (!rota.alvo) throw new Error('rota sem alvo');
    await resolver(page, rota.alvo, c); // visível, habilitado, na janela e livre no fim
    return { ok: true, toques: c.toques, r: c.r, teclas: c.teclas, rolagemAuto: c.rolagemAuto, passos: c.passosFeitos };
  } catch (e) {
    return { ok: false, motivo: String(e.message).split('\n')[0].slice(0, 200), feitos: c.passosFeitos, toques: c.toques };
  }
}

/* ------------------------------ plano: tabela da etapa ------------------------------ */
const CATEGORIAS = { 'jogo': 'jogo', 'preparação': 'prep', 'preparacao': 'prep', 'raras': 'rara', 'rara': 'rara' };
function expandirNumeros(txt) {
  const out = [];
  for (const parte of txt.split(/,|\be\b/)) {
    const m = parte.trim().match(/^(\d+)\s*[–-]\s*(\d+)$/);
    if (m) for (let i = +m[1]; i <= +m[2]; i++) out.push(i);
    else if (/^\d+$/.test(parte.trim())) out.push(+parte.trim());
  }
  return out;
}
/** Lê a tabela "Meta da matriz A.10 por etapa" do plano. Retorna { etapa: { 'jogo-9': ['d'], ... } } ou 'todas'. */
export function lerMetaDoPlano(arquivo, etapa) {
  const linhas = fs.readFileSync(arquivo, 'utf8').split('\n');
  const ini = linhas.findIndex(l => /Meta da matriz A\.10 por etapa/.test(l));
  if (ini < 0) throw new Error('tabela "Meta da matriz A.10 por etapa" não achada em ' + arquivo);
  const alvo = String(etapa).toLowerCase().replace(/^0*(\d)/, '0$1');
  for (let i = ini + 1; i < linhas.length && !/^###? /.test(linhas[i]); i++) {
    const cel = linhas[i].split('|').map(s => s.trim());
    if (cel.length < 3 || !/^\d/.test(cel[1] || '')) continue;
    const rot = cel[1].toLowerCase();
    if (!rot.startsWith(alvo)) continue;
    const viewportsLinha = /\(desktop\)/.test(rot) ? ['d'] : /\(celular\)/.test(rot) ? ['m'] : ['d', 'm'];
    let texto = cel[2].replace(/\*\*/g, '').replace(/\([^)]*\)/g, ' ');
    if (/as 66/i.test(texto)) return { rotulo: cel[1], todas: true, viewports: ['d', 'm'], funcoes: {}, textoBruto: cel[2] };
    const funcoes = {};
    for (const clausula of texto.split(';')) {
      const m = clausula.trim().match(/^(Jogo|Preparação|Preparacao|Raras?)\s+(.*)$/i);
      if (!m) continue;
      const cat = CATEGORIAS[m[1].toLowerCase()];
      let resto = m[2];
      let vps = viewportsLinha;
      if (/só no desktop/i.test(resto)) { vps = ['d']; resto = resto.replace(/só no desktop/ig, ''); }
      if (/nos dois/i.test(resto)) resto = resto.replace(/nos dois/ig, '');
      // trechos como "9 e 10 e 11 nos dois" já foram limpos; sobram números, ranges, "e" e vírgulas
      resto = resto.replace(/[^0-9,–\-e\s]/g, ' ');
      for (const n of expandirNumeros(resto.replace(/\s+/g, ' ').trim().replace(/\s*,\s*/g, ',').replace(/\s+e\s+/g, ','))) funcoes[cat + '-' + n] = vps;
    }
    return { rotulo: cel[1], todas: false, viewports: viewportsLinha, funcoes, textoBruto: cel[2] };
  }
  throw new Error('etapa ' + etapa + ' não achada na tabela do plano');
}

/* ------------------------------ matriz ------------------------------ */
const metaToques = (freq) => (freq === 'jogo' ? 1 : freq === 'prep' ? 2 : 3);

async function medirFuncao(browser, fun, vpKey, fixtures, usarFuturas) {
  const vp = VIEWPORTS[vpKey];
  const def = fun[vpKey] || { rotas: [] };
  const { ctx, page } = await novaPagina(browser, vp, fixtures);
  const funcionam = [], quebradas = [], futuras = [];
  try {
    for (const rota of def.rotas || []) {
      if (rota.futura && !usarFuturas) { futuras.push({ nome: rota.nome, alvo: rota.alvo || null, nota: rota.nota || null }); continue; }
      let pg = page, extra = null;
      if (rota.patch) extra = await novaPagina(browser, vp, fixtures, { patch: rota.patch });
      if (extra) pg = extra.page;
      let r;
      try { r = await executarRota(pg, rota, vp, fixtures); } finally { if (extra) await extra.ctx.close(); }
      const origem = rota.origem || 'ficha';
      if (r.ok) funcionam.push({ nome: rota.nome, origem, toques: r.toques, r: r.r, teclas: r.teclas, rolagemAuto: r.rolagemAuto, futura: Boolean(rota.futura) });
      else quebradas.push({ nome: rota.nome, motivo: r.motivo, passosFeitos: r.feitos, futura: Boolean(rota.futura) });
    }
  } finally { await ctx.close(); }
  const ordem = (a, b) => a.toques - b.toques || a.r - b.r || a.teclas - b.teclas;
  funcionam.sort(ordem);
  const melhor = funcionam[0] || null;
  const daFicha = funcionam.filter(f => f.origem === 'ficha')[0] || null;
  return {
    alcancada: Boolean(melhor), toques: melhor ? melhor.toques : null, r: melhor ? melhor.r : null, teclas: melhor ? melhor.teclas : null,
    rota: melhor ? melhor.nome : null, origemDaRota: melhor ? melhor.origem : null,
    melhorDaFicha: daFicha ? { rota: daFicha.nome, toques: daFicha.toques, r: daFicha.r } : null,
    rotasQueFuncionam: funcionam.map(f => `${f.nome}${f.origem === 'central' ? ' (da Central)' : ''}=${f.toques}${f.r ? '+r' : ''}${f.teclas ? '+tecla' : ''}`),
    rotasQuebradas: quebradas, rotasFuturasPendentes: futuras,
    motivoNaoAlcancada: melhor ? null : [def.naoAlcancada || (quebradas.length ? 'nenhuma rota funciona hoje: ' + quebradas.map(q => q.nome + ' (' + q.motivo + ')').join('; ') : 'sem rota hoje (UI nova ainda não existe)'), def.motivo || fun.nota].filter(Boolean).join(' | ')
  };
}

function veredito(fun, vpKey, med, etapa) {
  const hoje = (fun.hoje || {})[vpKey];
  const meta = metaToques(fun.freq);
  const naEtapa = etapa && (etapa.todas || ((etapa.funcoes[fun.id] || []).includes(vpKey)));
  const ref = naEtapa ? { tipo: 'meta', toques: meta } : { tipo: 'hoje', toques: hoje && hoje.t !== null && hoje.t !== undefined ? hoje.t : null };
  let status;
  if (!med.alcancada) status = 'nao-alcancada';
  else if (ref.toques === null) status = 'sem-referencia';
  else if (med.toques <= ref.toques) status = 'ok';
  else status = naEtapa ? 'fora-da-meta' : 'pior-que-hoje';
  const comHoje = hoje && hoje.t !== null && hoje.t !== undefined && med.alcancada;
  const diverge = Boolean(comHoje && med.toques !== hoje.t);
  const divergeR = Boolean(comHoje && med.toques === hoje.t && Boolean(med.r) !== Boolean(hoje.r));
  return { referencia: ref, naEtapa: Boolean(naEtapa), status, divergeDeHoje: diverge, divergeSoNaRolagem: divergeR };
}

const fmt = (m) => (m && m.alcancada ? String(m.toques) + (m.r ? '+r' : '') : 'X');
const fmtHoje = (h) => (!h ? '?' : h.t === null || h.t === undefined ? '—' : String(h.t) + (h.r ? '+r' : ''));

async function rodarMatriz() {
  const dados = JSON.parse(fs.readFileSync(ROTAS, 'utf8'));
  const fixtures = lerFixtures();
  const etapa = args.etapa ? lerMetaDoPlano(PLANO, args.etapa) : null;
  let funcoes = dados.funcoes;
  if (args.so) { const ids = String(args.so).split(','); funcoes = funcoes.filter(f => ids.includes(f.id)); }
  const browser = await chromium.launch();
  const jobs = [];
  funcoes.forEach(f => ['d', 'm'].forEach(v => jobs.push({ f, v })));
  const resultados = new Map();
  let prox = 0, feitos = 0;
  const t0 = Date.now();
  const trabalhador = async () => {
    for (;;) {
      const i = prox++;
      if (i >= jobs.length) return;
      const { f, v } = jobs[i];
      resultados.set(f.id + '|' + v, await medirFuncao(browser, f, v, fixtures, Boolean(args['com-futuras'])));
      feitos++;
      if (feitos % 20 === 0 || feitos === jobs.length) console.log(`  ${feitos}/${jobs.length} (${Math.round((Date.now() - t0) / 1000)}s)`);
    }
  };
  await Promise.all(Array.from({ length: PARALELO }, trabalhador));
  const versao = browser.version();
  await browser.close();
  const saida = funcoes.map((f) => {
    const o = { id: f.id, nome: f.nome, frequencia: f.freq, metaToques: metaToques(f.freq), hoje: f.hoje, notaAlvo: f.nota || null };
    ['d', 'm'].forEach((v) => {
      const med = resultados.get(f.id + '|' + v);
      o[v === 'd' ? 'desktop' : 'celular'] = Object.assign({}, med, veredito(f, v, med, etapa));
    });
    return o;
  });
  const resumo = resumir(saida, etapa);
  const json = {
    meta: {
      geradoEm: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', base: BASE, etapa: etapa ? etapa.rotulo : null,
      chromium: versao, duracaoS: Math.round((Date.now() - t0) / 1000), viewports: { desktop: VIEWPORTS.d.nome, celular: VIEWPORTS.m.nome },
      criterio: dados.criterio, comFuturas: Boolean(args['com-futuras'])
    },
    etapa: etapa ? { rotulo: etapa.rotulo, funcoes: etapa.funcoes, todas: etapa.todas, textoDoPlano: etapa.textoBruto } : null,
    resumo, funcoes: saida
  };
  fs.mkdirSync(SAIDA, { recursive: true });
  fs.writeFileSync(path.join(SAIDA, 'a10.json'), JSON.stringify(json, null, 1));
  fs.writeFileSync(path.join(SAIDA, 'a10.md'), relatorioMatriz(json));
  console.log('OK ->', path.join(SAIDA, 'a10.json'));
  console.log(resumo.linha);
  if (resumo.foraDaMeta || resumo.piorQueHoje) process.exitCode = 1; // não alcançadas e rotas quebradas só são reportadas
}

function resumir(saida, etapa) {
  const r = { alcancadas: 0, total: 0, naoAlcancadas: 0, foraDaMeta: 0, piorQueHoje: 0, ok: 0, divergentes: 0, divergentesSoR: 0, semReferencia: 0 };
  saida.forEach(f => ['desktop', 'celular'].forEach(v => {
    const x = f[v]; r.total++;
    if (x.alcancada) r.alcancadas++;
    if (x.status === 'nao-alcancada') r.naoAlcancadas++;
    else if (x.status === 'fora-da-meta') r.foraDaMeta++;
    else if (x.status === 'pior-que-hoje') r.piorQueHoje++;
    else if (x.status === 'sem-referencia') r.semReferencia++;
    else r.ok++;
    if (x.divergeDeHoje) r.divergentes++;
    if (x.divergeSoNaRolagem) r.divergentesSoR++;
  }));
  r.linha = `${etapa ? 'etapa ' + etapa.rotulo + ': ' : 'baseline: '}${r.alcancadas}/${r.total} alcançadas; ok ${r.ok}; fora da meta ${r.foraDaMeta}; pior que hoje ${r.piorQueHoje}; não alcançadas ${r.naoAlcancadas}; toques diferentes de "Hoje D/M" ${r.divergentes}; só a rolagem (+r) difere ${r.divergentesSoR}`;
  return r;
}

function relatorioMatriz(j) {
  const L = [];
  const r = j.resumo;
  L.push(`# Roteiro A.10 · ${j.meta.etapa ? 'etapa ' + j.meta.etapa : 'baseline (sem etapa)'}`);
  L.push(`Gerado em ${j.meta.geradoEm}; base ${j.meta.base}; D ${j.meta.viewports.desktop} (mouse), M ${j.meta.viewports.celular} (toque). Células: toques (+r = rolagem; X = não alcançada). Referência: ${j.meta.etapa ? 'meta da etapa nas funções dela, "Hoje D/M" nas outras' : '"Hoje D/M" da A.10 e da auditoria §3.3'}. ${j.meta.comFuturas ? 'Inclui rotas futuras.' : 'Rotas futuras não testadas.'}`);
  L.push('');
  L.push(`**${r.linha}**`);
  L.push('');
  L.push('| id | D med (hoje) | M med (hoje) | id | D med (hoje) | M med (hoje) |');
  L.push('|---|---|---|---|---|---|');
  const cel = (f) => {
    const marca = (x) => (x.status === 'ok' || x.status === 'sem-referencia' ? '' : x.status === 'nao-alcancada' ? '' : '!');
    return [f.id, `${fmt(f.desktop)} (${fmtHoje(f.hoje && f.hoje.d)})${marca(f.desktop)}`, `${fmt(f.celular)} (${fmtHoje(f.hoje && f.hoje.m)})${marca(f.celular)}`];
  };
  for (let i = 0; i < j.funcoes.length; i += 2) {
    const a = cel(j.funcoes[i]);
    const b = j.funcoes[i + 1] ? cel(j.funcoes[i + 1]) : ['', '', ''];
    L.push('| ' + a.concat(b).join(' | ') + ' |');
  }
  L.push('');
  L.push('`!` = fora da meta (função da etapa) ou pior que hoje. Detalhe por função (rota usada, rotas quebradas, futuras pendentes): `a10.json`.');
  const lista = (titulo, filtro, max) => {
    const itens = [];
    j.funcoes.forEach(f => ['desktop', 'celular'].forEach(v => { const x = f[v]; if (filtro(x)) itens.push(`${f.id}/${v === 'desktop' ? 'D' : 'M'} ${fmt(x)} (ref ${x.referencia.tipo} ${x.referencia.toques === null ? '—' : x.referencia.toques})`); }));
    if (itens.length) L.push(`**${titulo} (${itens.length}):** ${itens.slice(0, max).join('; ')}${itens.length > max ? '; …' : ''}`);
  };
  lista('Não alcançadas', x => x.status === 'nao-alcancada', 20);
  lista('Fora da meta da etapa', x => x.status === 'fora-da-meta', 20);
  lista('Pior que hoje', x => x.status === 'pior-que-hoje', 20);
  const quebradas = [];
  j.funcoes.forEach(f => ['desktop', 'celular'].forEach(v => (f[v].rotasQuebradas || []).forEach(q => { if (!q.futura) quebradas.push(`${f.id}/${v === 'desktop' ? 'D' : 'M'}:${q.nome}`); })));
  if (quebradas.length) L.push(`**Rotas quebradas (${quebradas.length}, não fatal):** ${quebradas.slice(0, 12).join('; ')}${quebradas.length > 12 ? '; …' : ''}`);
  const pend = j.funcoes.reduce((s, f) => s + ['desktop', 'celular'].reduce((t, v) => t + (f[v].rotasFuturasPendentes || []).length, 0), 0);
  if (pend) L.push(`Rotas futuras ainda por completar pelo levantador: ${pend}.`);
  return L.slice(0, 60).join('\n') + '\n';
}

/* ------------------------------ roteiro de teclado ------------------------------ */
const INFO_FOCO = () => {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { vazio: true };
  const cs = getComputedStyle(el), r = el.getBoundingClientRect();
  let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (typeof el.className === 'string' && el.className) s += '.' + el.className.split(/\s+/).filter(Boolean).slice(0, 2).join('.');
  const dados = Array.from(el.attributes).find(a => a.name.startsWith('data-') && a.name !== 'data-pagina');
  if (dados) s += '[' + dados.name + (dados.value ? '=' + dados.value.slice(0, 18) : '') + ']';
  const rot = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 36);
  // o contorno pode estar no próprio elemento ou num pseudo-elemento (ex.: .derivado__abrir:focus-visible::after)
  const temContorno = (c) => c && c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0;
  const contorno = temContorno(cs) || temContorno(getComputedStyle(el, '::after')) || temContorno(getComputedStyle(el, '::before'));
  return { el: s, rotulo: rot, contorno: contorno ? cs.outlineWidth + ' ' + cs.outlineStyle : 'nenhum', sombra: cs.boxShadow !== 'none', focoVisivel: contorno, naTela: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth };
};
const ESTADO_TELA = () => {
  const aba = document.querySelector('[role=tab][aria-selected="true"]');
  const painel = document.querySelector('.pagina-painel:not([data-oculta])');
  const dlg = document.querySelector('dialog[open]');
  const el = document.activeElement;
  return {
    pagina: painel ? painel.dataset.pagina : null, aba: aba ? aba.id || aba.textContent.trim() : null,
    dialogo: dlg ? (dlg.id || 'dialog') : null, dialogoTitulo: dlg ? ((dlg.querySelector('h1,h2,.dialogo__titulo') || {}).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) : null,
    foco: el && el !== document.body ? (el.id ? '#' + el.id : el.tagName.toLowerCase()) : 'body'
  };
};

async function rodarTeclado() {
  const fixtures = lerFixtures();
  const browser = await chromium.launch();
  const vp = VIEWPORTS.d;
  const { ctx, page } = await novaPagina(browser, vp, fixtures);
  const out = { meta: { geradoEm: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', base: BASE, viewport: vp.nome, chromium: browser.version() }, tab: null, dialogo: null, teclas: [] };
  const pausa = (ms = 300) => page.waitForTimeout(ms);
  await carregar(page, fixtures);
  // 1) Tab até 40 vezes a partir do carregamento
  await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.scrollTo(0, 0); });
  const passos = [];
  for (let i = 1; i <= 40; i++) {
    await page.keyboard.press('Tab');
    passos.push(Object.assign({ n: i }, await page.evaluate(INFO_FOCO)));
  }
  const semFoco = passos.filter(p => p.vazio || !p.focoVisivel);
  out.tab = { passos, total: passos.length, comFocoVisivel: passos.filter(p => p.focoVisivel).length, semFocoVisivel: semFoco.map(p => ({ n: p.n, el: p.el || null, rotulo: p.rotulo || null, contorno: p.contorno || null, sombra: p.sombra === undefined ? null : p.sombra })), foraDaTela: passos.filter(p => !p.vazio && !p.naTela).map(p => ({ n: p.n, el: p.el })) };
  // 2) Enter e Esc num diálogo: gatilho = Sobre (barra); abre com Enter, fecha com Esc, foco volta ao gatilho
  await carregar(page, fixtures);
  const gatilho = '#botao-sobre';
  await page.focus(gatilho);
  await page.keyboard.press('Enter'); await pausa(400);
  const aberto = await page.evaluate(ESTADO_TELA);
  const focoDentro = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return Boolean(d && d.contains(document.activeElement)); });
  await page.keyboard.press('Escape'); await pausa(400);
  const fechado = await page.evaluate(ESTADO_TELA);
  out.dialogo = { gatilho, abriuComEnter: Boolean(aberto.dialogo), dialogo: aberto.dialogo, focoDentroAoAbrir: focoDentro, fechouComEsc: !fechado.dialogo, focoVoltouAoGatilho: fechado.foco === gatilho };
  // 3) Teclas: cada uma com a ficha recém-carregada, fora de campo; registra efeito (página ativa, diálogo aberto)
  const lista = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '[', ']', '?', '/', 'Control+k'];
  for (const k of lista) {
    await carregar(page, fixtures);
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    const antes = await page.evaluate(ESTADO_TELA);
    let depois, nota = null;
    // [ e ] partem da página 3 (Habilidades no desktop: segunda aba) para mostrar movimento nos dois sentidos
    if (k === '[' || k === ']') { await page.click('#aba-habilidades'); await pausa(250); }
    const base = (k === '[' || k === ']') ? await page.evaluate(ESTADO_TELA) : antes;
    await page.keyboard.press(k); await pausa(450);
    depois = await page.evaluate(ESTADO_TELA);
    const mudouPagina = depois.pagina !== base.pagina, abriuDialogo = Boolean(depois.dialogo) && !base.dialogo;
    const efeito = abriuDialogo ? 'abriu diálogo ' + depois.dialogo + (depois.dialogoTitulo ? ' ("' + depois.dialogoTitulo + '")' : '') : mudouPagina ? 'página ' + base.pagina + ' → ' + depois.pagina : (depois.foco !== base.foco ? 'só moveu o foco para ' + depois.foco : 'sem efeito');
    out.teclas.push({ tecla: k, antes: base.pagina, depois: depois.pagina, dialogoAberto: depois.dialogo, mudouPagina, abriuDialogo, efeito, semEfeito: efeito === 'sem efeito' });
  }
  // Ctrl K / ? também dentro de um campo (A.8: Ctrl K vale em campos; ? e / só fora)
  await carregar(page, fixtures);
  await page.focus('#campo-nome');
  await page.keyboard.press('Control+k'); await pausa(400);
  const emCampo = await page.evaluate(ESTADO_TELA);
  out.teclas.push({ tecla: 'Control+k (foco em #campo-nome)', antes: 'combate', depois: emCampo.pagina, dialogoAberto: emCampo.dialogo, mudouPagina: false, abriuDialogo: Boolean(emCampo.dialogo), efeito: emCampo.dialogo ? 'abriu diálogo ' + emCampo.dialogo : 'sem efeito', semEfeito: !emCampo.dialogo });
  await ctx.close(); await browser.close();
  out.resumo = {
    tabComFocoVisivel: `${out.tab.comFocoVisivel}/${out.tab.total}`, tabSemFocoVisivel: out.tab.semFocoVisivel.length,
    dialogoOk: out.dialogo.abriuComEnter && out.dialogo.fechouComEsc && out.dialogo.focoVoltouAoGatilho,
    teclasSemEfeito: out.teclas.filter(t => t.semEfeito).map(t => t.tecla), teclasComEfeito: out.teclas.filter(t => !t.semEfeito).map(t => t.tecla)
  };
  fs.mkdirSync(SAIDA, { recursive: true });
  fs.writeFileSync(path.join(SAIDA, 'a10-teclado.json'), JSON.stringify(out, null, 1));
  fs.writeFileSync(path.join(SAIDA, 'a10-teclado.md'), relatorioTeclado(out));
  console.log('OK ->', path.join(SAIDA, 'a10-teclado.json'));
  console.log(`Tab: foco visível em ${out.resumo.tabComFocoVisivel}; diálogo Enter/Esc/foco: ${out.resumo.dialogoOk ? 'ok' : 'falhou'}; teclas sem efeito: ${out.resumo.teclasSemEfeito.join(' ') || 'nenhuma'}`);
}

function relatorioTeclado(o) {
  const L = [];
  L.push('# Roteiro de teclado (desktop ' + o.meta.viewport + ')');
  L.push(`Gerado em ${o.meta.geradoEm}; base ${o.meta.base}. Foco visível = outline computado ≠ none (largura > 0) no elemento ou no ::after/::before.`);
  L.push('');
  L.push(`**Tab (${o.tab.total} passos a partir do carregamento):** foco visível em ${o.resumo.tabComFocoVisivel}; sem foco visível: ${o.tab.semFocoVisivel.length}; fora da tela: ${o.tab.foraDaTela.length}.`);
  o.tab.semFocoVisivel.slice(0, 8).forEach(p => L.push(`- sem foco visível no passo ${p.n}: ${p.el || 'foco no body'} "${p.rotulo || ''}" (contorno ${p.contorno}, sombra ${p.sombra})`));
  L.push('Ordem (1-12): ' + o.tab.passos.slice(0, 12).map(p => p.vazio ? '(body)' : p.el).join(' > '));
  L.push('');
  const d = o.dialogo;
  L.push(`**Diálogo (${d.gatilho}):** abre com Enter: ${d.abriuComEnter ? 'sim (' + d.dialogo + ')' : 'não'}; foco dentro ao abrir: ${d.focoDentroAoAbrir ? 'sim' : 'não'}; fecha com Esc: ${d.fechouComEsc ? 'sim' : 'não'}; foco volta ao gatilho: ${d.focoVoltouAoGatilho ? 'sim' : 'não'}.`);
  L.push('');
  L.push('| tecla | efeito |');
  L.push('|---|---|');
  o.teclas.forEach(t => L.push(`| \`${t.tecla}\` | ${t.efeito} |`));
  return L.slice(0, 60).join('\n') + '\n';
}

/* ------------------------------ main ------------------------------ */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  (args.teclado ? rodarTeclado() : rodarMatriz()).catch(e => { console.error(e); process.exit(2); });
}
