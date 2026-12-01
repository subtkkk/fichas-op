// Verificação ad hoc (etapa 03): caixas das zonas da ficha em 1600x900 e 1920x1080 (sobreposição de caixas). Só lê o site local.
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
for (const [w, h] of [[1600, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
  await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
  const page = await ctx.newPage();
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  await page.goto('http://127.0.0.1:8765/#/ficha/' + fixtures.combatente.ficha.id, { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  out[`${w}x${h}`] = await page.evaluate(() => {
    const zs = [...document.querySelectorAll('.ficha-layout .zona')].map(e => {
      const b = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      return { id: e.id || null, classe: String(e.className).split(' ').filter(c => c.startsWith('zona')).join('.'), pagina: e.dataset.pagina || null, oculta: e.hasAttribute('data-oculta') || e.hidden, display: cs.display, x: Math.round(b.x), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.y + scrollY) };
    });
    const vis = zs.filter(z => z.display !== 'none' && z.w > 0);
    const pares = [];
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i], b = vis[j];
      const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 2 && oy > 2) pares.push({ a: a.id || a.classe + '[' + a.pagina + ']', b: b.id || b.classe + '[' + b.pagina + ']', ox, oy });
    }
    return { zonas: zs, paresQueSeCruzamVisiveis: pares };
  });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(aqui, 'verif-zonas.json'), JSON.stringify(out, null, 1));
for (const k of Object.keys(out)) console.log(k, 'pares com caixas cruzadas:', JSON.stringify(out[k].paresQueSeCruzamVisiveis), '\n', out[k].zonas.map(z => `${z.id || z.classe}[${z.pagina}] x${z.x} w${z.w} y${z.y} h${z.h} oculta=${z.oculta} disp=${z.display}`).join('\n'));
