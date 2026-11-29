// Compara dois checks.json do capturar.mjs (baseline x etapa), por tela/viewport/tema.
// Uso: node comparar.mjs <pasta-baseline> <pasta-etapa> [--saida <pasta>] [--tol-pos 4] [--tol-tam 8] [--ignorar-ausentes]
// Saída (padrão: a pasta da etapa): relatorio-comparacao.md (<= 60 linhas) + comparacao.json.
// Campos comparados (só as capturas presentes nos dois lados; campo ausente num dos lados = "n/d", não é diferença):
//   overflow.excesso, alvos.menor44, alvos.menor24, textosPequenos.elementos, camposPequenos.elementos,
//   axe graves (regras e nós), fixos.topoPct/rodapePct, cls por captura (> --tol-cls, 0,02), LCP pela MEDIANA por viewport
//   (principais, escuro; > --tol-lcp, 25%; o LCP por captura oscila demais para comparar um a um),
//   consoleTotal, requisicoesFalhasTotal, erro/aberto, testes (total, aprovados, falhas),
//   secoes: posição (x ou y) > tol-pos px, tamanho (w ou h) > tol-tam px, seção nova ou removida.
// --ignorar-ausentes: capturas que existem só de um lado não contam como diferença (execução parcial contra a baseline completa).
// Código de saída: 0 sem diferenças, 1 com diferenças.
import fs from 'fs';
import path from 'path';

const args = {};
const pos = [];
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) { const p = process.argv[i + 1]; if (p === undefined || p.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = p; i++; } } else pos.push(a);
}
if (pos.length < 2) { console.error('Uso: node comparar.mjs <pasta-baseline> <pasta-etapa> [--saida pasta]'); process.exit(2); }
const [pa, pb] = pos.map(p => path.resolve(p));
const TOL_CLS = Number(args['tol-cls'] || 0.02), TOL_LCP = Number(args['tol-lcp'] || 0.25);
const TOL_POS = Number(args['tol-pos'] || 4), TOL_TAM = Number(args['tol-tam'] || 8);
const A = JSON.parse(fs.readFileSync(path.join(pa, 'checks.json'), 'utf8'));
const B = JSON.parse(fs.readFileSync(path.join(pb, 'checks.json'), 'utf8'));
const SAIDA = path.resolve(args.saida || pb);

const chave = (c) => `${c.tela}@${c.viewport}/${c.tema}`;
const mapa = (d) => new Map(d.capturas.map(c => [chave(c), c]));
const ma = mapa(A), mb = mapa(B);
const dif = []; // { chave, campo, antes, depois }
const add = (k, campo, antes, depois) => dif.push({ chave: k, campo, antes, depois });
const get = (o, caminho) => caminho.split('.').reduce((x, c) => (x == null ? undefined : x[c]), o);
const NUM = ['overflow.excesso', 'alvos.menor44', 'alvos.menor24', 'textosPequenos.elementos', 'camposPequenos.elementos', 'fixos.topoPct', 'fixos.rodapePct', 'consoleTotal', 'requisicoesFalhasTotal'];
const nosAxe = (c) => (c.axe && c.axe.graves || []).reduce((s, x) => s + x.contagem, 0);
const regrasAxe = (c) => (c.axe && c.axe.graves || []).map(x => x.id).sort().join(',');

let comuns = 0, soA = [], soB = [], semCampo = {};
for (const [k, a] of ma) {
  const b = mb.get(k);
  if (!b) { soA.push(k); continue; }
  comuns++;
  for (const c of NUM) {
    const va = get(a, c), vb = get(b, c);
    if (va === undefined || vb === undefined) { semCampo[c] = (semCampo[c] || 0) + 1; continue; }
    if (va !== vb) add(k, c, va, vb);
  }
  if (a.axe && b.axe) {
    if (nosAxe(a) !== nosAxe(b) || regrasAxe(a) !== regrasAxe(b)) add(k, 'axe.graves', `${regrasAxe(a) || '-'} (${nosAxe(a)} nós)`, `${regrasAxe(b) || '-'} (${nosAxe(b)} nós)`);
  }
  if (a.cls != null && b.cls != null && Math.abs(b.cls - a.cls) > TOL_CLS) add(k, 'cls', a.cls, b.cls);
  if (Boolean(a.erro) !== Boolean(b.erro) || a.aberto !== b.aberto) add(k, 'aberto/erro', `${a.aberto} ${a.erro || ''}`.trim(), `${b.aberto} ${b.erro || ''}`.trim());
  const sa = a.secoes, sb = b.secoes;
  if (sa && sb) {
    for (const s of Object.keys(sa)) {
      if (!sb[s]) { add(k, 'secao removida', s, '-'); continue; }
      const p = sa[s], q = sb[s];
      const dp = Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)), dt = Math.max(Math.abs(p.w - q.w), Math.abs(p.h - q.h));
      if (dp > TOL_POS) add(k, `secao posição > ${TOL_POS}px: ${s}`, `${p.x},${p.y}`, `${q.x},${q.y}`);
      if (dt > TOL_TAM) add(k, `secao tamanho > ${TOL_TAM}px: ${s}`, `${p.w}x${p.h}`, `${q.w}x${q.h}`);
    }
    for (const s of Object.keys(sb)) if (!sa[s]) add(k, 'secao nova', '-', s);
  } else semCampo.secoes = (semCampo.secoes || 0) + 1;
}
for (const k of mb.keys()) if (!ma.has(k)) soB.push(k);
// LCP é muito ruidoso por captura (mesma tela, mesma máquina: de -88% a +370% entre duas execuções); compara-se a
// MEDIANA por viewport (capturas principais, tema escuro, presentes nos dois lados) com a tolerância relativa --tol-lcp.
const mediana = (v) => { const o = v.slice().sort((x, y) => x - y); return o.length ? o[Math.floor(o.length / 2)] : null; };
const lcpPorVp = (m) => { const r = {}; for (const [k, c] of m) { if (!mb.has(k) || !ma.has(k) || c.tipo !== 'principal' || c.tema !== 'escuro' || c.lcpMs == null) continue; (r[c.viewport] = r[c.viewport] || []).push(c.lcpMs); } return r; };
const la = lcpPorVp(ma), lb = lcpPorVp(mb);
for (const vp of Object.keys(la)) { const x = mediana(la[vp]), y = mediana(lb[vp] || []); if (x != null && y != null && Math.abs(y - x) > x * TOL_LCP) add('agregado@' + vp, 'lcpMs mediana', x, y); }
const ta = A.testes || {}, tb = B.testes || {};
for (const c of ['total', 'aprovados', 'falhas']) if (ta[c] !== tb[c]) add('testes', c, ta[c], tb[c]);
if (ta.erro || tb.erro) add('testes', 'erro', ta.erro || '-', tb.erro || '-');

// resumo por campo
const porCampo = {};
dif.forEach(d => { const c = d.campo.replace(/:.*/, ''); porCampo[c] = porCampo[c] || { n: 0, telas: new Set() }; porCampo[c].n++; porCampo[c].telas.add(d.chave); });
const resumo = Object.fromEntries(Object.entries(porCampo).map(([c, v]) => [c, { diferencas: v.n, telas: v.telas.size }]));
const json = { baseline: pa, etapa: pb, tolerancias: { posicaoPx: TOL_POS, tamanhoPx: TOL_TAM }, capturasComuns: comuns, soNaBaseline: soA, soNaEtapa: soB, campoAusenteEmUmLado: semCampo, totalDiferencas: dif.length, resumo, diferencas: dif };
fs.mkdirSync(SAIDA, { recursive: true });
fs.writeFileSync(path.join(SAIDA, 'comparacao.json'), JSON.stringify(json, null, 1) + '\n');

const L = [];
L.push(`# Comparação: ${path.basename(pb)} contra ${path.basename(pa)}`);
L.push(`Capturas comuns ${comuns} | só na baseline ${soA.length} | só na etapa ${soB.length} | tolerâncias: posição ${TOL_POS} px, tamanho ${TOL_TAM} px | diferenças ${dif.length}`);
L.push(`Testes: baseline ${ta.total ?? 'n/d'}/${ta.falhas ?? 'n/d'} falhas | etapa ${tb.total ?? 'n/d'}/${tb.falhas ?? 'n/d'} falhas`);
if (Object.keys(semCampo).length) L.push('Campo ausente em um dos lados (não comparado): ' + Object.entries(semCampo).map(([c, n]) => `${c} x${n}`).join(', '));
if (!dif.length && (args['ignorar-ausentes'] || (!soA.length && !soB.length))) L.push('0 diferenças.');
else {
  L.push('');
  L.push('| campo | diferenças | telas |'); L.push('|---|---|---|');
  Object.entries(resumo).sort((x, y) => y[1].diferencas - x[1].diferencas).slice(0, 14).forEach(([c, v]) => L.push(`| ${c} | ${v.diferencas} | ${v.telas} |`));
  L.push('');
  L.push('Primeiras diferenças (tela@viewport/tema: campo antes -> depois; lista completa em comparacao.json):');
  const sobra = 60 - L.length - 3;
  dif.slice(0, Math.max(5, sobra)).forEach(d => L.push(`- ${d.chave}: ${d.campo} ${d.antes} -> ${d.depois}`));
  if (soA.length) L.push(`Só na baseline: ${soA.slice(0, 3).join(', ')}${soA.length > 3 ? ' ...' : ''}`);
  if (soB.length) L.push(`Só na etapa: ${soB.slice(0, 3).join(', ')}${soB.length > 3 ? ' ...' : ''}`);
}
fs.writeFileSync(path.join(SAIDA, 'relatorio-comparacao.md'), L.slice(0, 60).join('\n') + '\n');
console.log(L.slice(0, 8).join('\n'));
const ign = Boolean(args['ignorar-ausentes']);
process.exit(dif.length || (!ign && (soA.length || soB.length)) ? 1 : 0);
