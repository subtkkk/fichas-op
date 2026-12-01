// Verificação ad hoc (etapa 03): OP.runTests em 1280x800, 1024x768 e 390x844. Só lê o site local.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const out = {};
for (const [w, h] of [[1280, 800], [1024, 768], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && typeof OP.runTests === 'function', null, { timeout: 15000 });
  const r = await page.evaluate(async () => { const x = await OP.runTests(); return x; });
  const res = r && typeof r === 'object' ? r : { valor: String(r) };
  out[`${w}x${h}`] = { total: res.total, aprovados: res.aprovados, falhas: res.falhas, linhasDeFalha: (res.linhasDeFalha || []).slice(0, 5) };
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(aqui, 'verif-testes.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
