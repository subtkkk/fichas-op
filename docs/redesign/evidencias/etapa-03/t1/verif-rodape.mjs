// Verificação ad hoc: rodapé do cartão do Arquivo a 1440x900 (estilo e caixas). Só lê o site local.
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
await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
const r = await page.evaluate(() => {
  const c = document.querySelector('.cartao-agente');
  const rod = c.querySelector('.cartao-agente__rodape');
  const R = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const cs = getComputedStyle(rod);
  const filhos = [...rod.children].map(k => ({ classe: k.className, tag: k.tagName, caixa: R(k), display: getComputedStyle(k).display, filhos: [...k.children].map(x => ({ classe: x.className, tag: x.tagName, caixa: R(x) })) }));
  const detalhe = c.querySelector('.cartao-agente__detalhe');
  return { cartao: R(c), rodape: { caixa: R(rod), display: cs.display, grid: cs.gridTemplateColumns, flexWrap: cs.flexWrap, gap: cs.gap, justify: cs.justifyContent }, rodapeFilhos: filhos, detalheDt: detalhe ? { caixa: R(detalhe), grid: getComputedStyle(detalhe).gridTemplateColumns } : null, dtFonte: getComputedStyle(detalhe.querySelector('dt')).fontSize, dtTransform: getComputedStyle(detalhe.querySelector('dt')).textTransform, dtLetraEsp: getComputedStyle(detalhe.querySelector('dt')).letterSpacing, nBotoesAcoes: rod.querySelectorAll('.cartao-agente__acoes button').length, botoesAcoes: [...rod.querySelectorAll('.cartao-agente__acoes button')].map(b => R(b)) };
});
fs.writeFileSync(path.join(aqui, 'verif-rodape.json'), JSON.stringify(r, null, 1));
console.log(JSON.stringify(r, null, 1));
await browser.close();
