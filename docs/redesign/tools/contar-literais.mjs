// Conta literais de design FORA dos blocos de tokens em um CSS (03-plano.md §2 e §3, etapa 01, aceite (b)).
// Uso: node contar-literais.mjs <css/style.css> [--json saida.json] [--texto saida.txt] [--quieto]
//
// Parser: remove comentários (mantendo as quebras de linha), respeita strings e parênteses (url(data:...;...)),
// e monta a árvore de blocos. Declarações em várias linhas contam como uma só, na linha da propriedade.
//
// BLOCO DE TOKENS (tudo dentro dele fica de fora da contagem):
//   1. @property (qualquer conteúdo);
//   2. regra de estilo cujos seletores são todos `:root`, `:root[...]` ou `:root:not(...)` (em qualquer profundidade,
//      inclusive dentro de @media/@supports);
//   3. regra de tema: só declara propriedades personalizadas (`--*`) e todo seletor dela tem `[data-elemento` ou `[data-tema`.
//   Regra de componente (ex.: `.painel--defesa { --cor-painel: #a6b8cc }`) NÃO é bloco de tokens: conta como fora.
//
// CATEGORIAS (literal = número com unidade fora de var(--x) sem fallback; fallback dentro de var() conta):
//   espaco   margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left (+ longhands, ex. margin-top, inset-inline)
//            com px|rem|em no valor. (scroll-margin/scroll-padding não entram, como no grep.)
//   fonte    font-size com px|rem|em; e `font:` com tamanho px|rem|em (a altura de linha depois de "/" não conta).
//   raio     border-radius (e border-*-radius) com px|rem|em|% fora de var(), ou só zeros (`border-radius: 0`), como o grep
//            `border-radius:\s*[0-9]`; `0` dentro de uma lista com var() (ex.: `var(--raio-4) var(--raio-4) 0 0`) não conta.
//            O detalhe `pct`/`zero`/`comprimento` sai em "detalheFora" para o plano decidir.
//   sombra   box-shadow com px|rem|em que não seja um único var(--sombra*|--filete*|--anel*) sem fallback.
//   camada   z-index com inteiro literal.
//   duracao  transition*/animation* com Nms ou Ns literal.
//   cor      hex (#rgb, #rgba, #rrggbb, #rrggbbaa) em qualquer valor (fora de url() e de strings).
//
// EXCEÇÕES FECHADAS (saem de "fora" e vão para "excecoes", com o motivo; 03-plano.md §3 etapa 01):
//   fio       box-shadow em que toda camada com comprimento literal tem desfoque 0 e |x|, |y|, espalhamento <= 2px
//             (bordas e fios de 1 a 2 px, inclusive `inset 0 -1px 0`).
//   icone     font-size / font: de regra cujo seletor, no último composto, contém "icone" ou "icon" ou é `svg`
//             (ex.: `.icone-ui`, `.botao-icone svg`, `.estado-vazio__icone`). Só tamanho de fonte: width/height não são categoria.
//   organica  border-radius com "/" e porcentagens (forma orgânica do tema Sangue; no 0520742 está em css/style.css:8903,
//             o plano cita :8868, que mudou de linha).
//   dur-atmosfera  declaração da propriedade personalizada `--dur-atmosfera` (nasce na etapa 01).
//   fonte-raiz     font-size de regra `:root[data-fonte]` (já cai em bloco de tokens; listada só se estiver fora).
//
// Saída: totais por categoria e a lista arquivo:linha (JSON e texto). `arquivoInteiro` = contagem sem tirar tokens nem
// exceções (para comparar com os greps do §3.1, que contam o arquivo todo).
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const arq = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--json' && args[args.indexOf(a) - 1] !== '--texto');
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (!arq) { console.error('Uso: node contar-literais.mjs <css> [--json saida.json] [--texto saida.txt]'); process.exit(2); }

const bruto = fs.readFileSync(arq, 'utf8');

/* ---------- limpeza de comentários (mantém quebras de linha e comprimento) ---------- */
function semComentarios(s) {
  let out = '', i = 0, asp = null;
  while (i < s.length) {
    const c = s[i];
    if (asp) { out += c; if (c === '\\') { out += s[i + 1] || ''; i += 2; continue; } if (c === asp) asp = null; i++; continue; }
    if (c === '"' || c === "'") { asp = c; out += c; i++; continue; }
    if (c === '/' && s[i + 1] === '*') {
      const fim = s.indexOf('*/', i + 2); const e = fim < 0 ? s.length : fim + 2;
      out += s.slice(i, e).replace(/[^\n]/g, ' '); i = e; continue;
    }
    out += c; i++;
  }
  return out;
}
const css = semComentarios(bruto);

/* ---------- parser de blocos ---------- */
// nó: { tipo: 'raiz'|'at'|'regra', cabeca, linha, filhos: [], decls: [{prop, valor, linha}] }
function parse(s) {
  const raiz = { tipo: 'raiz', cabeca: '', linha: 1, filhos: [], decls: [] };
  const pilha = [raiz];
  let linha = 1, ini = 0, iniLinha = 1, par = 0, asp = null;
  const topo = () => pilha[pilha.length - 1];
  const emitirDecl = (txt, ln) => {
    const m = txt.match(/^\s*([-\w]+)\s*:([\s\S]*)$/);
    if (m) topo().decls.push({ prop: m[1].toLowerCase(), valor: m[2].trim().replace(/\s+/g, ' '), linha: ln });
  };
  const primeiraLinha = (txt, base) => base + (txt.match(/^\s*/)[0].match(/\n/g) || []).length;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\n') linha++;
    if (asp) { if (c === '\\') { i++; continue; } if (c === asp) asp = null; continue; }
    if (c === '"' || c === "'") { asp = c; continue; }
    if (c === '(') { par++; continue; }
    if (c === ')') { par--; continue; }
    if (par > 0) continue;
    if (c === '{') {
      const cab = s.slice(ini, i);
      const no = { tipo: /^\s*@/.test(cab) ? 'at' : 'regra', cabeca: cab.trim().replace(/\s+/g, ' '), linha: primeiraLinha(cab, iniLinha), filhos: [], decls: [], pai: topo() };
      topo().filhos.push(no); pilha.push(no); ini = i + 1; iniLinha = linha;
    } else if (c === ';') {
      emitirDecl(s.slice(ini, i), primeiraLinha(s.slice(ini, i), iniLinha)); ini = i + 1; iniLinha = linha;
    } else if (c === '}') {
      const resto = s.slice(ini, i);
      if (resto.trim()) emitirDecl(resto, primeiraLinha(resto, iniLinha));
      if (pilha.length > 1) pilha.pop();
      ini = i + 1; iniLinha = linha;
    }
  }
  return raiz;
}
const arvore = parse(css);

/* ---------- classificação de blocos ---------- */
const SEL_RAIZ = /^:root(\[[^\]]*\]|:not\((?:[^()]|\([^)]*\))*\))*$/;
const partesSeletor = (cab) => cab.split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean);
function ehBlocoDeTokens(no) {
  if (no.tipo === 'at') return /^@property\b/.test(no.cabeca);
  if (no.tipo !== 'regra') return false;
  const sels = partesSeletor(no.cabeca);
  if (sels.length && sels.every(x => SEL_RAIZ.test(x))) return true;
  if (no.decls.length && no.decls.every(d => d.prop.startsWith('--')) && sels.every(x => /\[data-(elemento|tema)/.test(x))) return true;
  return false;
}

/* ---------- predicados dos literais ---------- */
const semVar = (v) => v.replace(/var\(--[\w-]+\)/g, ''); // var sem fallback não é literal
const COMPR = /(?<![\w.-])-?\d*\.?\d+(px|rem|em)\b/;
const comprimentos = (v) => (semVar(v).match(/-?\d*\.?\d+(px|rem|em)\b/g) || []);

const PROP_ESPACO = /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z-]+)?$/;

function sombraFio(v) {
  // cada camada (separada por vírgula fora de parênteses) com comprimento literal: blur 0 e |x|,|y|,espalhamento <= 2px
  const camadas = v.split(/,(?![^(]*\))/);
  let algum = false;
  for (const cam of camadas) {
    const lim = semVar(cam).replace(/(rgba?|hsla?|oklch|oklab|color-mix)\([^)]*(\([^)]*\)[^)]*)*\)/g, '');
    const nums = (lim.match(/-?\d*\.?\d+(px|rem|em)?/g) || []).filter(x => x !== '');
    const lits = comprimentos(cam);
    if (!lits.length) continue;
    algum = true;
    const val = nums.map(n => parseFloat(n));
    if (val.length < 3) return false;
    const [x, y, blur, esp = 0] = val;
    if (!(blur === 0 && Math.abs(x) <= 2 && Math.abs(y) <= 2 && Math.abs(esp) <= 2)) return false;
  }
  return algum;
}

function seletorEhIcone(cab) {
  return partesSeletor(cab).some(p => {
    const ult = p.split(/[\s>+~]+/).filter(Boolean).pop() || '';
    return /icone|icon/i.test(ult) || /^svg\b/i.test(ult);
  });
}

const CATS = ['espaco', 'fonte', 'raio', 'sombra', 'camada', 'duracao', 'cor'];
// retorna lista de { cat, detalhe, excecao|null } para uma declaração
function avaliar(d, no) {
  const out = [];
  const { prop, valor } = d;
  // cor: hex em qualquer valor (fora de url() e strings)
  const limpo = valor.replace(/url\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '');
  if (/#[0-9a-fA-F]{3,8}\b/.test(limpo)) out.push({ cat: 'cor', detalhe: (limpo.match(/#[0-9a-fA-F]{3,8}\b/) || [])[0], excecao: null });
  if (PROP_ESPACO.test(prop) && comprimentos(valor).length) out.push({ cat: 'espaco', detalhe: prop, excecao: null });
  if (prop === 'font-size' && comprimentos(valor).length) {
    let ex = null;
    if (/^:root\[data-fonte/.test(no.cabeca)) ex = 'fonte-raiz';
    else if (seletorEhIcone(no.cabeca)) ex = 'icone';
    out.push({ cat: 'fonte', detalhe: 'font-size', excecao: ex });
  }
  if (prop === 'font') {
    const semLinha = semVar(valor).replace(/\/\s*-?\d*\.?\d+(px|rem|em)?/g, '');
    if (/-?\d*\.?\d+(px|rem|em)\b/.test(semLinha)) out.push({ cat: 'fonte', detalhe: 'font:', excecao: seletorEhIcone(no.cabeca) ? 'icone' : null });
  }
  if (/^border(-[a-z]+-[a-z]+)?-radius$/.test(prop) && (/-?\d*\.?\d+(px|rem|em|%)/.test(semVar(valor)) || /^0(\s+0)*$/.test(valor))) {
    let ex = null;
    if (/\//.test(valor) && /%/.test(valor)) ex = 'organica';
    out.push({ cat: 'raio', detalhe: /^0(\s|$)/.test(valor) && !/[1-9]/.test(valor) ? 'zero' : (/%/.test(valor) ? 'pct' : 'comprimento'), excecao: ex });
  }
  if (prop === 'box-shadow' && comprimentos(valor).length) {
    const ehToken = /^var\(--(sombra|filete|anel)[a-z0-9-]*\)$/.test(valor);
    if (!ehToken) out.push({ cat: 'sombra', detalhe: valor.length > 70 ? valor.slice(0, 67) + '...' : valor, excecao: sombraFio(valor) ? 'fio' : null });
  }
  if (prop === 'z-index' && /\d/.test(semVar(valor))) out.push({ cat: 'camada', detalhe: valor, excecao: null });
  if (/^(transition|animation)[a-z-]*$/.test(prop) && /(?<![\w.-])\d*\.?\d+m?s\b/.test(semVar(valor))) out.push({ cat: 'duracao', detalhe: prop, excecao: null });
  if (prop === '--dur-atmosfera') out.forEach(o => { if (o.cat === 'duracao') o.excecao = 'dur-atmosfera'; });
  return out;
}

/* ---------- percurso ---------- */
const achados = []; // { cat, linha, prop, valor, detalhe, excecao, bloco: 'tokens'|'fora', seletor }
function andar(no, dentroTokens, caminho) {
  const tokens = dentroTokens || ehBlocoDeTokens(no);
  const cam = caminho.concat(no.tipo === 'raiz' ? [] : [no.cabeca]);
  for (const d of no.decls) {
    if (no.tipo === 'at' && /^@(font-face|property)\b/.test(no.cabeca) && !tokens) continue;
    for (const o of avaliar(d, no)) {
      achados.push({ cat: o.cat, linha: d.linha, prop: d.prop, valor: d.valor.length > 90 ? d.valor.slice(0, 87) + '...' : d.valor, detalhe: o.detalhe, excecao: o.excecao, bloco: tokens ? 'tokens' : 'fora', seletor: no.cabeca.slice(0, 70), contexto: cam.length > 1 ? cam[0].slice(0, 40) : null });
    }
  }
  no.filhos.forEach(f => andar(f, tokens, cam));
}
andar(arvore, false, []);

/* ---------- agregação ---------- */
const nomeArq = path.relative(process.cwd(), arq) || arq;
const totais = {}, lista = {}, detalhes = {};
for (const c of CATS) {
  const todos = achados.filter(a => a.cat === c);
  const fora = todos.filter(a => a.bloco === 'fora' && !a.excecao);
  const exc = todos.filter(a => a.bloco === 'fora' && a.excecao);
  const tok = todos.filter(a => a.bloco === 'tokens');
  const porExc = {}; exc.forEach(a => { porExc[a.excecao] = (porExc[a.excecao] || 0) + 1; });
  const det = {}; fora.forEach(a => { det[a.detalhe.length > 20 ? a.prop : a.detalhe] = (det[a.detalhe.length > 20 ? a.prop : a.detalhe] || 0) + 1; });
  totais[c] = { fora: fora.length, excecoes: exc.length, excecoesPorMotivo: porExc, dentroDeTokens: tok.length, arquivoInteiro: todos.length };
  detalhes[c] = det;
  lista[c] = fora.map(a => ({ local: `css/style.css:${a.linha}`, prop: a.prop, valor: a.valor, seletor: a.seletor }));
  lista[c + '__excecoes'] = exc.map(a => ({ local: `css/style.css:${a.linha}`, motivo: a.excecao, prop: a.prop, valor: a.valor, seletor: a.seletor }));
}
const saida = { arquivo: nomeArq, linhasLidas: bruto.split('\n').length, totais, detalheFora: detalhes, lista };
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(saida, null, 1) + '\n');

const T = [];
T.push(`Literais fora dos blocos de tokens: ${nomeArq} (${saida.linhasLidas} linhas)`);
T.push('categoria | fora | exceções (motivo) | em tokens | arquivo inteiro');
for (const c of CATS) { const t = totais[c]; T.push(`${c} | ${t.fora} | ${t.excecoes} ${JSON.stringify(t.excecoesPorMotivo)} | ${t.dentroDeTokens} | ${t.arquivoInteiro}`); }
T.push('');
for (const c of CATS) {
  T.push(`## ${c}: ${totais[c].fora} fora`);
  lista[c].forEach(x => T.push(`${x.local}  ${x.prop}: ${x.valor}   [${x.seletor}]`));
  if (lista[c + '__excecoes'].length) { T.push(`-- exceções de ${c}`); lista[c + '__excecoes'].forEach(x => T.push(`${x.local}  (${x.motivo}) ${x.prop}: ${x.valor}`)); }
  T.push('');
}
const texto = T.join('\n') + '\n';
if (opt('--texto')) fs.writeFileSync(opt('--texto'), texto);
if (!args.includes('--quieto')) console.log(T.slice(0, 10).join('\n'));
