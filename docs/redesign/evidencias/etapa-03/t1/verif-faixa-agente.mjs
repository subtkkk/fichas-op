// Verificação ad hoc (etapa 03): posição da faixa do agente, máximo de largura em 2560 e faixa de avisos com toque. Só lê o site local.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = '/home/user/fichas-op';
const { semente } = await import(pathToFileURL(path.join(RAIZ, 'docs/redesign/tools/capturar.mjs')).href);
const fixtures = {};
for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) fixtures[f] = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/redesign/fixtures', 'ficha-' + f + '.json'), 'utf8'));
const itens = semente(fixtures, 'cheio', 'escuro', 'combatente');
const browser = await chromium.launch();
const out = {};
async function pagina(w, h, extra = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' }, extra));
  await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
  const page = await ctx.newPage();
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  return { ctx, page };
}
const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
// 1) faixa do agente (ficha combate) em 1024, 1440
for (const [w, h] of [[1024, 768], [1440, 900]]) {
  const { ctx, page } = await pagina(w, h);
  await page.goto('http://127.0.0.1:8765/#/ficha/' + fixtures.combatente.ficha.id, { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  out['faixaAgente_' + w] = await page.evaluate(() => {
    const ids = ['botao-regras-opcionais', 'botao-verificacoes', 'botao-acoes-ficha', 'campo-nome', 'campo-jogador', 'campo-nex', 'titulo-identificacao'];
    const obj = {};
    ids.forEach(id => { const e = document.getElementById(id); if (!e) { obj[id] = null; return; } const b = e.getBoundingClientRect(); obj[id] = { y: Math.round(b.y + window.scrollY), x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height) }; });
    const sec = document.getElementById('secao-identificacao');
    obj.secaoIdentificacao = sec ? { y: Math.round(sec.getBoundingClientRect().y + window.scrollY), h: Math.round(sec.getBoundingClientRect().height) } : null;
    obj.ancestrosAcoes = []; let e = document.getElementById('botao-acoes-ficha'); while (e && e !== document.body && obj.ancestrosAcoes.length < 9) { obj.ancestrosAcoes.push((e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').slice(0, 3).join('.')); e = e.parentElement; }
    return obj;
  });
  await ctx.close();
}
// 2) largura máxima 2560: Central, Arquivo, ficha
{
  const { ctx, page } = await pagina(2560, 1440);
  for (const rota of ['#/central', '#/arquivo', '#/ficha/' + fixtures.combatente.ficha.id]) {
    await page.goto('http://127.0.0.1:8765/' + rota, { waitUntil: 'load' });
    await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
    out['largura2560_' + rota.replace(/[^a-z]/gi, '')] = await page.evaluate(() => {
      const sel = ['.ficha-layout', '.cartoes-agente, #lista-agentes, .cartao-agente', '.central, main', 'header#barra-topo .barra__conteudo, #barra-topo > *'];
      const res = {};
      const pegar = (s) => { const e = document.querySelector(s); return e ? { sel: s, x: Math.round(e.getBoundingClientRect().x), w: Math.round(e.getBoundingClientRect().width) } : null; };
      res.fichaLayout = pegar('.ficha-layout');
      res.main = pegar('main');
      res.cartaoAgente = pegar('.cartao-agente');
      res.listaAgente = pegar('#lista-agentes') || pegar('.lista-agente');
      res.vista = document.body.dataset.vista;
      return res;
    });
  }
  await ctx.close();
}
// 3) faixa de avisos com toque (pointer coarse não é emulável em capturar.mjs: hasTouch=true aqui apenas para medir)
{
  const { ctx, page } = await pagina(1024, 768, { hasTouch: true, isMobile: false });
  await page.goto('http://127.0.0.1:8765/#/central', { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.waitForTimeout(400);
  out.touch1024 = await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, faixa: (() => { const f = document.getElementById('faixa-avisos'); return f ? Math.round(f.getBoundingClientRect().height) : null; })() }));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(aqui, 'verif-faixa-agente.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
