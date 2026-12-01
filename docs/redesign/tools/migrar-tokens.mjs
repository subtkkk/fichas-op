// Migra literais de design de css/style.css para os tokens (etapa 01 do redesign; 02-arquitetura B.2 a B.7).
// Uso: node migrar-tokens.mjs <css/style.css> [--seco]
// Lê as linhas apontadas por contar-literais.mjs (categorias espaco, fonte, raio, sombra, camada, duracao, cor)
// e reescreve só o valor dessas declarações. Roda uma vez; depois confira com contar-literais.mjs (meta 0).
// Regras de arredondamento (B.3): token mais próximo; empate vai para o menor.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const arq = process.argv[2];
const seco = process.argv.includes('--seco');
if (!arq) { console.error('Uso: node migrar-tokens.mjs <css/style.css> [--seco]'); process.exit(2); }

const tmp = path.join(process.env.TMPDIR || '/tmp', 'migrar-tokens-lit.json');
try { execFileSync('node', [path.join(aqui, 'contar-literais.mjs'), arq, '--json', tmp, '--quieto'], { stdio: 'ignore' }); } catch (e) { /* código != 0 não é erro aqui */ }
const lit = JSON.parse(fs.readFileSync(tmp, 'utf8'));
let css = fs.readFileSync(arq, 'utf8');

/* ---------- escalas ---------- */
const ESPACO = [[2, 'e0-5'], [4, 'e1'], [6, 'e1-5'], [8, 'e2'], [10, 'e2-5'], [12, 'e3'], [14, 'e3-5'], [16, 'e4'], [20, 'e5'], [24, 'e6'], [32, 'e8'], [40, 'e10'], [48, 'e12'], [64, 'e16']];
function maisProximo(v, tabela) {
  let melhor = tabela[0], dist = Infinity;
  for (const t of tabela) { const d = Math.abs(t[0] - v); if (d < dist) { dist = d; melhor = t; } }
  return melhor;
}
function espaco(px) {
  const neg = px < 0, v = Math.abs(px), sg = neg ? -1 : 1;
  if (v === 0) return '\u0000ZERO';
  if (v < 2) return `calc(var(--e0-5) * ${+(sg * v / 2).toFixed(3)})`;
  if (v > 66) return `calc(${sg * Math.round(v / 4)} * var(--e1))`;
  const expr = `var(--${maisProximo(v, ESPACO)[1]})`;
  return neg ? `calc(-1 * ${expr})` : expr;
}

const FONTE = [[12, 'micro'], [13, 'pequeno'], [14, 'controle'], [15, 'corpo'], [16, 'medio'], [20, 'grande'], [24, 'titulo-bloco'], [30, 'titulo']];
const FONTE_LINHA = { // clamp() e casos que não saem do arredondamento (linha original)
  2739: '--t-display', 2977: '--t-nome', 3208: '--t-tela', 4036: '--t-titulo', 4601: '--t-nome', 11369: '--t-campo', 12325: '--t-titulo-bloco',
};
function fonteToken(p, e, bloco) {
  if (p < 12) p = 12;
  if (p > 30.5) return p < 45 ? '--t-nome' : '--t-tela';
  const t = maisProximo(p, FONTE)[1];
  const mono = /var\(--fonte-mono\)/.test(e.valor);
  const maiuscula = /text-transform:\s*uppercase/.test(bloco);
  if (t === 'micro') return (mono || maiuscula) ? '--t-rotulo' : '--t-micro';
  if (t === 'medio') {
    const ehCampo = e.seletor.split(',').some((s) => /^(input|select|textarea|\.controle|\.seletor)(\[[^\]]*\])?(:[a-z-]+)*$/.test(s.trim().split(/\s+/).pop()));
    if (ehCampo) return '--t-campo';
    if (e.prop === 'font' && mono) return '--t-numeral';
    return '--t-medio';
  }
  return '--t-' + t;
}

function raio(v) {
  v = v.trim();
  if (v === '0') return 'var(--raio-reto)';
  if (v === '50%') return 'var(--raio-circulo)';
  return v.replace(/(?<![\w.-])([0-9.]+)px/g, (m, n) => {
    n = +n; return n >= 900 ? 'var(--raio-pilula)' : n <= 4 ? 'var(--raio-1)' : n <= 8 ? 'var(--raio-2)' : n <= 10 ? 'var(--raio-3)' : 'var(--raio-4)';
  });
}

const Z = { '-1': '--z-abaixo', 1: '--z-elevado', 2: '--z-elevado', 6: '--z-preso-local', 20: '--z-preso-local', 25: '--z-preso-local', 30: '--z-cabecalho', 40: '--z-cabecalho', 60: '--z-barra', 120: '--z-aviso', 150: '--z-aviso', 200: '--z-painel', 390: '--z-painel', 400: '--z-painel' };

/* ---------- duração ---------- */
function tempoMs(txt) { return /ms$/.test(txt) ? parseFloat(txt) : parseFloat(txt) * 1000; }
function duracaoToken(ms, e) {
  if (ms >= 1000) return 'var(--dur-atmosfera)';
  if (ms === 120) return 'var(--dur-1)';
  if (ms === 160 && /vt-sair|saindo|saida/.test(e.valor)) return 'var(--dur-saida)';
  if (ms === 220 && /saida|saindo/.test(e.valor) && !/fundo/.test(e.valor)) return 'var(--dur-saida)';
  if (ms === 700 && /--luz-/.test(e.valor)) return 'var(--dur-4)';
  if (ms <= 120) return 'var(--dur-1)';
  if (ms <= 240) return 'var(--dur-2)';
  return 'var(--dur-3)';
}
function atraso(ms) {
  if (ms === 0) return 'var(--dur-zero)';
  const n = ms / 120;
  if (n === 1) return 'var(--dur-1)';
  if (Number.isInteger(n)) return `calc(var(--dur-1) * ${n})`;
  return `calc(var(--dur-1) * ${Math.round(ms / 40)} / 3)`;
}
function duracao(e) {
  let extra = '';
  const partes = []; let prof = 0, ini = 0;
  for (let i = 0; i < e.valor.length; i++) {
    const c = e.valor[i];
    if (c === '(') prof++; else if (c === ')') prof--;
    else if (c === ',' && prof === 0) { partes.push(e.valor.slice(ini, i)); ini = i + 1; }
  }
  partes.push(e.valor.slice(ini));
  const novo = partes.map((seg) => {
    let k = 0;
    return seg.replace(/(?<![\w.-])([0-9.]+(?:ms|s))(?![\w-])/g, (m, t) => {
      const ms = tempoMs(t);
      const ehProp = /^animation-delay|^transition-delay/.test(e.prop);
      const ehAtraso = ehProp || (k++ === 1 && /^(animation|transition)$/.test(e.prop));
      if (/^animation-duration|^transition-duration/.test(e.prop) && ms <= 1) return 'var(--dur-corte)';
      if (ehProp && ms === 0) return 'var(--dur-zero)';
      if (ehAtraso) return atraso(ms);
      if (ms >= 1000) extra = `--dur-atmosfera: ${t};`;
      return duracaoToken(ms, e);
    });
  }).join(',');
  return { valor: novo, extra };
}

/* ---------- sombras (decisão por linha original; ver docs/redesign/evidencias/etapa-01/t1/efeitos-previstos.md) ---------- */
const SOMBRA = {
  909: 'var(--anel-selecao)', 959: 'var(--sombra-1)', 1000: 'var(--sombra-1)', 1010: 'var(--sombra-2)', 1055: 'var(--sombra-1)', 1062: 'var(--sombra-2)',
  1149: 'var(--sombra-1)', 1168: 'var(--sombra-1)', 1185: 'var(--sombra-2)', 1196: 'var(--sombra-1)', 1204: 'var(--sombra-1)',
  1294: null, 1304: null, 1421: 'var(--anel-selecao)', 1454: null, 1475: 'FOCO', 1606: null, 1675: null, 1688: 'var(--sombra-1)',
  2297: null, 2381: 'var(--anel-selecao)', 2387: 'var(--anel-selecao)', 2396: 'var(--anel-selecao)', 2533: 'var(--anel-selecao)', 2628: null, 2687: 'var(--anel-selecao)',
  3166: null, 3175: null, 3284: null, 3323: 'var(--sombra-1)', 3347: null, 3407: null, 3426: 'var(--sombra-3), var(--anel-selecao)',
  3451: 'var(--anel-selecao), var(--sombra-2)', 3630: null, 3635: null, 3644: null, 3765: null, 3862: null, 3883: null, 4157: null, 4202: null, 4238: null,
  4463: 'var(--anel-selecao)', 4593: null, 5086: 'var(--sombra-2), var(--anel-selecao)', 5347: 'var(--sombra-1)', 5426: null, 5534: null, 5564: null, 5797: null,
  6158: 'var(--sombra-2)', 6568: null, 6716: 'var(--sombra-1)', 7090: null, 7360: 'var(--sombra-2)', 7642: null, 8895: 'var(--sombra-1)', 9029: 'var(--sombra-2)', 9034: null,
  9174: 'var(--anel-selecao)', 9203: null, 9248: 'var(--anel-selecao)', 9261: 'var(--anel-selecao)', 11888: 'var(--sombra-2)', 11961: 'var(--sombra-gaveta)', 12577: 'var(--sombra-2)',
  12610: null, 12615: null, 14502: 'var(--filete)', 15250: 'var(--sombra-1)',
};

/* ---------- localização da declaração ---------- */
const iniLinha = [0];
for (let i = 0; i < css.length; i++) if (css[i] === '\n') iniLinha.push(i + 1);
function localizar(e) {
  const n = +e.local.split(':')[1];
  const desde = iniLinha[n - 1];
  const re = new RegExp('(^|[\\s;{])(' + e.prop.replace(/-/g, '\\-') + ')\\s*:', 'g');
  re.lastIndex = desde;
  const m = re.exec(css);
  if (!m) throw new Error('declaração não achada: ' + e.local + ' ' + e.prop);
  const ini = m.index + m[1].length;
  const vIni = m.index + m[0].length;
  let prof = 0, asp = null, fim = vIni;
  for (; fim < css.length; fim++) {
    const c = css[fim];
    if (asp) { if (c === '\\') fim++; else if (c === asp) asp = null; continue; }
    if (c === '"' || c === "'") asp = c;
    else if (c === '(') prof++;
    else if (c === ')') prof--;
    else if (prof === 0 && (c === ';' || c === '}')) break;
  }
  return { ini, vIni, fim, temPontoEVirgula: css[fim] === ';' };
}
function bloco(pos) {
  const a = Math.max(css.lastIndexOf('{', pos), css.lastIndexOf('}', pos));
  let b = css.indexOf('}', pos); if (b < 0) b = css.length;
  return css.slice(a + 1, b);
}

const entradas = [];
for (const cat of ['espaco', 'fonte', 'raio', 'sombra', 'camada', 'duracao', 'cor']) for (const e of lit.lista[cat]) entradas.push({ ...e, cat });
const alvos = entradas.map((e) => ({ e, p: localizar(e) })).sort((a, b) => b.p.ini - a.p.ini);

const log = {};
for (const { e, p } of alvos) {
  const linha = +e.local.split(':')[1];
  const valorAnt = css.slice(p.vIni, p.fim);
  let novoValor = null, remover = false, trocaDecl = null, extra = '';
  const bl = bloco(p.ini);
  if (e.cat === 'espaco') {
    novoValor = valorAnt.replace(/(?<![\w.-])(-?)([0-9.]+)px(?![\w-])/g, (m, s, n) => espaco(s ? -n : +n));
    // 0px dentro de calc()/env() é preservado como comprimento; fora disso vira 0
    novoValor = novoValor.replace(/\u0000ZERO/g, /env\(/.test(valorAnt) ? 'calc(0 * var(--e1))' : '0');
  } else if (e.cat === 'fonte') {
    novoValor = valorAnt.replace(/(?<![\w.-])([0-9.]+)(rem|px|em)(?![\w-])/, (m, n, u) => {
      const tok = FONTE_LINHA[linha] || fonteToken(u === 'px' ? +n : +n * 16, e, bl);
      return `var(${tok})`;
    });
    if (FONTE_LINHA[linha]) { // clamp(...) / max(...) inteiro vira o token
      novoValor = valorAnt.replace(/clamp\([^)]*\)|max\([^)]*\)/, `var(${FONTE_LINHA[linha]})`);
    }
  } else if (e.cat === 'raio') {
    novoValor = ' ' + raio(valorAnt);
  } else if (e.cat === 'camada') {
    const t = Z[valorAnt.trim()]; if (!t) throw new Error('z-index sem token: ' + e.local + ' ' + valorAnt);
    novoValor = ` var(${t})`;
  } else if (e.cat === 'duracao') {
    const r = duracao({ ...e, valor: valorAnt }); novoValor = r.valor; extra = r.extra;
  } else if (e.cat === 'sombra') {
    if (!(linha in SOMBRA)) throw new Error('sombra sem decisão: ' + e.local);
    const d = SOMBRA[linha];
    if (d === null) remover = true; else if (d === 'FOCO') trocaDecl = 'outline: var(--foco-largura) solid var(--cor-foco);\n  outline-offset: 2px'; else novoValor = ' ' + d;
  } else if (e.cat === 'cor') {
    if (/--cor-painel/.test(e.prop)) novoValor = ' var(--cor-aco)';
    else novoValor = valorAnt.replace(/var\(--el-sangue, #e5476f\)/, 'var(--el-sangue)');
  }
  if (!log[e.cat]) log[e.cat] = 0; log[e.cat]++;
  if (remover) {
    // apaga a declaração inteira, com a indentação e a quebra de linha
    let a = p.ini; while (a > 0 && css[a - 1] === ' ') a--;
    let b = p.temPontoEVirgula ? p.fim + 1 : p.fim;
    if (css[b] === '\n') b++;
    css = css.slice(0, a) + css.slice(b);
    continue;
  }
  if (trocaDecl) { css = css.slice(0, p.ini) + trocaDecl + css.slice(p.fim); continue; }
  if (e.cat !== 'espaco' && e.cat !== 'fonte' && e.cat !== 'raio' && e.cat !== 'camada') {
    // as categorias abaixo reescrevem o valor inteiro (começa depois dos dois pontos)
  }
  const prefixo = (e.cat === 'duracao' || e.cat === 'sombra' || (e.cat === 'cor' && /--cor-painel/.test(e.prop))) ? '' : '';
  css = css.slice(0, p.vIni) + (novoValor ?? valorAnt) + css.slice(p.fim);
  if (extra) {
    // a declaração --dur-atmosfera vai antes, na mesma indentação
    const a = css.lastIndexOf('\n', p.ini) + 1;
    const indent = css.slice(a, p.ini).match(/^\s*/)[0];
    css = css.slice(0, a) + indent + extra + '\n' + css.slice(a);
  }
}

// remove regras que ficaram vazias
css = css.replace(/\n[^\n{}]*\{\s*\}\n/g, '\n');
if (!seco) fs.writeFileSync(arq, css);
console.log('migrado:', JSON.stringify(log));
