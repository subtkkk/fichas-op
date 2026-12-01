// Verificação ad hoc (levantador, etapa 03): Arquivo 1440x900 (rodapé e dt do cartão) e Tab do menu Ações da ficha 1440x900.
// Só lê o site local (servidor em 8765). Escreve apenas nesta pasta.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = '/home/user/fichas-op';
const BASE = 'http://127.0.0.1:8765/';
const { semente } = await import(pathToFileURL(path.join(RAIZ, 'docs/redesign/tools/capturar.mjs')).href);
const fixtures = {};
for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) fixtures[f] = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/redesign/fixtures', 'ficha-' + f + '.json'), 'utf8'));
const itens = semente(fixtures, 'cheio', 'escuro', 'combatente');
const out = { viewport: '1440x900', tema: 'escuro' };

const browser = await chromium.launch();
async function novaPagina() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
  await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
  await ctx.clock?.setFixedTime?.(new Date('2026-11-30T12:00:00-03:00'));
  const page = await ctx.newPage();
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
  return { ctx, page };
}

// 1) Arquivo: rodapé e dt do cartão
{
  const { ctx, page } = await novaPagina();
  await page.goto(BASE + '#/arquivo', { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  out.arquivo = await page.evaluate(() => {
    const cartoes = [...document.querySelectorAll('.cartao-agente')];
    const lh = (el) => { const cs = getComputedStyle(el); const l = parseFloat(cs.lineHeight); return isNaN(l) ? parseFloat(cs.fontSize) * 1.2 : l; };
    return cartoes.slice(0, 6).map((c) => {
      const rod = c.querySelector('.cartao-agente__rodape');
      const kids = rod ? [...rod.children] : [];
      const tops = kids.map(k => Math.round(k.getBoundingClientRect().top));
      const dts = [...c.querySelectorAll('.cartao-agente__detalhe dt')];
      const dt = dts[0];
      const dtR = dt ? dt.getBoundingClientRect() : null;
      const cardW = Math.round(c.getBoundingClientRect().width);
      return {
        nome: (c.querySelector('.cartao-agente__nome') || {}).textContent,
        cartaoLargura: cardW,
        rodapeAlturaPx: rod ? Math.round(rod.getBoundingClientRect().height) : null,
        rodapeFilhosTopos: tops,
        rodapeUmaLinha: tops.length > 0 && tops.every(t => Math.abs(t - tops[0]) <= 2),
        dtTexto: dt ? dt.textContent : null,
        dtAlturaPx: dtR ? Math.round(dtR.height) : null,
        dtLinhaPx: dt ? Math.round(lh(dt)) : null,
        dtLinhas: dt && dtR ? Math.round(dtR.height / lh(dt)) : null,
        dtLarguraPx: dtR ? Math.round(dtR.width) : null,
        dtCaixaGrade: dt ? getComputedStyle(dt.parentElement).gridTemplateColumns : null
      };
    });
  });
  await ctx.close();
}

// 2) Menu Ações da ficha: abrir, Tab uma vez
{
  const { ctx, page } = await novaPagina();
  await page.goto(BASE + '#/ficha/' + fixtures.combatente.ficha.id, { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const descreve = () => page.evaluate(() => {
    const a = document.activeElement;
    if (!a) return null;
    return { id: a.id || null, tag: a.tagName.toLowerCase(), role: a.getAttribute('role'), texto: (a.textContent || '').trim().slice(0, 60), dentroDoMenu: !!a.closest('#menu-acoes-ficha') };
  });
  const r = { antesDeAbrir: await descreve() };
  await page.locator('#botao-acoes-ficha').click();
  await page.waitForTimeout(300);
  r.aposAbrir = await descreve();
  r.menuVisivel = await page.evaluate(() => { const m = document.getElementById('menu-acoes-ficha'); return !m.hidden && m.getBoundingClientRect().height > 0; });
  r.ordemDoTabNaPagina = await page.evaluate(() => {
    const seq = [...document.querySelectorAll('button,a[href],input,select,textarea,[tabindex]')].filter(e => !e.disabled && e.tabIndex >= 0 && e.offsetParent !== null);
    const i = seq.indexOf(document.getElementById('botao-acoes-ficha'));
    return { indiceBotao: i, proximos: seq.slice(i + 1, i + 3).map(e => (e.id || e.className || e.tagName).toString().slice(0, 50)) };
  });
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  r.aposTab1 = await descreve();
  r.menuAbertoAposTab = await page.evaluate(() => document.getElementById('menu-acoes-ficha').hidden === false);
  r.ariaExpandedAposTab = await page.evaluate(() => document.getElementById('botao-acoes-ficha').getAttribute('aria-expanded'));
  out.menuAcoes = r;
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(aqui, 'verif-arquivo-menu.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
