// Captura e verificação do Dossiê OP (redesign). Só lê o site; escreve apenas em --saida.
// Uso (ver LEIA-ME.md):
//   node /home/user/fichas-op/docs/redesign/tools/capturar.mjs --saida <pasta> --viewports essencial --telas todas
//   node .../capturar.mjs --preset fase0 --saida <pasta>        (matriz completa da Fase 0)
// Requer: servidor local em --base e o playwright global (require('playwright')).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..');

/* ------------------------------ CLI ------------------------------ */
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const k = a.slice(2);
    const prox = process.argv[i + 1];
    if (prox === undefined || prox.startsWith('--')) args[k] = true; else { args[k] = prox; i++; }
  }
}
const BASE = (args.base || 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const SAIDA = path.resolve(args.saida || path.join(RAIZ, 'evidencias', 'teste'));
const PRESET = args.preset || null; // 'fase0'
const PARALELO = Number(args.paralelo || 4);
const FIXTURES = path.resolve(args.fixtures || path.join(RAIZ, 'fixtures'));
const SEM_AXE = Boolean(args['sem-axe']);
const SEM_TESTES = Boolean(args['sem-testes']);

const VIEWPORTS_TODOS = ['320x568', '360x740', '390x844', '430x932', '844x390', '768x1024', '1024x768', '1280x800', '1440x900', '1920x1080', '2560x1440'];
const VIEWPORTS_ESSENCIAL = ['360x740', '390x844', '768x1024', '1280x800', '1440x900'];
function listaViewports(v) {
  if (!v || v === 'essencial') return VIEWPORTS_ESSENCIAL;
  if (v === 'completa') return VIEWPORTS_TODOS;
  return String(v).split(',').map(s => s.trim()).filter(Boolean);
}
function infoViewport(nome) {
  const [w, h] = nome.split('x').map(Number);
  const celular = w <= 430 || (w <= 900 && h <= 500);
  const tablet = !celular && w <= 820;
  return { nome, w, h, isMobile: celular, hasTouch: celular || tablet, desktop: w >= 1024 };
}

/* ------------------------------ fixtures / semente ------------------------------ */
function lerFixtures() {
  const mapa = {};
  for (const f of ['nova', 'combatente', 'especialista', 'ocultista']) {
    const arq = path.join(FIXTURES, 'ficha-' + f + '.json');
    mapa[f] = JSON.parse(fs.readFileSync(arq, 'utf8'));
  }
  return mapa;
}
/** Itens do localStorage para o conjunto 'vazio' ou 'cheio' (importável também por outros scripts). */
export function semente(fixtures, conjunto, tema, atualFx) {
  const itens = { op_prefs: JSON.stringify({ tema: tema || 'escuro', som: 'nao' }) };
  if (conjunto === 'cheio') {
    const ordem = ['combatente', 'ocultista', 'especialista', 'nova'];
    const linhas = ordem.map(k => fixtures[k].indice);
    ordem.forEach(k => { itens['op_f_' + fixtures[k].ficha.id] = JSON.stringify(fixtures[k].ficha); });
    itens.op_idx_v2 = JSON.stringify({ versao: 2, atualId: fixtures[atualFx || 'combatente'].ficha.id, fichas: linhas });
  }
  return itens;
}

/* ------------------------------ catálogo de telas ------------------------------ */
const PAG_PAGER = ['resumo', 'pericias', 'combate', 'habilidades', 'rituais', 'inventario', 'biografia', 'agente', 'rolagens'];
const PAG_ABAS = ['combate', 'habilidades', 'rituais', 'inventario', 'biografia', 'agente', 'rolagens'];

function telasPrincipais(vp) {
  const t = [
    { id: 'central-vazia', tipo: 'principal', conjunto: 'vazio', rota: '#/central' },
    { id: 'central-fichas', tipo: 'principal', conjunto: 'cheio', rota: '#/central' },
    { id: 'arquivo', tipo: 'principal', conjunto: 'cheio', rota: '#/arquivo' }
  ];
  const fichaTela = (fx, pagina) => ({ id: `ficha-${fx}-${pagina}`, tipo: 'principal', conjunto: 'cheio', fx, pagina });
  const validas = vp.desktop ? PAG_ABAS : PAG_PAGER;
  PAG_PAGER.concat(PAG_ABAS).filter((p, i, a) => a.indexOf(p) === i).forEach(p => {
    if (validas.includes(p)) t.push(fichaTela('combatente', p));
  });
  ['resumo', 'rituais'].filter(p => validas.includes(p)).forEach(p => t.push(fichaTela('ocultista', p)));
  ['resumo', 'inventario'].filter(p => validas.includes(p)).forEach(p => t.push(fichaTela('especialista', p)));
  ['combate', 'resumo', 'agente'].filter(p => validas.includes(p)).forEach(p => t.push(fichaTela('nova', p)));
  return t;
}

// Gatilhos dos diálogos: pagina = página da ficha onde o gatilho mora; sel = candidatos (primeiro visível).
function telasModais(vp) {
  const f = (id, pagina, sel, extra) => Object.assign({ id: 'modal-' + id, tipo: 'modal', conjunto: 'cheio', fx: 'combatente', pagina, sel }, extra || {});
  const pg = (mobile, desk) => (vp.desktop ? desk : mobile);
  const lista = [
    f('editar-atributos', pg('resumo', 'combate'), ['#botao-editar-atributos']),
    f('editar-pericias', pg('pericias', 'combate'), ['#botao-editar-pericias']),
    f('vital-pv', pg('resumo', 'combate'), ['[data-abrir-vital="pv"]']),
    f('vital-san', pg('resumo', 'combate'), ['[data-abrir-vital="san"]']),
    f('defesa', pg('resumo', 'combate'), ['[data-abrir-defesa="defesa"]']),
    f('esquiva', pg('resumo', 'combate'), ['[data-abrir-defesa="esquiva"]']),
    f('bloqueio', pg('resumo', 'combate'), ['[data-abrir-defesa="bloqueio"]']),
    f('rd', pg('resumo', 'combate'), ['[data-abrir-rd]']),
    f('regras-opcionais', 'agente', ['#botao-regras-opcionais']),
    f('menu-acoes-ficha', 'agente', [], { menu: true, tipo: 'estado' }),
    f('ir-para', 'resumo', [], { tecla: 'Control+K' }),
    f('ir-para-busca-pdf', 'resumo', [], { tecla: 'Control+K', digitar: 'pdf' }),
    { id: 'ficha-combatente-combate-cena', tipo: 'estado', conjunto: 'cheio', fx: 'combatente', pagina: 'combate', rolarPara: '#secao-cena' },
    f('descansar', 'combate', ['#botao-descansar']),
    f('patente', 'inventario', ['#inv-patente-abrir']),
    f('carga', 'inventario', ['#inv-carga-abrir']),
    f('tema-ficha', 'agente', ['[data-acao-ficha="tema"]', '#dossie-tema'], { menu: true }),
    f('compartilhar', 'agente', ['#botao-compartilhar'], { menu: true }),
    f('fontes-ficha', 'agente', ['#botao-fontes'], { menu: true }),
    f('seletor', 'agente', ['.seletor__caixa'], { seletorEscolher: true }),
    f('sobre', null, ['#botao-sobre'], { conjunto: 'vazio', rota: '#/central' }),
    f('aparencia', null, ['#botao-aparencia'], { conjunto: 'vazio', rota: '#/central' }),
    f('conta', null, ['#botao-conta'], { conjunto: 'vazio', rota: '#/central' }),
    f('ajuda-teclado', null, [], { conjunto: 'vazio', rota: '#/central', tecla: '?' }),
    f('fontes', null, ['[data-acao-app="fontes"]'], { rota: '#/central' }),
    f('confirmar', null, ['[data-ficha-acao="excluir"]'], { rota: '#/arquivo' })
  ];
  if (!vp.desktop) lista.push(f('indice', 'resumo', ['#botao-ir-para-topo', '#botao-ir-para-ficha']));
  lista.push({ id: 'toast-ok', tipo: 'estado', conjunto: 'cheio', fx: 'combatente', pagina: pg('resumo', 'combate'), toast: ['ok', 'Ficha salva neste navegador.'] });
  lista.push({ id: 'toast-erro', tipo: 'estado', conjunto: 'cheio', fx: 'combatente', pagina: pg('resumo', 'combate'), toast: ['erro', 'Não foi possível concluir a ação.'] });
  lista.push({ id: 'rolagem-dado', tipo: 'estado', conjunto: 'cheio', fx: 'combatente', pagina: pg('resumo', 'combate'), rolar: true });
  return lista;
}

function montarJobs(fixtures) {
  const jobs = [];
  const add = (vpNome, tema, telas) => {
    const vp = infoViewport(vpNome);
    telas.forEach(t => jobs.push({ vp, tema, tela: t }));
  };
  if (PRESET === 'fase0') {
    VIEWPORTS_TODOS.forEach(v => add(v, 'escuro', telasPrincipais(infoViewport(v))));
    ['390x844', '1440x900'].forEach(v => add(v, 'claro', telasPrincipais(infoViewport(v))));
    ['390x844', '768x1024', '1440x900'].forEach(v => add(v, 'escuro', telasModais(infoViewport(v))));
  } else {
    const vps = listaViewports(args.viewports);
    const temas = String(args.temas || 'escuro').split(',');
    const filtro = args.telas && args.telas !== 'todas' && args.telas !== 'principais' && args.telas !== 'modais' ? String(args.telas).split(',') : null;
    vps.forEach(v => {
      const vp = infoViewport(v);
      let telas = [];
      if (!args.telas || args.telas === 'todas' || filtro) telas = telasPrincipais(vp).concat(telasModais(vp));
      else if (args.telas === 'principais') telas = telasPrincipais(vp);
      else if (args.telas === 'modais') telas = telasModais(vp);
      if (filtro) telas = telas.filter(t => filtro.some(p => t.id === p || t.id.startsWith(p)));
      temas.forEach(tm => add(v, tm, telas));
    });
  }
  return jobs;
}

/* ------------------------------ medições no navegador ------------------------------ */
const MEDIR = (opcoes) => {
  const larguraPedida = typeof opcoes === 'number' ? opcoes : (opcoes && opcoes.larg);
  const ehDesktop = Boolean(opcoes && opcoes.desktop);
  const seletorDe = (el) => {
    if (!el || el.nodeType !== 1) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) return s + '#' + el.id;
    const cls = (typeof el.className === 'string' ? el.className : '').split(/\s+/).filter(Boolean).slice(0, 2);
    if (cls.length) s += '.' + cls.join('.');
    const dados = Array.from(el.attributes).find(a => a.name.startsWith('data-') && a.name !== 'data-pagina');
    if (dados) s += '[' + dados.name + (dados.value ? '="' + dados.value.slice(0, 20) + '"' : '') + ']';
    return s;
  };
  const visivel = (el) => {
    if (!el.checkVisibility || !el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const dialogoAberto = document.querySelector('dialog[open]') || document.querySelector('.seletor-painel');
  const escopo = dialogoAberto || document.body;
  const IW = window.innerWidth, IH = window.innerHeight;
  const out = {};
  out.janela = { innerWidth: IW, innerHeight: IH, dpr: window.devicePixelRatio, docScrollWidth: document.documentElement.scrollWidth, docScrollHeight: document.documentElement.scrollHeight };
  out.escopo = dialogoAberto ? seletorDe(dialogoAberto) : 'body';
  if (dialogoAberto) { const r = dialogoAberto.getBoundingClientRect(); out.dialogoRect = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), forasDaTela: r.right > IW + 1 || r.bottom > IH + 1 || r.left < -1 }; }
  out.vista = document.body.dataset.vista || null;

  // overflow horizontal: compara com a largura PEDIDA (no celular, um conteúdo largo faz a viewport de
  // layout crescer e innerWidth acompanha; comparar só com innerWidth esconde o estouro)
  const LARG = larguraPedida || IW;
  const estoura = document.documentElement.scrollWidth > LARG || IW > LARG;
  const culpados = [];
  if (estoura) {
    const clipa = (el) => {
      for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o !== 'visible') return true;
      }
      return false;
    };
    document.querySelectorAll('body *').forEach(el => {
      if (culpados.length >= 12) return;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || !visivel(el)) return;
      const r = el.getBoundingClientRect();
      if ((r.right > LARG + 1 || r.left < -1) && !clipa(el)) culpados.push({ el: seletorDe(el), esquerda: Math.round(r.left), direita: Math.round(r.right), largura: Math.round(r.width) });
    });
  }
  out.overflow = { estoura, scrollWidth: document.documentElement.scrollWidth, innerWidth: IW, larguraPedida: LARG, excesso: Math.max(document.documentElement.scrollWidth, IW) - LARG, culpados };

  // alvos de toque
  const alvosSel = 'button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=menuitem], summary, [tabindex]:not([tabindex="-1"])';
  let totalAlvos = 0; const m44 = [], m24 = [];
  escopo.querySelectorAll(alvosSel).forEach(el => {
    if (!visivel(el)) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 && r.height <= 2) return; // visualmente oculto
    if (getComputedStyle(el).clip === 'rect(0px, 0px, 0px, 0px)') return;
    if (el.closest('[aria-hidden="true"]')) return; // select nativo escondido atrás do seletor próprio (o botão é o alvo)
    totalAlvos++;
    // caixa de marcação/opção: o alvo é o rótulo; botão-leitura de Defesa, Esquiva, Bloqueio e RD: a célula que ele cobre (mesma regra de OP.ui.auditarAlvosToque)
    const alvoEl = (el.type === 'checkbox' || el.type === 'radio') && el.closest('label') ? el.closest('label')
      : el.classList.contains('derivado__abrir') ? (el.closest('.hud__derivado, .resumo-derivados > div') || el)
      : el.classList.contains('cartao-agente__link') ? (el.closest('.cartao-agente') || el) : el;
    const ra = alvoEl.getBoundingClientRect();
    const w = Math.round(ra.width * 10) / 10, h = Math.round(ra.height * 10) / 10;
    const rot = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    const reg = { el: seletorDe(el), w, h, rot };
    if (Math.min(w, h) < 44) m44.push(reg);
    if (Math.min(w, h) < 24) m24.push(reg);
  });
  out.alvos = { total: totalAlvos, menor44: m44.length, menor24: m24.length, exemplos44: m44.slice(0, 8), exemplos24: m24.slice(0, 8) };

  // textos < 12px
  const pequenos = []; const hist = {}; const vistos = new Set();
  const walker = document.createTreeWalker(escopo, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const txt = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (!txt) continue;
    const el = n.parentElement;
    if (!el || vistos.has(el) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    if (!visivel(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    vistos.add(el);
    if (fs < 12) { pequenos.push({ el: seletorDe(el), px: Math.round(fs * 100) / 100, texto: txt.slice(0, 30) }); hist[fs] = (hist[fs] || 0) + 1; }
  }
  out.textosPequenos = { elementos: pequenos.length, distribuicao: hist, exemplos: pequenos.slice(0, 8) };

  // títulos
  out.titulos = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(h => ({
    nivel: Number(h.tagName[1]), texto: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 50),
    fontePx: Math.round(parseFloat(getComputedStyle(h).fontSize) * 10) / 10, visivel: visivel(h), emDialogo: Boolean(h.closest('dialog'))
  })).filter(h => h.visivel || !h.emDialogo);

  // fixos / sticky
  const fixos = [];
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
    if (!visivel(el)) return;
    const r = el.getBoundingClientRect();
    if (r.height < 4 || r.width < 4) return;
    if (r.bottom <= 0 || r.top >= IH) return;
    fixos.push({ el: seletorDe(el), pos: cs.position, top: Math.round(r.top), bottom: Math.round(r.bottom), altura: Math.round(r.height), largura: Math.round(r.width), pctAltura: Math.round(r.height / IH * 1000) / 10 });
  });
  const topo = fixos.filter(f => f.top <= 1 && f.largura >= IW * 0.5 && f.altura < IH * 0.6);
  const rodape = fixos.filter(f => f.bottom >= IH - 1 && f.largura >= IW * 0.5 && f.altura < IH * 0.6);
  const soma = (l) => {
    // une faixas verticais para não contar duas vezes
    const ordenado = l.map(f => [f.top, f.bottom]).sort((a, b) => a[0] - b[0]); let tot = 0, fim = -Infinity;
    ordenado.forEach(([a, b]) => { const ini = Math.max(a, fim); if (b > ini) tot += b - ini; fim = Math.max(fim, b); });
    return tot;
  };
  out.fixos = { elementos: fixos.slice(0, 12), topoPx: soma(topo), topoPct: Math.round(soma(topo) / IH * 1000) / 10, rodapePx: soma(rodape), rodapePct: Math.round(soma(rodape) / IH * 1000) / 10 };

  // campos de formulário < 16px (iOS dá zoom ao focar; B.3)
  const cp = [];
  let totalCampos = 0;
  escopo.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), select, textarea').forEach(el => {
    if (!visivel(el)) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) return;
    totalCampos++;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 16) cp.push({ el: seletorDe(el), px: Math.round(fs * 100) / 100 });
  });
  out.camposPequenos = { total: totalCampos, elementos: cp.length, exemplos: cp.slice(0, 8) };

  // retângulos das seções (comparação com a baseline); coordenadas de documento (x, y + rolagem)
  const secoes = {};
  const contagem = {};
  const addSecao = (el, tipo) => {
    if (!visivel(el)) return;
    const r = el.getBoundingClientRect();
    const h = el.querySelector('h1,h2,h3,h4,summary,legend');
    let chave = el.id ? '#' + el.id : tipo + '[' + (h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 28) : (el.dataset && (el.dataset.secao || el.dataset.zona || el.dataset.pagina)) || 'sem-titulo') + ']';
    if (!el.id) { contagem[chave] = (contagem[chave] || 0) + 1; if (contagem[chave] > 1) chave += '#' + contagem[chave]; }
    if (secoes[chave]) chave += '~' + Object.keys(secoes).length;
    secoes[chave] = { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  };
  document.querySelectorAll('.secao').forEach(el => addSecao(el, '.secao'));
  document.querySelectorAll('.zona').forEach(el => addSecao(el, '.zona'));
  document.querySelectorAll('.pagina-painel').forEach(el => addSecao(el, '.pagina-painel'));
  if (dialogoAberto) addSecao(dialogoAberto, 'dialogo');
  out.secoes = secoes;

  // --- sobreposição de texto: pares de elementos de texto visível cujos retângulos se cruzam > 2 px nas duas direções
  {
    const itens = new Map(); // el -> rects
    const cortar = (el, r) => {
      let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
      for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const q = p.getBoundingClientRect();
        if (cs.overflowX !== 'visible') { x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); }
        if (cs.overflowY !== 'visible') { y0 = Math.max(y0, q.top); y1 = Math.min(y1, q.bottom); }
        if (x1 - x0 <= 0 || y1 - y0 <= 0) return null;
      }
      return { l: x0, t: y0, r: x1, b: y1 };
    };
    const w2 = document.createTreeWalker(escopo, NodeFilter.SHOW_TEXT);
    let nn;
    while ((nn = w2.nextNode())) {
      if (!nn.nodeValue.replace(/\s+/g, '').length) continue;
      const el = nn.parentElement;
      if (!el || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(el.tagName) || !visivel(el)) continue;
      if (dialogoAberto === null && el.closest('dialog:not([open])')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
      const rg = document.createRange(); rg.selectNodeContents(nn);
      const lista = itens.get(el) || [];
      Array.from(rg.getClientRects()).forEach(r => { if (r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0) { const c = cortar(el, r); if (c && c.r - c.l > 1 && c.b - c.t > 1) lista.push(c); } });
      if (lista.length) itens.set(el, lista);
    }
    const els = Array.from(itens.keys());
    const caixa = els.map(e => { const l = itens.get(e); return { l: Math.min(...l.map(x => x.l)), t: Math.min(...l.map(x => x.t)), r: Math.max(...l.map(x => x.r)), b: Math.max(...l.map(x => x.b)) }; });
    let total = 0; const ex = [];
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = caixa[i], b = caixa[j];
      if (Math.min(a.r, b.r) - Math.max(a.l, b.l) <= 2 || Math.min(a.b, b.b) - Math.max(a.t, b.t) <= 2) continue;
      if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
      let cruza = false;
      for (const ra of itens.get(els[i])) { for (const rb of itens.get(els[j])) { if (Math.min(ra.r, rb.r) - Math.max(ra.l, rb.l) > 2 && Math.min(ra.b, rb.b) - Math.max(ra.t, rb.t) > 2) { cruza = true; break; } } if (cruza) break; }
      if (!cruza) continue;
      total++;
      if (ex.length < 10) ex.push({ a: seletorDe(els[i]), textoA: els[i].textContent.replace(/\s+/g, ' ').trim().slice(0, 30), b: seletorDe(els[j]), textoB: els[j].textContent.replace(/\s+/g, ' ').trim().slice(0, 30), cruzaX: Math.round(Math.min(a.r, b.r) - Math.max(a.l, b.l)), cruzaY: Math.round(Math.min(a.b, b.b) - Math.max(a.t, b.t)) });
    }
    out.sobreposicao = { total, elementosDeTexto: els.length, exemplos: ex };
  }

  // --- colunas da ficha (desktop): zonas visíveis lado a lado, e conteúdo livre (método único de C.4) na coluna mais apertada
  if (ehDesktop && document.body.dataset.vista === 'ficha') {
    const zonas = Array.from(document.querySelectorAll('.ficha-layout .zona')).filter(visivel).map(el => {
      const r = el.getBoundingClientRect();
      return { el, seletor: seletorDe(el), x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height), l: r.left, r: r.right, t: r.top, b: r.bottom };
    });
    // faixa = zona que cobre horizontalmente duas ou mais outras (não é coluna)
    const cobre = (z) => zonas.filter(o => o !== z && o.l >= z.l - 2 && o.r <= z.r + 2).length >= 2;
    let colunas = zonas.filter(z => !cobre(z));
    let colunaUnica = false;
    if (!colunas.length) { colunaUnica = true; colunas = [{ el: document.body, seletor: 'página inteira (pager, sem zonas visíveis)', x: 0, w: IW, l: 0, r: IW, t: 0, b: IH }]; }
    const xs = new Set(colunas.map(z => z.x));
    out.colunas = { lado_a_lado: colunaUnica ? 0 : xs.size, modo: colunaUnica ? 'pager' : 'zonas', zonas: zonas.map(z => ({ el: z.seletor, x: z.x, y: z.y, w: z.w, h: z.h, faixa: cobre(z) })), seletorUsado: '.ficha-layout .zona' };
    // presos: união vertical de fixos/sticky visíveis que cruzam a coluna na horizontal; no desktop sem rolagem de página,
    // tudo o que fica acima da coluna e a faixa no pé também contam (o quadro é layout de aplicativo, C.4 regra 3)
    const uniao = (ints) => { const o = ints.slice().sort((a, b) => a[0] - b[0]); let tot = 0, fim = -Infinity; o.forEach(([a, b]) => { const ini = Math.max(a, fim); if (b > ini) tot += b - ini; fim = Math.max(fim, b); }); return tot; };
    const presos = [];
    document.querySelectorAll('body *').forEach(el => {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
      if (!visivel(el)) return;
      const r = el.getBoundingClientRect();
      if (r.height < 4 || r.width < 4 || r.bottom <= 0 || r.top >= IH) return;
      if (r.height >= IH * 0.9 || cs.pointerEvents === 'none') return; // fundo decorativo (#atmosfera), não ocupa a coluna
      presos.push({ el, r });
    });
    const paginaRola = document.documentElement.scrollHeight > IH + 1;
    const porColuna = colunas.map(z => {
      const ints = [];
      presos.forEach(({ r }) => { if (Math.min(r.right, z.r) - Math.max(r.left, z.l) > 2) ints.push([Math.max(0, r.top), Math.min(IH, r.bottom)]); });
      if (!paginaRola && !colunaUnica) { ints.push([0, Math.max(0, Math.min(IH, z.t))]); }
      const px = Math.round(uniao(ints));
      return { el: z.seletor, x: z.x, w: z.w, presoPx: px, livrePx: IH - px, livrePct: Math.round((IH - px) / IH * 1000) / 10 };
    });
    const pior = porColuna.reduce((m, c) => (!m || c.livrePct < m.livrePct ? c : m), null);
    out.conteudoLivre = { metodo: 'C.4: altura visível menos a união vertical de fixos/sticky que cruzam a coluna' + (paginaRola ? ' (página rola: o que não é preso não conta)' : ' + tudo acima da coluna (página não rola)'), paginaRola, alturaVisivel: IH, porColuna, maisApertada: pior, livrePct: pior ? pior.livrePct : null };
  }
  return out;
};

const FOCO = async (page, n) => {
  await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.scrollTo(0, 0); });
  const lista = [];
  for (let i = 0; i < n; i++) {
    await page.keyboard.press('Tab');
    const d = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { vazio: true };
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const rot = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 30);
      let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (typeof el.className === 'string' && el.className) s += '.' + el.className.split(/\s+/).filter(Boolean).slice(0, 2).join('.');
      const vis = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
      return { el: s, rotulo: rot, visivelNaTela: vis, contorno: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 ? cs.outlineWidth + ' ' + cs.outlineStyle : 'nenhum', sombra: cs.boxShadow !== 'none' ? 'sim' : 'não' };
    });
    lista.push(Object.assign({ n: i + 1 }, d));
  }
  return lista;
};

/* ------------------------------ execução de um job ------------------------------ */
let AXE_SRC = null;
function axeSrc() {
  if (AXE_SRC) return AXE_SRC;
  AXE_SRC = fs.readFileSync(path.join(aqui, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
  return AXE_SRC;
}

async function clicarPrimeiroVisivel(page, seletores) {
  for (const sel of seletores) {
    const loc = page.locator(sel);
    const n = await loc.count();
    for (let i = 0; i < n; i++) {
      const el = loc.nth(i);
      if (await el.isVisible().catch(() => false)) {
        try { await el.click({ timeout: 3000 }); } catch (e) { await el.evaluate(x => x.click()); }
        return sel;
      }
    }
  }
  return null;
}

async function executar(browser, job, fixtures) {
  const { vp, tema, tela } = job;
  const nomeArq = `${tela.id}__${vp.nome}__${tema}.png`;
  const reg = { tela: tela.id, tipo: tela.tipo, viewport: vp.nome, tema, arquivo: nomeArq, aberto: true, nota: null };
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch,
    reducedMotion: 'reduce', colorScheme: tema === 'claro' ? 'light' : 'dark', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block'
  });
  const itens = semente(fixtures, tela.conjunto, tema, tela.fx && fixtures[tela.fx] ? tela.fx : 'combatente');
  await ctx.addInitScript((it) => {
    try { localStorage.clear(); Object.keys(it).forEach(k => localStorage.setItem(k, it[k])); } catch (e) {}
    window.__m = { lcp: null, cls: 0, lcpEl: null };
    try {
      new PerformanceObserver(l => { const e = l.getEntries().pop(); window.__m.lcp = Math.round(e.startTime); window.__m.lcpEl = e.element ? (e.element.tagName.toLowerCase() + (e.element.id ? '#' + e.element.id : '')) : null; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__m.cls += e.value; }); }).observe({ type: 'layout-shift', buffered: true });
    } catch (e) {}
  }, itens);
  const page = await ctx.newPage();
  const consoleErros = [], falhas = [];
  page.on('console', m => { if (m.type() === 'error') consoleErros.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => consoleErros.push('pageerror: ' + String(e.message).slice(0, 160) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).map(x => x.trim().replace(BASE, '/')).join(' < ')));
  page.on('requestfailed', r => falhas.push({ url: r.url().replace(BASE, '/'), motivo: (r.failure() || {}).errorText }));
  page.on('response', r => { if (r.status() >= 400) falhas.push({ url: r.url().replace(BASE, '/'), status: r.status() }); });
  try { await page.clock.setFixedTime(new Date('2026-11-30T12:00:00-03:00')); } catch (e) {}

  try {
    let rota = tela.rota;
    if (!rota && tela.fx) rota = '#/ficha/' + fixtures[tela.fx].ficha.id;
    await page.goto(BASE + rota, { waitUntil: 'load' });
    await page.waitForFunction(() => window.OP && OP.fichas && document.body.dataset.vista, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    if (tela.pagina) {
      await page.evaluate((p) => { if (OP.uiPaginas) OP.uiPaginas.ir(p, { anunciar: false }); }, tela.pagina);
      await page.waitForTimeout(250);
    }
    if (tela.menu) {
      try { await clicarPrimeiroVisivel(page, ['#botao-acoes-ficha']); await page.waitForTimeout(250); } catch (e) {}
    }
    if (tela.rolarPara) {
      await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); }, tela.rolarPara);
      await page.waitForTimeout(200);
    }
    if (tela.tecla) {
      await page.keyboard.press(tela.tecla);
      if (tela.digitar) { await page.waitForTimeout(250); await page.keyboard.type(tela.digitar); await page.waitForTimeout(250); }
    } else if (tela.sel && tela.sel.length) {
      const usado = await clicarPrimeiroVisivel(page, tela.sel);
      if (!usado) { reg.aberto = false; reg.nota = 'gatilho não visível/inexistente: ' + tela.sel.join(' | '); }
      else if (tela.seletorEscolher) { /* painel do seletor aberto */ }
    }
    if (tela.toast) await page.evaluate(([t, x]) => OP.uiApp.aviso(t, x), tela.toast);
    if (tela.rolar) {
      const s = await clicarPrimeiroVisivel(page, ['[data-rolar-atributo]', '[data-rolar-pericia]']);
      if (!s) { reg.aberto = false; reg.nota = 'botão de rolar não visível'; }
    }
    await page.waitForTimeout(tela.tipo === 'principal' ? 450 : 900);
    await page.evaluate(() => document.fonts.ready);
    if (tela.tipo === 'modal' && reg.aberto) {
      const abriu = await page.evaluate(() => Boolean(document.querySelector('dialog[open], .seletor-painel')));
      if (!abriu) { reg.aberto = false; reg.nota = (reg.nota ? reg.nota + '; ' : '') + 'nenhum diálogo abriu após o clique'; }
      else reg.dialogo = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return d ? d.id : 'seletor-painel'; });
    }
    if (tela.tipo === 'estado' && tela.toast) {
      const t = await page.evaluate(() => Boolean(document.querySelector('.aviso-app')));
      if (!t) { reg.aberto = false; reg.nota = 'toast não apareceu'; }
    }

    // medições
    Object.assign(reg, await page.evaluate(MEDIR, { larg: vp.w, desktop: vp.desktop }));
    if (!SEM_AXE) {
      try {
        await page.evaluate(axeSrc());
        const r = await page.evaluate(async () => {
          const res = await axe.run(document, { resultTypes: ['violations'], rules: { 'label-content-name-mismatch': { enabled: true } } });
          return res.violations.map(v => ({ id: v.id, impacto: v.impact, ajuda: v.help.slice(0, 80), contagem: v.nodes.length, exemplo: (v.nodes[0].target || []).join(' ').slice(0, 100), todos: v.nodes.slice(0, 6).map(n => (n.target || []).join(' ').slice(0, 80)) }));
        });
        reg.axe = { graves: r.filter(v => v.impacto === 'serious' || v.impacto === 'critical'), outras: r.filter(v => v.impacto !== 'serious' && v.impacto !== 'critical').map(v => v.id + ':' + v.contagem) };
      } catch (e) { reg.axe = { erro: String(e.message).slice(0, 120), graves: [], outras: [] }; }
    }
    const m = await page.evaluate(() => window.__m || {});
    reg.lcpMs = m.lcp; reg.lcpElemento = m.lcpEl; reg.cls = Math.round((m.cls || 0) * 1000) / 1000;

    // screenshot (antes de mexer no foco)
    fs.mkdirSync(SAIDA, { recursive: true });
    await page.screenshot({ path: path.join(SAIDA, nomeArq), fullPage: tela.tipo === 'principal' });

    if (vp.desktop && tela.tipo === 'principal') {
      reg.avisosDesktop = await page.evaluate(async () => {
        const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
        const faixa = () => document.querySelector('#faixa-avisos, .faixa-avisos, [data-faixa-avisos]');
        const contentor = () => document.getElementById('avisos-app');
        const antes = { faixa: R(faixa()), contentor: R(contentor()) };
        OP.uiApp.aviso('aviso', 'Verificação de faixa de avisos do desktop.');
        await new Promise(r => setTimeout(r, 600));
        const av = document.querySelector('.aviso-app:not([data-saindo="sim"])');
        const durante = { faixa: R(faixa()), contentor: R(contentor()), aviso: R(av) };
        const f = durante.faixa, a = durante.aviso;
        const dentro = f && a ? (a.x >= f.x - 1 && a.y >= f.y - 1 && a.x + a.w <= f.x + f.w + 1 && a.y + a.h <= f.y + f.h + 1) : null;
        const dif = antes.faixa && f ? { dy: f.y - antes.faixa.y, dh: f.h - antes.faixa.h } : null;
        const res = { faixaExiste: Boolean(faixa()), aceite1_avisoContidoNaFaixa: f ? dentro : 'sem faixa', aceite2_diferencaFaixaSemEComAviso: dif ? dif : 'sem faixa', antes, durante };
        if (av) av.querySelector('.aviso-app__fechar')?.click();
        return res;
      });
    }

    reg.foco = await FOCO(page, 25);
  } catch (e) {
    reg.erro = String(e.message).slice(0, 300);
  }
  reg.console = consoleErros.slice(0, 10); reg.consoleTotal = consoleErros.length;
  reg.requisicoesFalhas = falhas.slice(0, 10); reg.requisicoesFalhasTotal = falhas.length;
  await ctx.close();
  return reg;
}

/* ------------------------------ testes do projeto ------------------------------ */
async function rodarTestes(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const saidaConsole = [];
  page.on('console', m => saidaConsole.push(m.text()));
  try {
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForFunction(() => window.OP && typeof OP.runTests === 'function', null, { timeout: 15000 });
    const r = await page.evaluate(async () => { const x = await OP.runTests(); return x; });
    const falhas = r.falhas ? saidaConsole.filter(l => /^(FALHA|FAIL|ERRO)/.test(l)).slice(0, 15) : [];
    await ctx.close();
    return { total: r.total, aprovados: r.aprovados, falhas: r.falhas, linhasDeFalha: falhas };
  } catch (e) { await ctx.close(); return { erro: String(e.message).slice(0, 200) }; }
}

/* ------------------------------ relatório ------------------------------ */
function relatorio(dados) {
  const c = dados.capturas;
  const L = [];
  const veps = [...new Set(c.map(x => x.viewport))];
  L.push(`# Relatório de captura: ${path.basename(SAIDA)}`);
  L.push(`Gerado ${dados.meta.geradoEm} | base ${BASE} | Chromium ${dados.meta.chromium} | Playwright ${dados.meta.playwright} | capturas ${c.length} (${c.filter(x => x.erro).length} com erro de execução; ${c.filter(x => !x.aberto).length} sem abrir)`);
  L.push(`Preset ${PRESET || '(manual)'} | temas ${[...new Set(c.map(x => x.tema))].join(',')} | relógio fixo 2026-11-30 | reducedMotion reduce | DPR 1`);
  if (dados.testes) L.push(`OP.runTests(): ${dados.testes.erro ? 'erro ' + dados.testes.erro : `${dados.testes.total} testes, ${dados.testes.aprovados} aprovados, ${dados.testes.falhas} falhas`}`);
  L.push('');
  L.push('Por viewport (tema escuro; telas = capturas; "n/T" = telas afetadas/telas; máx = maior contagem numa tela):');
  L.push('| viewport | telas | overflow-x n/T (máx px) | alvos<44 n/T (máx) | alvos<24 n/T (máx) | texto<12px n/T (máx) | campos<16px n/T (máx) | axe grave/crítico regras (nós) | erros console | req. falhas | fixo topo% / rodapé% (máx) | LCP máx ms | CLS máx |');
  L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const v of veps) {
    const g = c.filter(x => x.viewport === v && x.tema === 'escuro' && x.tipo === 'principal' && !x.erro);
    if (!g.length) continue;
    const cnt = (f) => g.filter(x => f(x) > 0).length;
    const mx = (f) => Math.max(0, ...g.map(f));
    const axeRegras = new Set(); let axeNos = 0;
    g.forEach(x => (x.axe && x.axe.graves || []).forEach(a => { axeRegras.add(a.id); axeNos += a.contagem; }));
    const ml = g.filter(x => x.lcpMs != null).map(x => x.lcpMs);
    L.push(`| ${v} | ${g.length} | ${cnt(x => x.overflow.excesso)}/${g.length} (${mx(x => x.overflow.excesso)}) | ${cnt(x => x.alvos.menor44)}/${g.length} (${mx(x => x.alvos.menor44)}) | ${cnt(x => x.alvos.menor24)}/${g.length} (${mx(x => x.alvos.menor24)}) | ${cnt(x => x.textosPequenos.elementos)}/${g.length} (${mx(x => x.textosPequenos.elementos)}) | ${cnt(x => x.camposPequenos.elementos)}/${g.length} (${mx(x => x.camposPequenos.elementos)}) | ${axeRegras.size} (${axeNos}) | ${g.reduce((s, x) => s + x.consoleTotal, 0)} | ${g.reduce((s, x) => s + x.requisicoesFalhasTotal, 0)} | ${mx(x => x.fixos.topoPct)} / ${mx(x => x.fixos.rodapePct)} | ${ml.length ? Math.max(...ml) : '-'} | ${mx(x => x.cls)} |`);
  }
  L.push('');
  const todasAxe = {};
  c.forEach(x => (x.axe && x.axe.graves || []).forEach(a => { todasAxe[a.id] = todasAxe[a.id] || { impacto: a.impacto, telas: 0, nos: 0, ex: a.exemplo }; todasAxe[a.id].telas++; todasAxe[a.id].nos += a.contagem; }));
  L.push('Axe sério/crítico (todas as capturas): ' + (Object.keys(todasAxe).length ? Object.entries(todasAxe).map(([k, v]) => `${k} [${v.impacto}] em ${v.telas} capturas, ${v.nos} nós, ex. ${v.ex}`).join(' ; ') : 'nenhuma'));
  const altoOver = c.filter(x => x.overflow && x.overflow.estoura).map(x => `${x.tela}@${x.viewport}/${x.tema}(+${x.overflow.excesso})`);
  L.push(`Overflow horizontal (${altoOver.length}): ` + (altoOver.slice(0, 12).join(', ') || 'nenhum') + (altoOver.length > 12 ? ' ...' : ''));
  const semAbrir = c.filter(x => !x.aberto || x.erro).map(x => `${x.tela}@${x.viewport}: ${x.erro || x.nota}`);
  L.push(`Não abriram/erro (${semAbrir.length}): ` + (semAbrir.slice(0, 6).join(' ; ') || 'nenhum') + (semAbrir.length > 6 ? ' ...' : ''));
  const msgs = {}; c.forEach(x => (x.console || []).filter(m => !/status of 404/.test(m)).concat((x.requisicoesFalhas || []).map(r => `${r.status || r.motivo} ${r.url}${/^\/api\//.test(r.url) ? ' (sem Worker, esperado)' : ''}`)).forEach(m => { msgs[m] = (msgs[m] || 0) + 1; }));
  L.push('Mensagens de console/rede mais comuns: ' + (Object.entries(msgs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m, n]) => `"${m.slice(0, 80)}" x${n}`).join(' ; ') || 'nenhuma'));
  L.push('');
  const nomes = [...new Set(c.map(x => x.tela))];
  L.push(`Índice de telas (${nomes.length} nomes; arquivos <tela>__<viewport>__<tema>.png):`);
  L.push(nomes.join(', '));
  L.push('');
  L.push(`Anotações: ${dados.meta.notas.join(' | ')}`);
  L.push('Ordem de foco, títulos, alvos, textos e fixos por tela: ver checks.json.');
  return L.slice(0, 60).join('\n') + '\n';
}

/* ------------------------------ principal ------------------------------ */
async function main() {
  if (args['so-relatorio']) { const d = JSON.parse(fs.readFileSync(path.join(SAIDA, 'checks.json'), 'utf8')); fs.writeFileSync(path.join(SAIDA, 'relatorio.md'), relatorio(d)); console.log('relatorio regerado'); return; }
  const fixtures = lerFixtures();
  fs.mkdirSync(SAIDA, { recursive: true });
  const browser = await chromium.launch();
  const jobs = montarJobs(fixtures);
  console.log(`Capturas: ${jobs.length} | saída ${SAIDA} | paralelo ${PARALELO}`);
  const resultados = new Array(jobs.length);
  let prox = 0, feitos = 0;
  const t0 = Date.now();
  const trabalhador = async () => {
    for (;;) {
      const i = prox++;
      if (i >= jobs.length) return;
      resultados[i] = await executar(browser, jobs[i], fixtures);
      feitos++;
      if (feitos % 20 === 0 || feitos === jobs.length) console.log(`  ${feitos}/${jobs.length} (${Math.round((Date.now() - t0) / 1000)}s)`);
    }
  };
  await Promise.all(Array.from({ length: PARALELO }, trabalhador));
  const testes = SEM_TESTES ? null : await rodarTestes(browser);
  const versao = browser.version();
  await browser.close();
  const dados = {
    meta: {
      geradoEm: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', base: BASE, preset: PRESET, chromium: versao,
      playwright: require('playwright/package.json').version, axe: SEM_AXE ? null : require(path.join(aqui, 'node_modules', 'axe-core', 'package.json')).version,
      duracaoS: Math.round((Date.now() - t0) / 1000),
      notas: ['Chromium apenas (sem Firefox/WebKit)', 'Sem Worker local: botão Conta oculto, conteúdo protegido do livro e compartilhamento indisponíveis', 'LCP/CLS aproximados (PerformanceObserver, rede local, sem throttling)', 'Alvos<44/<24 contam elementos interativos visíveis, inclusive links dentro de texto']
    },
    testes, capturas: resultados
  };
  fs.writeFileSync(path.join(SAIDA, 'checks.json'), JSON.stringify(dados, null, 1));
  fs.writeFileSync(path.join(SAIDA, 'relatorio.md'), relatorio(dados));
  console.log('OK ->', path.join(SAIDA, 'checks.json'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error(e); process.exit(1); });
}
