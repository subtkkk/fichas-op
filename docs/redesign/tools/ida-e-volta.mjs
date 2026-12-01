// Ida e volta dos dados + chaves de armazenamento (03-plano.md §1 "Dados intactos" e §2).
// Uso:
//   node ida-e-volta.mjs --base http://127.0.0.1:8766/ --saida <pasta>/ida-e-volta.json
//   node ida-e-volta.mjs --base http://127.0.0.1:8765/ --saida /tmp/x.json --comparar <pasta-baseline>/ida-e-volta.json
// Para cada fixture (nova, combatente, especialista, ocultista) e para um op-backup com as 4:
//   1. semeia o localStorage, abre a ficha e exporta pelo próprio site (OP.fichas.exportarTexto / backupTexto);
//   2. numa página LIMPA lê o texto pelo caminho da importação (OP.state.lerImportacao + OP.fichas.importar, o mesmo
//      que gravarImportacao usa), recarrega, abre e exporta de novo;
//   3. compara os dois JSON. Campo volátil ignorado: `exportadoEm` do envelope (new Date() na hora de exportar);
//      é o único. Não há outro campo de data/hora dentro de `ficha`. No backup as fichas são ordenadas por id antes de
//      comparar; a igualdade de ordem sai em `mesmaOrdem`.
// Roteiro de Aparência (UI real do diálogo Aparência + temas e fontes de ficha): grava a lista ORDENADA de chaves de
// `op_prefs` (de topo e caminhos `fontes.livro`...) e de `localStorage`, mais os valores de `op_prefs`.
// Saída: JSON com o hash (sha256, 16 hex) de cada JSON exportado normalizado + chaves. Com --comparar, sai com código 1
// se algum hash ou lista de chaves diferir da baseline.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) { const prox = process.argv[i + 1]; if (prox === undefined || prox.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = prox; i++; } }
}
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const SAIDA = path.resolve(args.saida || path.join(RAIZ, 'evidencias', 'teste', 'ida-e-volta.json'));
const FIXTURES = path.resolve(args.fixtures || path.join(RAIZ, 'fixtures'));
const NOMES = ['nova', 'combatente', 'especialista', 'ocultista'];
const VOLATEIS = ['exportadoEm'];

const fx = {};
NOMES.forEach(n => { fx[n] = JSON.parse(fs.readFileSync(path.join(FIXTURES, `ficha-${n}.json`), 'utf8')); });

function semente(conjunto, atual, extras) {
  const it = Object.assign({ op_prefs: JSON.stringify({ tema: 'escuro', som: 'nao' }) }, extras || {});
  if (conjunto === 'cheio') {
    const ordem = ['combatente', 'ocultista', 'especialista', 'nova'];
    ordem.forEach(k => { it['op_f_' + fx[k].ficha.id] = JSON.stringify(fx[k].ficha); });
    it.op_idx_v2 = JSON.stringify({ versao: 2, atualId: fx[atual || 'combatente'].ficha.id, fichas: ordem.map(k => fx[k].indice) });
  }
  return it;
}
async function abrir(browser, itens, rota) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
  await ctx.addInitScript((it) => {
    // só semeia na primeira carga da aba (uma recarga depois não pode apagar o que o site gravou)
    try { if (!sessionStorage.getItem('__semeado')) { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); sessionStorage.setItem('__semeado', '1'); } } catch (e) {}
  }, itens);
  const page = await ctx.newPage();
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  await page.goto(BASE + rota, { waitUntil: 'load' });
  await esperar(page);
  return { ctx, page };
}
const esperar = async (page) => {
  await page.waitForFunction(() => window.OP && OP.fichas && OP.state && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
};

function normalizar(texto) {
  const o = JSON.parse(texto);
  VOLATEIS.forEach(k => { delete o[k]; });
  if (Array.isArray(o.fichas)) o.fichas.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return o;
}
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(c => [c, x[c]])) : x);
const hash = (v) => crypto.createHash('sha256').update(canon(v)).digest('hex').slice(0, 16);
function diffs(a, b, caminho = '', out = []) {
  if (out.length >= 10) return out;
  if (typeof a !== typeof b || (a === null) !== (b === null) || Array.isArray(a) !== Array.isArray(b)) { out.push(`${caminho}: tipo`); return out; }
  if (a && typeof a === 'object') {
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => diffs(a[k], b[k], caminho + '/' + k, out));
  } else if (a !== b) out.push(`${caminho}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);
  return out;
}

async function idaEVolta(browser, nome) {
  const id = fx[nome].ficha.id;
  const A = await abrir(browser, semente('cheio', nome), '#/ficha/' + id);
  const t1 = await A.page.evaluate((i) => OP.fichas.exportarTexto(i), id);
  await A.ctx.close();
  const B = await abrir(browser, semente('vazio'), '#/central');
  const imp = await B.page.evaluate((t) => {
    const r = OP.state.lerImportacao(t);
    if (!r.ok) return { ok: false, erro: r.erro || r.motivo || 'lerImportacao recusou' };
    const g = OP.fichas.importar(r.fichas);
    return { ok: g.ok, ids: g.ids, avisos: (r.avisos || []).length };
  }, t1);
  let t2 = null, idNovo = imp.ids && imp.ids[0];
  if (idNovo) {
    await B.page.goto(BASE + '#/ficha/' + idNovo);
    await B.page.reload({ waitUntil: 'load' });
    await esperar(B.page);
    t2 = await B.page.evaluate((i) => OP.fichas.exportarTexto(i), idNovo);
  }
  await B.ctx.close();
  const n1 = normalizar(t1), n2 = t2 ? normalizar(t2) : null;
  return { fixture: nome, idOriginal: id, idReimportado: idNovo, importacao: imp, hash1: hash(n1), hash2: n2 ? hash(n2) : null, identico: n2 ? canon(n1) === canon(n2) : false, diferencas: n2 ? diffs(n1, n2) : ['sem segunda exportação'], bytes1: t1.length };
}

async function backup(browser) {
  const A = await abrir(browser, semente('cheio', 'combatente'), '#/ficha/' + fx.combatente.ficha.id);
  const t1 = await A.page.evaluate(() => OP.fichas.backupTexto());
  await A.ctx.close();
  const B = await abrir(browser, semente('vazio'), '#/central');
  const imp = await B.page.evaluate((t) => {
    const r = OP.state.lerImportacao(t);
    if (!r.ok) return { ok: false, erro: r.erro || 'lerImportacao recusou' };
    const g = OP.fichas.importar(r.fichas);
    return { ok: g.ok, ids: g.ids, quantidade: r.fichas.length };
  }, t1);
  await B.page.reload({ waitUntil: 'load' });
  await esperar(B.page);
  const t2 = await B.page.evaluate(() => OP.fichas.backupTexto());
  await B.ctx.close();
  const o1 = JSON.parse(t1), o2 = JSON.parse(t2);
  const n1 = normalizar(t1), n2 = normalizar(t2);
  return { fixture: 'op-backup', formato: o1.formato, fichas: (o1.fichas || []).length, importacao: imp, hash1: hash(n1), hash2: hash(n2), identico: canon(n1) === canon(n2), mesmaOrdem: JSON.stringify((o1.fichas || []).map(f => f.id)) === JSON.stringify((o2.fichas || []).map(f => f.id)), diferencas: diffs(n1, n2), bytes1: t1.length };
}

async function aparencia(browser) {
  const { ctx, page } = await abrir(browser, semente('cheio', 'combatente'), '#/ficha/' + fx.combatente.ficha.id);
  const log = [];
  const marcar = async (grupo, valor) => {
    const r = page.locator(`#dialogo-aparencia input[name="${grupo}"][value="${valor}"]`);
    if (await r.count()) { await r.first().evaluate(el => el.click()); log.push(`${grupo}=${valor}`); } else log.push(`${grupo}=${valor} (não achado)`);
  };
  const botao = page.locator('#botao-aparencia');
  if (await botao.count()) await botao.first().evaluate(el => el.click());
  await page.waitForSelector('#dialogo-aparencia[open]', { timeout: 5000 }).catch(() => log.push('diálogo Aparência não abriu'));
  await marcar('aparencia-tema', 'claro');
  await marcar('aparencia-fonte', 'g');
  await marcar('aparencia-movimento', 'nao');
  await marcar('aparencia-som', 'sim');
  await marcar('aparencia-tema', 'contraste');
  await marcar('aparencia-tema', 'escuro');
  await marcar('aparencia-fonte', 'm');
  await page.keyboard.press('Escape');
  // tema elemental da ficha e fonte de regras (OP.prefs, o que os diálogos da ficha chamam)
  const extra = await page.evaluate((id) => {
    const t = (OP.data.temasFicha || []).map(x => x.id).filter(x => x !== 'neutro')[0];
    const f = Object.keys(OP.data.fontes).filter(k => k !== 'livro')[0];
    const r = { temaFicha: t, fonte: f, okTema: t ? OP.prefs.definirTema(id, t) : null, okFonte: f ? OP.prefs.definirFonte(f, false) : null };
    return r;
  }, fx.combatente.ficha.id);
  log.push('definirTema/definirFonte ' + JSON.stringify(extra));
  await page.waitForTimeout(400);
  const dados = await page.evaluate(() => {
    const todas = Object.keys(localStorage).sort();
    let prefs = null; try { prefs = JSON.parse(localStorage.getItem('op_prefs')); } catch (e) {}
    const caminhos = [];
    const andar = (o, p) => { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { caminhos.push(p ? p + '.' + k : k); andar(o[k], p ? p + '.' + k : k); }); };
    andar(prefs, '');
    const raiz = document.documentElement;
    return { localStorage: todas, opPrefsChaves: prefs ? Object.keys(prefs).sort() : null, opPrefsCaminhos: caminhos.sort(), opPrefsValores: prefs, raiz: { tema: raiz.dataset.tema || null, fonte: raiz.dataset.fonte || null, movimento: raiz.dataset.movimento || null } };
  });
  await ctx.close();
  return Object.assign({ roteiro: log }, dados);
}

async function main() {
  const browser = await chromium.launch();
  const saida = { meta: { base: BASE, geradoEm: new Date().toISOString().slice(0, 16) + ' UTC', camposVolateisIgnorados: VOLATEIS, versaoModelo: null }, fixtures: [], backup: null, aparencia: null };
  for (const n of NOMES) { saida.fixtures.push(await idaEVolta(browser, n)); console.log('ida e volta', n, saida.fixtures.at(-1).identico ? 'identico' : 'DIFERE'); }
  saida.backup = await backup(browser); console.log('op-backup', saida.backup.identico ? 'identico' : 'DIFERE');
  saida.aparencia = await aparencia(browser); console.log('aparencia: op_prefs', saida.aparencia.opPrefsChaves && saida.aparencia.opPrefsChaves.join(','));
  const p = await browser.newContext(); const pg = await p.newPage(); await pg.goto(BASE, { waitUntil: 'load' });
  saida.meta.versaoModelo = await pg.evaluate(() => (window.OP && OP.state && OP.state.VERSAO_MODELO) || null).catch(() => null);
  await p.close();
  await browser.close();
  saida.resumo = { todosIdenticos: saida.fixtures.every(f => f.identico) && saida.backup.identico };
  fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
  fs.writeFileSync(SAIDA, JSON.stringify(saida, null, 1) + '\n');
  console.log('OK ->', SAIDA, '| tudo idêntico (ida e volta):', saida.resumo.todosIdenticos);

  if (args.comparar) {
    const ref = JSON.parse(fs.readFileSync(path.resolve(args.comparar), 'utf8'));
    const dif = [];
    const par = (rot, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) dif.push(`${rot}: baseline ${JSON.stringify(a)} != agora ${JSON.stringify(b)}`); };
    ref.fixtures.forEach((f, i) => { const g = saida.fixtures[i]; par(`${f.fixture} hash1`, f.hash1, g.hash1); par(`${f.fixture} hash2`, f.hash2, g.hash2); par(`${f.fixture} identico`, f.identico, g.identico); });
    par('op-backup hash1', ref.backup.hash1, saida.backup.hash1); par('op-backup hash2', ref.backup.hash2, saida.backup.hash2); par('op-backup mesmaOrdem', ref.backup.mesmaOrdem, saida.backup.mesmaOrdem);
    par('localStorage chaves', ref.aparencia.localStorage, saida.aparencia.localStorage);
    par('op_prefs chaves', ref.aparencia.opPrefsChaves, saida.aparencia.opPrefsChaves);
    par('op_prefs caminhos', ref.aparencia.opPrefsCaminhos, saida.aparencia.opPrefsCaminhos);
    par('op_prefs valores', ref.aparencia.opPrefsValores, saida.aparencia.opPrefsValores);
    console.log(dif.length ? `COMPARAÇÃO: ${dif.length} diferenças\n- ` + dif.join('\n- ') : 'COMPARAÇÃO: 0 diferenças contra ' + args.comparar);
    process.exit(dif.length ? 1 : 0);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
