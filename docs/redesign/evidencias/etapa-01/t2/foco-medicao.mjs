import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/playwright/');
const { chromium } = require('playwright');
const TOOLS = '/home/user/fichas-op/docs/redesign/tools';
const { semente } = await import(path.join(TOOLS, 'capturar.mjs'));
const FIX = '/home/user/fichas-op/docs/redesign/fixtures';
const BASE = 'http://127.0.0.1:8765/';
const fixtures = {};
for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) fixtures[f] = JSON.parse(fs.readFileSync(path.join(FIX, 'ficha-' + f + '.json'), 'utf8'));
const OUT = '/home/user/fichas-op/docs/redesign/evidencias/etapa-01/t2/foco.json';
const browser = await chromium.launch();
const resultado = [];
const STYLE = (el) => el ? (() => { const s = getComputedStyle(el); return { outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor, outlineOffset: s.outlineOffset, boxShadow: s.boxShadow }; })() : null;
for (const tema of ['escuro', 'claro', 'contraste']) {
  for (const vp of [{ nome: '390x844', w: 390, h: 844, isMobile: true, hasTouch: true }, { nome: '1440x900', w: 1440, h: 900, isMobile: false, hasTouch: false }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch, reducedMotion: 'reduce', colorScheme: tema === 'claro' ? 'light' : 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
    const itens = semente(fixtures, 'cheio', tema, 'combatente');
    await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
    const page = await ctx.newPage();
    try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}
    const reg = { tema, viewport: vp.nome, passos: [] };
    try {
      await page.goto(BASE + '#/ficha/' + fixtures.combatente.ficha.id, { waitUntil: 'load' });
      await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { if (OP.uiPaginas) OP.uiPaginas.ir('agente', { anunciar: false }); });
      await page.waitForTimeout(300);
      await page.focus('#botao-regras-opcionais');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
      const info = async () => page.evaluate(() => {
        const a = document.activeElement; const d = document.querySelector('dialog[open]');
        return { dialogoAberto: Boolean(d), dentroDoDialogo: Boolean(d && a && d.contains(a)), tag: a ? a.tagName.toLowerCase() : null, id: a ? a.id : null, classe: a ? String(a.className).slice(0, 80) : null, texto: a ? (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60) : null, focusVisible: a ? a.matches(':focus-visible') : null, rect: a ? (({ x, y, width, height }) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height) }))(a.getBoundingClientRect()) : null };
      });
      const s0 = await info();
      reg.passos.push({ n: 0, ...s0, estilo: await page.evaluate(() => { const a = document.activeElement; if (!a) return null; const s = getComputedStyle(a); return { outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor, outlineOffset: s.outlineOffset, boxShadow: s.boxShadow }; }) });
      for (let i = 1; i <= 5; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(150);
        const s = await info();
        reg.passos.push({ n: i, ...s, estilo: await page.evaluate(() => { const a = document.activeElement; if (!a) return null; const st = getComputedStyle(a); return { outlineStyle: st.outlineStyle, outlineWidth: st.outlineWidth, outlineColor: st.outlineColor, outlineOffset: st.outlineOffset, boxShadow: st.boxShadow }; }) });
      }
    } catch (e) { reg.erro = String(e.message).slice(0, 300); }
    resultado.push(reg);
    await ctx.close();
  }
}
await browser.close();
const saida = { geradoEm: new Date().toISOString(), nota: 'modal #dialogo-regras aberto por teclado (foco no #botao-regras-opcionais, Enter); Tab x5; estilo computado do elemento focado', resultados: resultado };
fs.writeFileSync(OUT, JSON.stringify(saida, null, 1));
for (const r of resultado) { console.log(r.tema, r.viewport, r.erro || ''); for (const p of r.passos) console.log(' ', p.n, p.dialogoAberto, p.dentroDoDialogo, p.tag, p.id, (p.texto||'').slice(0,30), p.estilo && `${p.estilo.outlineStyle} ${p.estilo.outlineWidth} ${p.estilo.outlineColor} off ${p.estilo.outlineOffset} shadow ${p.estilo.boxShadow}`); }
