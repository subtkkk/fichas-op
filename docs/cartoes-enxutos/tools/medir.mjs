// Medições do aceite (docs/cartoes-enxutos/PLANO.md §9.1 a §9.4) no Arquivo e na Central, com as fixtures do redesign.
// Uso: node docs/cartoes-enxutos/tools/medir.mjs [--base http://127.0.0.1:8765/] [--saida pasta] [--viewports 320x568,...]
//      [--temas escuro,claro,contraste] [--fotos pasta] [--longo]
// --longo: troca o nome de uma ficha por um nome longo e a classe por "Ocultista · Nível 3 · NEX 15%" para testar a quebra.
// Requer o servidor local (python3 -m http.server 8765 --bind 127.0.0.1) e o playwright global.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.resolve(aqui, '../../redesign/fixtures');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) { const p = process.argv[i + 1]; if (p === undefined || p.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = p; i++; } }
}
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const VPS = String(args.viewports || '320x568,360x740,390x844,430x932,844x390,768x1024,1024x768,1280x800,1440x900,1920x1080,2560x1440').split(',');
const TEMAS = String(args.temas || 'escuro').split(',');
const FOTOS = args.fotos ? path.resolve(args.fotos) : null;
if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });

function info(nome) {
  const [w, h] = nome.split('x').map(Number);
  const celular = w <= 430 || (w <= 900 && h <= 500);
  const tablet = !celular && w <= 820;
  return { nome, w, h, isMobile: celular, hasTouch: celular || tablet };
}
const fx = {};
for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) fx[f] = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'ficha-' + f + '.json'), 'utf8'));

function semente(tema, longo) {
  const ordem = ['combatente', 'ocultista', 'especialista', 'nova'];
  const itens = { op_prefs: JSON.stringify({ tema, som: 'nao' }) };
  const linhas = ordem.map(k => JSON.parse(JSON.stringify(fx[k].indice)));
  ordem.forEach((k, i) => {
    const ficha = JSON.parse(JSON.stringify(fx[k].ficha));
    if (longo && k === 'especialista') { ficha.identificacao.nome = 'Helena Prado Vasconcelos de Albuquerque'; linhas[i].nome = ficha.identificacao.nome; }
    if (longo && k === 'ocultista') {
      ficha.config = Object.assign({}, ficha.config, { nexENivel: true }); // "Ocultista · Nível n · NEX n%"
    }
    itens['op_f_' + ficha.id] = JSON.stringify(ficha);
  });
  itens.op_idx_v2 = JSON.stringify({ versao: 2, atualId: fx.combatente.ficha.id, fichas: linhas });
  return itens;
}

async function medirTela(page) {
  return page.evaluate(() => {
    const grades = ['#lista-fichas', '#central-recentes', '#campanha-grade'];
    const r = { scrollW: document.documentElement.scrollWidth, innerW: innerWidth, grades: {}, cartoes: [], auditoria: null };
    grades.forEach(sel => {
      const g = document.querySelector(sel);
      if (!g || g.hidden || !g.offsetParent) return;
      r.grades[sel] = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;
    });
    document.querySelectorAll('#lista-fichas > li, #central-recentes > li, #central-continuar > article, #campanha-grade > li').forEach(c => {
      if (!c.offsetParent) return;
      // (tolera o cartão antigo, para medir o "antes" no commit anterior)
      const corpo = c.querySelector('.cartao-agente__corpo') || c;
      const link = c.querySelector('.cartao-agente__link, a') || c;
      const nome = (c.querySelector('.cartao-agente__nome') || link).getBoundingClientRect();
      const acoes = c.querySelector('.cartao-agente__acoes');
      const botoes = Array.from(c.querySelectorAll('.cartao-agente__acao')).map(b => b.getBoundingClientRect());
      let entre = null;
      for (let i = 1; i < botoes.length; i++) { const d = botoes[i].left - botoes[i - 1].right; entre = entre === null ? d : Math.min(entre, d); }
      const ar = acoes ? acoes.getBoundingClientRect() : null;
      r.cartoes.push({
        lista: c.parentElement.id,
        nome: link.textContent,
        altura: Math.round(c.getBoundingClientRect().height * 10) / 10,
        largura: Math.round(c.getBoundingClientRect().width),
        overflow: corpo.scrollWidth > corpo.clientWidth,
        acoesNaLinhaDoNome: ar ? ar.top < nome.bottom : null,
        alvo: botoes.length ? Math.round(botoes[0].width) + 'x' + Math.round(botoes[0].height) : null,
        entre: entre === null ? null : Math.round(entre * 10) / 10,
        nomeCortado: link.scrollWidth > link.clientWidth + 1
      });
    });
    let pequenos = 0;
    document.querySelectorAll('.cartao-agente *').forEach(el => {
      if (!el.childNodes.length || !Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) return;
      if (el.closest('.visualmente-oculto')) return;
      if (parseFloat(getComputedStyle(el).fontSize) < 12) pequenos++;
    });
    r.textosPequenos = pequenos;
    if (innerWidth <= 1023 && window.OP && OP.ui && OP.ui.auditarAlvosToque) {
      const a = OP.ui.auditarAlvosToque();
      r.auditoria = Array.isArray(a) ? a.length : (a && a.pequenos ? a.pequenos.length : a);
    }
    return r;
  });
}

const browser = await chromium.launch();
const saida = [];
for (const tema of TEMAS) {
  for (const v of VPS) {
    const vp = info(v);
    for (const rota of ['arquivo', 'central']) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch, reducedMotion: 'reduce', colorScheme: tema === 'claro' ? 'light' : 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
      await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, semente(tema, Boolean(args.longo)));
      const page = await ctx.newPage();
      const erros = [];
      page.on('pageerror', e => erros.push(String(e.message)));
      await page.goto(BASE + '#/' + rota);
      await page.waitForTimeout(600);
      const m = await medirTela(page);
      m.viewport = v; m.tema = tema; m.tela = rota; m.erros = erros;
      saida.push(m);
      if (FOTOS) await page.screenshot({ path: path.join(FOTOS, `${rota}__${v}__${tema}.png`), fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
if (args.saida) fs.writeFileSync(path.resolve(args.saida), JSON.stringify(saida, null, 1));
for (const m of saida) {
  const alt = {};
  m.cartoes.forEach(c => { (alt[c.lista] = alt[c.lista] || []).push(c.altura); });
  const ac = m.cartoes.filter(c => c.alvo).map(c => (c.acoesNaLinhaDoNome ? 'linha' : 'pé') + ' ' + c.alvo + ' entre ' + c.entre);
  console.log(`${m.tela} ${m.viewport} ${m.tema} | colunas ${JSON.stringify(m.grades)} | alturas ${Object.entries(alt).map(([k, v]) => k + ' ' + Math.min(...v) + '–' + Math.max(...v)).join('; ')} | ${[...new Set(ac)].join(', ')} | overflow pág ${m.scrollW > m.innerW} cartão ${m.cartoes.some(c => c.overflow)} | nome cortado ${m.cartoes.some(c => c.nomeCortado)} | <12px ${m.textosPequenos} | auditoria ${m.auditoria} | erros ${m.erros.length}`);
}
