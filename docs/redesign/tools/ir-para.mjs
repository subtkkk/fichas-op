// Ir para: para cada uma das 21 raras, busca pelo nome e por um sinônimo fixo de 02-arquitetura.md A.6.
// uso: node ir-para.mjs --saida <pasta> [--base URL]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { semente } from './capturar.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const args = {}; for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i]; if (a.startsWith('--')) { args[a.slice(2)] = process.argv[i + 1]; i++; } }
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const SAIDA = path.resolve(args.saida);
const fixtures = {};
['nova', 'combatente', 'especialista', 'ocultista'].forEach(k => { fixtures[k] = JSON.parse(fs.readFileSync(path.join(aqui, '..', 'fixtures', `ficha-${k}.json`), 'utf8')); });
// [id, rótulo, consulta por nome, esperado (regex do nome da entrada), sinônimo A.6 (ou null), esperado do sinônimo]
const RARAS = [
  [1, 'Regras opcionais', 'regras opcionais', /Regras opcionais/i, null],
  [2, 'Tema da ficha', 'tema da ficha', /Tema da ficha/i, 'cor', /Tema da ficha/i],
  [3, 'Fontes', 'fontes', /Fontes/i, null],
  [4, 'Termos da ficha', 'termos da ficha', /Termos da ficha/i, null],
  [5, 'Exportar ficha (.json)', 'exportar ficha', /Exportar ficha/i, 'levar', /Exportar ficha/i],
  [6, 'Baixar .md', 'baixar .md', /Baixar \.md/i, null],
  [7, 'Imprimir / PDF', 'imprimir', /Imprimir/i, 'pdf', /Imprimir/i],
  [8, 'Compartilhar ficha', 'compartilhar ficha', /Compartilhar ficha/i, null],
  [9, 'Duplicar ficha', 'duplicar ficha', /Duplicar ficha/i, null],
  [10, 'Excluir ficha', 'excluir ficha', /Excluir ficha/i, null],
  [11, 'Importar .json', 'importar', /Importar \.json/i, null],
  [12, 'Backup de todas', 'backup de todas', /Backup de todas/i, 'salvar', /Backup de todas/i],
  [13, 'Aparência', 'aparencia', /Apar[eê]ncia/i, 'tema', /Apar[eê]ncia/i],
  [14, 'Sobre', 'sobre', /Sobre/i, null],
  [15, 'Ajuda de teclado', 'ajuda de teclado', /Ajuda de teclado/i, 'atalho', /Ajuda de teclado/i],
  [16, 'Atalhos 1-9, [ ], /, Ctrl K', 'atalhos', /Ajuda de teclado/i, 'tecla', /Ajuda de teclado/i],
  [17, 'Modo livre', 'modo livre', /Editar (atributos|perícias)/i, 'livre', /Editar (atributos|perícias)/i],
  [18, 'Conta', 'conta', /Conta/i, 'admin', /Conta/i, 'worker'],
  [19, 'Admin', 'admin', /Conta/i, 'administração', /Conta/i, 'worker'],
  [20, 'Ficha compartilhada: Salvar uma cópia / Sair', 'salvar uma cópia', /Salvar uma cópia/i, null, null, 'compartilhada'],
  [21, 'Falha ao salvar -> Backup de todas', 'backup', /Backup de todas/i, 'salvar', /Backup de todas/i]
];
const navegador = await chromium.launch();
const out = [];
for (const vpn of [[1440, 900, false], [390, 844, true]]) {
  const ctx = await navegador.newContext({ viewport: { width: vpn[0], height: vpn[1] }, isMobile: vpn[2], hasTouch: vpn[2], reducedMotion: 'reduce', locale: 'pt-BR', serviceWorkers: 'block' });
  const itens = semente(fixtures, 'cheio', 'escuro', 'combatente');
  await ctx.addInitScript((it) => { try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {} }, itens);
  const page = await ctx.newPage();
  await page.goto(BASE + '#/ficha/' + fixtures.combatente.ficha.id, { waitUntil: 'load' });
  await page.waitForFunction(() => window.OP && document.body.dataset.vista, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  const buscar = async (q) => {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(200);
    await page.fill('#ir-para-campo', q);
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => Array.from(document.querySelectorAll('#ir-para-lista [role=option]')).map(e => e.textContent.replace(/\s+/g, ' ').trim()));
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    return r;
  };
  for (const [id, rot, qn, en, qs, es, nota] of RARAS) {
    const rn = await buscar(qn);
    const reg = { rara: id, nome: rot, viewport: `${vpn[0]}x${vpn[1]}`, porNome: { consulta: qn, achou: rn.some(t => en.test(t)), posicao: rn.findIndex(t => en.test(t)) + 1, total: rn.length, primeiras: rn.slice(0, 4) } };
    if (qs) { const rs = await buscar(qs); reg.porSinonimo = { consulta: qs, achou: rs.some(t => es.test(t)), posicao: rs.findIndex(t => es.test(t)) + 1, total: rs.length, primeiras: rs.slice(0, 4) }; }
    else reg.porSinonimo = { consulta: null, achou: null, nota: 'A.6 não lista sinônimo fixo para esta entrada' };
    if (nota) reg.nota = nota === 'worker' ? 'sem Worker local a entrada Conta não aparece (A.6: só se houver Worker)' : 'só existe em ficha compartilhada (precisa de Worker)';
    out.push(reg);
  }
  await ctx.close();
}
await navegador.close();
fs.mkdirSync(SAIDA, { recursive: true });
fs.writeFileSync(path.join(SAIDA, 'ir-para.json'), JSON.stringify(out, null, 1));
const resumo = (vp) => { const l = out.filter(r => r.viewport === vp); return `${vp}: nome ${l.filter(r => r.porNome.achou).length}/21; sinônimo ${l.filter(r => r.porSinonimo.achou).length}/${l.filter(r => r.porSinonimo.consulta).length} testados`; };
console.log(resumo('1440x900')); console.log(resumo('390x844'));
out.filter(r => r.viewport === '1440x900').forEach(r => console.log(r.rara, r.nome, '| nome', r.porNome.achou, r.porNome.posicao, '|', r.porSinonimo.consulta, r.porSinonimo.achou, r.porSinonimo.posicao));
