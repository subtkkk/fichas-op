// Verificação ad hoc (etapa 03, aceite f): Arquivo 1440x900 com aviso na faixa; posição do status e do aviso. Só lê o site local.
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
const page = await ctx.newPage();
try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
await page.goto('http://127.0.0.1:8765/#/arquivo', { waitUntil: 'load' });
await page.waitForFunction(() => window.OP && OP.uiApp && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600);
const medir = () => page.evaluate(() => {
  const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const st = document.getElementById('status-salvamento');
  const av = document.querySelector('#avisos-app .aviso-app');
  return { statusTexto: st ? st.textContent.trim().slice(0, 60) : null, status: R(st), statusVisivel: st ? getComputedStyle(st).display !== 'none' : null, aviso: R(av), avisoTexto: av ? av.textContent.trim().slice(0, 60) : null, faixa: R(document.getElementById('faixa-avisos')) };
});
const repouso = await medir();
await page.evaluate(() => OP.uiApp.aviso('aviso', 'Teste de aviso para medir a faixa'));
await page.waitForTimeout(500);
const durante = await medir();
await page.screenshot({ path: path.join(aqui, 'verif-aviso-arquivo__1440x900.png') });
const r = { repouso, durante };
fs.writeFileSync(path.join(aqui, 'verif-aviso-arquivo.json'), JSON.stringify(r, null, 1));
console.log(JSON.stringify(r, null, 1));
await browser.close();
