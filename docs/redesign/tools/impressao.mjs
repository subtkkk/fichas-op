// Baseline de impressão da ficha completa (fixture combatente) — 03-plano.md §1 "Impressão" e §2.
// Uso:
//   node impressao.mjs --base http://127.0.0.1:8766/ --saida <pasta-evidencias>/baseline
//   node impressao.mjs --base http://127.0.0.1:8765/ --saida <pasta-etapa> --comparar <pasta-baseline>
// Faz: emulateMedia print (viewport 794x1123, relógio fixo, reducedMotion), lista as seções (.secao) com visibilidade e
// y, os títulos h1-h3 visíveis em ordem de y, e gera pdf/ficha-combatente.pdf (A4, fundo, CSS da página). Se `pdftotext`
// existir, lista por página os títulos que aparecem nela (o texto da página é comparado sem caixa).
// Saída: <saida>/impressao.json (entra no git) e <saida>/pdf/ficha-combatente.pdf (fora do git se passar de 2 MB).
// --comparar <pasta>: compara ordem e visibilidade das seções, títulos visíveis, nº de páginas e títulos por página com
// <pasta>/impressao.json; escreve <saida>/impressao-comparacao.md e sai com 1 se houver diferença.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) { const p = process.argv[i + 1]; if (p === undefined || p.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = p; i++; } }
}
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const SAIDA = path.resolve(args.saida || path.join(RAIZ, 'evidencias', 'teste'));
const FIXTURES = path.resolve(args.fixtures || path.join(RAIZ, 'fixtures'));
const fx = {};
['nova', 'combatente', 'especialista', 'ocultista'].forEach(n => { fx[n] = JSON.parse(fs.readFileSync(path.join(FIXTURES, `ficha-${n}.json`), 'utf8')); });

function semente() {
  const ordem = ['combatente', 'ocultista', 'especialista', 'nova'];
  const it = { op_prefs: JSON.stringify({ tema: 'escuro', som: 'nao' }) };
  ordem.forEach(k => { it['op_f_' + fx[k].ficha.id] = JSON.stringify(fx[k].ficha); });
  it.op_idx_v2 = JSON.stringify({ versao: 2, atualId: fx.combatente.ficha.id, fichas: ordem.map(k => fx[k].indice) });
  return it;
}

const MEDIR = () => {
  const vis = (el) => el.checkVisibility && el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) && el.getBoundingClientRect().height > 0 && el.getBoundingClientRect().width > 0;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { y: Math.round(r.top + scrollY), x: Math.round(r.left + scrollX), w: Math.round(r.width), h: Math.round(r.height) }; };
  const tit = (el) => { const h = el.querySelector('h1,h2,h3,h4,summary,legend'); return h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : ''; };
  const secoes = Array.from(document.querySelectorAll('.secao, .pagina-painel')).map((el, i) => Object.assign({ ordemDom: i, id: el.id || null, classe: el.className.split(/\s+/).slice(0, 3).join('.'), titulo: tit(el), visivel: Boolean(vis(el)), display: getComputedStyle(el).display }, rect(el)));
  const ordemY = secoes.filter(s => s.visivel).slice().sort((a, b) => a.y - b.y || a.x - b.x || a.ordemDom - b.ordemDom).map(s => s.id || s.titulo);
  const titulos = Array.from(document.querySelectorAll('h1,h2,h3')).filter(vis).map(h => Object.assign({ nivel: Number(h.tagName[1]), texto: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) }, rect(h))).sort((a, b) => a.y - b.y || a.x - b.x).map(t => ({ nivel: t.nivel, texto: t.texto, y: t.y }));
  return { vista: document.body.dataset.vista, secoes, ordemVisivelPorY: ordemY, titulosVisiveis: titulos, alturaDoc: document.documentElement.scrollHeight };
};

function paginasPdf(arquivo, titulos) {
  try {
    const info = execFileSync('pdfinfo', [arquivo], { encoding: 'utf8' });
    const n = Number((info.match(/Pages:\s+(\d+)/) || [])[1]);
    const tam = (info.match(/Page size:\s+(.*)/) || [])[1];
    const paginas = [];
    const alvo = Array.from(new Set(titulos.map(t => t.texto))).filter(Boolean);
    for (let p = 1; p <= n; p++) {
      const txt = execFileSync('pdftotext', ['-f', String(p), '-l', String(p), '-layout', arquivo, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ').toLowerCase();
      const achados = alvo.map(t => ({ t, i: txt.indexOf(t.toLowerCase()) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i).map(x => x.t);
      paginas.push({ pagina: p, titulos: achados, caracteres: txt.length });
    }
    return { paginas: n, tamanhoPagina: tam, porPagina: paginas };
  } catch (e) { return { erro: 'pdfinfo/pdftotext indisponível: ' + String(e.message).slice(0, 80) }; }
}

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', colorScheme: 'dark' });
  const itens = semente();
  await ctx.addInitScript((it) => { try { if (!sessionStorage.getItem('__s')) { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); sessionStorage.setItem('__s', '1'); } } catch (e) {} }, itens);
  const page = await ctx.newPage();
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  await page.goto(BASE + '#/ficha/' + fx.combatente.ficha.id, { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
  await page.waitForTimeout(400);
  const medida = await page.evaluate(MEDIR);
  fs.mkdirSync(path.join(SAIDA, 'pdf'), { recursive: true });
  const pdf = path.join(SAIDA, 'pdf', 'ficha-combatente.pdf');
  await page.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
  const bytes = fs.statSync(pdf).size;
  await browser.close();
  const res = Object.assign({ meta: { base: BASE, geradoEm: new Date().toISOString().slice(0, 16) + ' UTC', fixture: 'combatente', viewport: '794x1123', pdfBytes: bytes, pdfForaDoGit: bytes > 2 * 1024 * 1024 }, pdf: paginasPdf(pdf, medida.titulosVisiveis) }, medida);
  fs.writeFileSync(path.join(SAIDA, 'impressao.json'), JSON.stringify(res, null, 1) + '\n');
  console.log(`OK -> ${path.join(SAIDA, 'impressao.json')} | seções ${res.secoes.length} (${res.secoes.filter(s => s.visivel).length} visíveis) | páginas PDF ${res.pdf.paginas ?? 'n/d'} | PDF ${Math.round(bytes / 1024)} KB`);
  if (res.meta.pdfForaDoGit) console.log('PDF > 2 MB: fica fora do git (adicione ao .gitignore local se precisar)');

  if (args.comparar) {
    const pasta = path.resolve(args.comparar);
    const ref = JSON.parse(fs.readFileSync(fs.existsSync(path.join(pasta, 'impressao.json')) ? path.join(pasta, 'impressao.json') : pasta, 'utf8'));
    const dif = [];
    const chaveS = (r) => r.secoes.map(s => `${s.id || s.titulo}:${s.visivel ? 'v' : 'o'}`);
    const a = chaveS(ref), b = chaveS(res);
    const so = (x, y) => x.filter(v => !y.includes(v));
    if (so(a, b).length || so(b, a).length) dif.push(`seções/visibilidade: só na baseline ${JSON.stringify(so(a, b))}; só agora ${JSON.stringify(so(b, a))}`);
    if (JSON.stringify(ref.ordemVisivelPorY) !== JSON.stringify(res.ordemVisivelPorY)) dif.push(`ordem por y das seções visíveis difere:\n  baseline ${JSON.stringify(ref.ordemVisivelPorY)}\n  agora    ${JSON.stringify(res.ordemVisivelPorY)}`);
    const ta = ref.titulosVisiveis.map(t => `${t.nivel}:${t.texto}`), tb = res.titulosVisiveis.map(t => `${t.nivel}:${t.texto}`);
    if (JSON.stringify(ta) !== JSON.stringify(tb)) dif.push(`títulos visíveis (ordem de y) diferem: só baseline ${JSON.stringify(so(ta, tb))}; só agora ${JSON.stringify(so(tb, ta))}${so(ta, tb).length + so(tb, ta).length ? '' : ' (mesma lista, ordem diferente)'}`);
    if (ref.pdf.paginas !== res.pdf.paginas) dif.push(`páginas do PDF: ${ref.pdf.paginas} -> ${res.pdf.paginas}`);
    if (ref.pdf.porPagina && res.pdf.porPagina) ref.pdf.porPagina.forEach((p, i) => { const q = res.pdf.porPagina[i]; if (q && JSON.stringify(p.titulos) !== JSON.stringify(q.titulos)) dif.push(`página ${p.pagina}: títulos ${JSON.stringify(p.titulos)} -> ${JSON.stringify(q.titulos)}`); });
    const md = ['# Comparação de impressão (fixture combatente)', `baseline ${pasta} | agora ${SAIDA}`, dif.length ? `${dif.length} diferenças:` : '0 diferenças.'].concat(dif.map(d => '- ' + d)).slice(0, 60).join('\n') + '\n';
    fs.writeFileSync(path.join(SAIDA, 'impressao-comparacao.md'), md);
    console.log(md);
    process.exit(dif.length ? 1 : 0);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
