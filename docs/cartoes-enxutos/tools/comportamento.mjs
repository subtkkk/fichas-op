// Comportamento dos cartões do Arquivo (docs/cartoes-enxutos/PLANO.md §9.5): clique no ícone x no cartão,
// foco depois de Excluir e de Duplicar, Esc na dica. Uso: node docs/cartoes-enxutos/tools/comportamento.mjs [--base URL]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.resolve(aqui, '../../redesign/fixtures');
const i = process.argv.indexOf('--base');
const BASE = (i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const fx = {};
for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) fx[f] = JSON.parse(fs.readFileSync(path.join(FIX, 'ficha-' + f + '.json'), 'utf8'));
const ordem = ['combatente', 'ocultista', 'especialista', 'nova'];
const itens = { op_prefs: JSON.stringify({ tema: 'escuro', som: 'nao' }), op_idx_v2: JSON.stringify({ versao: 2, atualId: fx.combatente.ficha.id, fichas: ordem.map(k => fx[k].indice) }) };
ordem.forEach(k => { itens['op_f_' + fx[k].ficha.id] = JSON.stringify(fx[k].ficha); });

let falhas = 0;
function conferir(nome, ok, extra) { if (!ok) falhas++; console.log((ok ? '  ok   ' : '  FALHA ') + nome + (extra ? ' → ' + extra : '')); }

const browser = await chromium.launch();
for (const vp of [{ w: 1440, h: 900, toque: false }, { w: 390, h: 844, toque: true }]) {
  console.log(`\n${vp.w}x${vp.h}`);
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.toque, isMobile: vp.toque, reducedMotion: 'reduce' });
  await ctx.addInitScript(it => { if (!sessionStorage.getItem('semeado')) { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); sessionStorage.setItem('semeado', '1'); } }, itens);
  const p = await ctx.newPage();
  await p.goto(BASE + '#/arquivo'); await p.waitForSelector('#lista-fichas li');
  const foco = () => p.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className) + '|' + (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 40)) + '|' + (a.closest('li') ? a.closest('li').getAttribute('data-ficha') : '') : ''; });
  // 1. Clique no ícone Exportar não abre a ficha; no vão entre ícones também não
  const cartao = p.locator('#lista-fichas li').nth(1);
  const download = p.waitForEvent('download', { timeout: 3000 }).catch(() => null);
  await cartao.locator('[data-ficha-acao="exportar"]').click();
  await download;
  conferir('clique no ícone Exportar não muda o hash', (await p.evaluate(() => location.hash)) === '#/arquivo');
  const caixa = await cartao.locator('.cartao-agente__acoes').boundingBox();
  const b1 = await cartao.locator('[data-ficha-acao="duplicar"]').boundingBox();
  await p.mouse.click(b1.x + b1.width + 1.5, b1.y + b1.height / 2);
  conferir('clique no vão entre os ícones não abre a ficha', (await p.evaluate(() => location.hash)) === '#/arquivo', JSON.stringify(caixa));
  // 2. Duplicar devolve o foco ao mesmo botão
  const idDup = await cartao.getAttribute('data-ficha');
  await cartao.locator('[data-ficha-acao="duplicar"]').focus();
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
  const fDup = await foco();
  conferir('Duplicar devolve o foco ao Duplicar do mesmo cartão', fDup.startsWith('botao-icone cartao-agente__acao|Duplicar') && fDup.endsWith('|' + idDup), fDup);
  conferir('a cópia entrou na lista (5 cartões)', (await p.locator('#lista-fichas li').count()) === 5);
  // 3. Excluir: confirma, oferece Desfazer e o foco vai ao cartão seguinte
  const ids = await p.locator('#lista-fichas li').evaluateAll(l => l.map(x => x.getAttribute('data-ficha')));
  const alvo = ids[1];
  await p.locator(`#lista-fichas li[data-ficha="${alvo}"] [data-ficha-acao="excluir"]`).focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('#dialogo-confirmar[open]');
  conferir('Excluir pede confirmação', true);
  await p.locator('#confirmar-ok').click();
  await p.waitForTimeout(400);
  const fEx = await foco();
  conferir('depois de Excluir o foco vai ao link do cartão seguinte', fEx.startsWith('cartao-agente__link') && fEx.endsWith('|' + ids[2]), fEx);
  const aviso = await p.locator('.aviso-app').last().innerText().catch(() => '');
  conferir('o aviso oferece Desfazer', /Desfazer/.test(aviso), aviso.replace(/\n/g, ' '));
  // 4. Clique em outro ponto do cartão abre a ficha
  const prim = p.locator('#lista-fichas li').first();
  const bb = await prim.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height - 6);
  await p.waitForTimeout(300);
  const hash = await p.evaluate(() => location.hash);
  conferir('clique no pé do cartão (fora dos ícones) abre #/ficha/…', hash.startsWith('#/ficha/'), hash);
  // 5. Esc esconde a dica sem mover o foco (só no computador)
  if (!vp.toque) {
    await p.goto(BASE + '#/arquivo'); await p.waitForSelector('#lista-fichas li');
    await p.locator('body').click({ position: { x: 5, y: 300 } });
    // chega ao botão pelo teclado para ter :focus-visible
    await p.locator('#lista-fichas li').first().locator('.cartao-agente__link').focus();
    await p.keyboard.press('Tab');
    await p.waitForTimeout(500); // a dica tem transição
    const vis = () => p.evaluate(() => { const a = document.activeElement; const d = getComputedStyle(a, '::after'); return d.visibility + '/' + d.opacity + '/' + d.content + '/' + a.matches(':focus-visible') + '/' + a.hasAttribute('data-dica-oculta'); });
    const antes = await vis();
    const fAntes = await foco();
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
    const depois = await vis();
    conferir('a dica aparece no foco por teclado', antes.startsWith('visible'), antes);
    conferir('Esc esconde a dica sem mover o foco', depois.startsWith('hidden') && (await foco()) === fAntes, depois);
  }
  await ctx.close();
}
await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nsem falhas');
process.exit(falhas ? 1 : 0);
