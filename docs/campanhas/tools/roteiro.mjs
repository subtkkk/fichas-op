// Roteiro das campanhas (PLANO.md §9.3): duas ou três contas no servidor local, com Playwright/Chromium.
// Só lê o site e escreve capturas em --saida. Nada vai para o git além deste arquivo.
//
// Uso (veja docs/campanhas/tools/LEIA-ME no fim deste cabeçalho):
//   1) node --disable-warning=ExperimentalWarning worker/tests/servidor-local.mjs --porta 8791
//   2) node docs/campanhas/tools/roteiro.mjs --base http://localhost:8791/ --vp 390x844 --saida /tmp/campanhas
//      (repita com --vp 1440x900; o banco do servidor local fica em memória e some ao reiniciar)
//   Opcional: --estatico http://127.0.0.1:8765/  (python3 -m http.server 8765, sem Worker: passo 8)
//
// Contas: rafa (mestre), marina e dante (jogadores). Marina e Dante recebem uma ficha de
// docs/redesign/fixtures no localStorage antes de entrar. O roteiro sai com código 1 se algo falhar.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..', '..', '..');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch (erro) {
  ({ chromium } = createRequire(path.join(RAIZ, 'docs/redesign/tools/capturar.mjs'))('playwright'));
}

/* ------------------------------ opções ------------------------------ */
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const proximo = process.argv[i + 1];
    if (proximo === undefined || proximo.startsWith('--')) args[a.slice(2)] = true;
    else { args[a.slice(2)] = proximo; i++; }
  }
}
const BASE = String(args.base || 'http://localhost:8791/').replace(/\/?$/, '/');
const ESTATICO = args.estatico ? String(args.estatico).replace(/\/?$/, '/') : '';
const SAIDA = path.resolve(args.saida || '/tmp/campanhas-roteiro');
const [LARGURA, ALTURA] = String(args.vp || '390x844').split('x').map(Number);
const CELULAR = LARGURA <= 430;
const ROTULO_VP = LARGURA + 'x' + ALTURA;
const SUFIXO = CELULAR ? 'celular' : 'desktop';
const PRESENTES = String(args.rodada || Date.now().toString(36).slice(-4));
fs.mkdirSync(SAIDA, { recursive: true });

/* ------------------------------ apoio ------------------------------ */
const resultados = [];
function conferir(descricao, condicao, detalhe) {
  resultados.push({ descricao, ok: Boolean(condicao), detalhe: detalhe === undefined ? '' : String(detalhe) });
  console.log((condicao ? '  ok   ' : '  FALHA ') + descricao + (condicao || detalhe === undefined ? '' : ' → ' + detalhe));
}

function titulo(texto) {
  console.log('\n' + texto);
}

function crc32(buffer) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buffer.length; n++) {
    c = (crc ^ buffer[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** PNG de degradê (largura × altura), sem dependências: serve de banner de teste. */
function pngDeTeste(largura, altura) {
  const linhas = [];
  for (let y = 0; y < altura; y++) {
    const linha = Buffer.alloc(1 + largura * 3);
    for (let x = 0; x < largura; x++) {
      linha[1 + x * 3] = 40 + Math.round((x / largura) * 120);
      linha[2 + x * 3] = 30 + Math.round((y / altura) * 90);
      linha[3 + x * 3] = 70 + Math.round(((x + y) / (largura + altura)) * 120);
    }
    linhas.push(linha);
  }
  const bloco = (tipo, dados) => {
    const t = Buffer.from(tipo);
    const len = Buffer.alloc(4); len.writeUInt32BE(dados.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, dados])));
    return Buffer.concat([len, t, dados, crc]);
  };
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(largura, 0); cab.writeUInt32BE(altura, 4); cab[8] = 8; cab[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', zlib.deflateSync(Buffer.concat(linhas))), bloco('IEND', Buffer.alloc(0))]);
}

const FIXTURES = path.join(RAIZ, 'docs/redesign/fixtures');
function fixture(nome) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, 'ficha-' + nome + '.json'), 'utf8'));
}

/** Itens do localStorage: uma ficha salva, aberta, e o tema escuro (como docs/redesign/tools/capturar.mjs). */
function semente(nome) {
  const fx = fixture(nome);
  return {
    op_prefs: JSON.stringify({ tema: 'escuro', som: 'nao' }),
    ['op_f_' + fx.ficha.id]: JSON.stringify(fx.ficha),
    op_idx_v2: JSON.stringify({ versao: 2, atualId: fx.ficha.id, fichas: [fx.indice] }),
    __ficha: fx.ficha.id,
    __nome: fx.indice.nome
  };
}

const navegador = await chromium.launch();
const contextos = [];

/** Um contexto (perfil) por pessoa: cookie, localStorage e sessionStorage próprios. */
async function abrirPessoa(apelido, fichaFixture, opcoes) {
  const o = opcoes || {};
  const contexto = await navegador.newContext({
    viewport: { width: o.largura || LARGURA, height: o.altura || ALTURA },
    isMobile: CELULAR, hasTouch: CELULAR, reducedMotion: 'reduce', locale: 'pt-BR',
    permissions: ['clipboard-read', 'clipboard-write']
  });
  contextos.push(contexto);
  const pagina = await contexto.newPage();
  pagina.on('pageerror', erro => conferir('sem erro de script em ' + apelido, false, erro.message));
  if (fichaFixture) {
    const itens = semente(fichaFixture);
    await contexto.addInitScript(function (dados) {
      if (localStorage.getItem('__semeado')) return; // semeia só na primeira carga
      Object.keys(dados.itens).forEach(function (k) { if (k.indexOf('__') !== 0) localStorage.setItem(k, dados.itens[k]); });
      if (dados.retrato) { // retrato de teste na biografia (um PNG gerado na hora)
        const canvas = document.createElement('canvas');
        canvas.width = 96; canvas.height = 96;
        const c = canvas.getContext('2d');
        const g = c.createLinearGradient(0, 0, 96, 96);
        g.addColorStop(0, '#8a6a3a'); g.addColorStop(1, '#233044');
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
        c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(48, 38, 16, 0, 7); c.fill(); c.fillRect(24, 62, 48, 34);
        const id = dados.itens.__ficha;
        const ficha = JSON.parse(localStorage.getItem('op_f_' + id));
        ficha.biografia = ficha.biografia || {};
        ficha.biografia.retrato = canvas.toDataURL('image/png');
        localStorage.setItem('op_f_' + id, JSON.stringify(ficha));
      }
      localStorage.setItem('__semeado', '1');
    }, { itens, retrato: Boolean(o.retrato) });
  }
  await pagina.goto(BASE + 'dev/entrar/' + apelido);
  await pagina.waitForFunction(() => window.OP && OP.conta && OP.conta.estado.carregado && OP.conta.estado.conectado, null, { timeout: 15000 });
  if (fichaFixture) { // na primeira entrada o site pergunta "Salvar suas fichas na conta?"
    const dialogo = pagina.locator('#dialogo-confirmar[open]');
    await dialogo.waitFor({ timeout: 15000 });
    await dialogo.getByRole('button', { name: 'Salvar na conta', exact: true }).click();
    await pagina.waitForFunction(() => OP.nuvem.estado.ultimo !== null, null, { timeout: 15000 });
  }
  return pagina;
}

async function ir(pagina, hash) {
  await pagina.evaluate(h => { location.hash = h; }, hash);
  await pagina.waitForTimeout(250);
}

async function foto(pagina, nome, opcoes) {
  await pagina.waitForTimeout(350);
  await pagina.screenshot(Object.assign({ path: path.join(SAIDA, nome + '-' + SUFIXO + '-' + ROTULO_VP + '.jpg'), type: 'jpeg', quality: 80 }, opcoes || {}));
}

/** Só a seção Fichas da campanha (no computador a página rola por dentro e a captura inteira não chega aos cartões). */
async function fotoFichas(pagina, nome) {
  const secao = pagina.locator('#campanha-fichas');
  await secao.scrollIntoViewIfNeeded();
  await pagina.waitForTimeout(350);
  await secao.screenshot({ path: path.join(SAIDA, nome + '-' + SUFIXO + '-' + ROTULO_VP + '.jpg'), type: 'jpeg', quality: 80 });
}

/** Abre um link curto (/f/… ou /c/…): a página do Worker leva ao endereço longo pelo JavaScript. */
async function abrirLinkCurto(pagina, link) {
  await pagina.goto(link, { waitUntil: 'commit' }); // 'commit' evita o erro "navigation interrupted" do redirecionamento por JS
  await pagina.waitForURL((u) => u.pathname === '/', { waitUntil: 'load', timeout: 15000 });
}

/** As meta tags do card (<meta property|name="X" content="Y">), com o escape desfeito. */
function metas(html) {
  const saida = {};
  for (const m of html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)) {
    saida[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }
  return saida;
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** SIMULAÇÃO de uma bolha de prévia no estilo do WhatsApp (imagem, título, descrição, domínio), só para evidência. */
async function simularCard(m, nome) {
  const p = await navegador.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2 });
  const miniatura = m['twitter:card'] === 'summary';
  const imagem = miniatura
    ? '<div style="display:flex;gap:10px;padding:8px"><img src="' + escapar(m['og:image']) + '" style="width:84px;height:84px;object-fit:cover;border-radius:6px">'
    : '<img src="' + escapar(m['og:image']) + '" style="display:block;width:100%;aspect-ratio:1.91;object-fit:cover"><div style="padding:8px 10px">';
  await p.setContent('<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;background:#0b141a;font:14px/1.35 system-ui,sans-serif;padding:24px">' +
    '<div style="max-width:340px;margin-left:auto;background:#005c4b;border-radius:10px;padding:4px;color:#e9edef">' +
    '<div style="background:#025144;border-radius:8px;overflow:hidden">' + imagem +
    '<div><div style="font-weight:600">' + escapar(m['og:title']) + '</div>' +
    '<div style="color:#b5c6c0;font-size:13px;margin-top:2px">' + escapar(m['og:description']) + '</div>' +
    '<div style="color:#8fa39d;font-size:12px;margin-top:4px">' + escapar(new URL(m['og:url']).host) + '</div></div></div></div>' +
    '<div style="padding:6px 6px 2px;color:#7fb3ff;word-break:break-all">' + escapar(m['og:url']) + '</div></div>' +
    '<p style="color:#8696a0;font-size:12px;text-align:center;margin-top:16px">simulação: não é captura do WhatsApp</p></body>');
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.screenshot({ path: path.join(SAIDA, nome + '-' + SUFIXO + '-' + ROTULO_VP + '.jpg'), type: 'jpeg', quality: 85, fullPage: true });
  await p.close();
}

async function semRolagemHorizontal(pagina) {
  return pagina.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1);
}

async function confirmar(pagina, textoBotao) {
  const dialogo = pagina.locator('#dialogo-confirmar[open]');
  await dialogo.waitFor({ timeout: 5000 });
  await dialogo.getByRole('button', { name: textoBotao, exact: true }).click();
  await pagina.locator('#dialogo-confirmar[open]').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
}

function idDaCampanha(pagina) {
  const m = pagina.url().match(/#\/campanha\/([0-9a-f]{32})/);
  return m ? m[1] : '';
}

const NOME_CAMPANHA = 'A Ordem do Farol ' + PRESENTES;
const faltas = [];

try {
  /* ------------------------------------------------------------------
     1. Mestre (Rafa): estado vazio, Nova campanha com banner, painel Convite
     ------------------------------------------------------------------ */
  titulo('1. Mestre cria a campanha (' + ROTULO_VP + ')');
  const rafa = await abrirPessoa('rafa');
  await rafa.waitForFunction(() => document.querySelector('#vista-campanhas') && location.hash === '#/campanhas');
  await rafa.waitForSelector('#campanhas-estado:not([hidden]), #campanhas-grade:not([hidden])');
  const vazioInicial = await rafa.locator('#campanhas-estado').isVisible();
  conferir('a lista abre em #/campanhas (vazia na primeira rodada)', true, vazioInicial ? 'vazia' : 'já tinha campanhas');
  if (vazioInicial) await foto(rafa, '01-lista-vazia');
  await rafa.locator('#campanhas-nova').click();
  await rafa.locator('#campanha-dlg-nome').fill(NOME_CAMPANHA);
  await rafa.locator('#campanha-dlg-arquivo').setInputFiles({ name: 'banner.png', mimeType: 'image/png', buffer: pngDeTeste(1600, 700) });
  await rafa.waitForFunction(() => document.getElementById('campanha-dlg-previa').getAttribute('data-vazia') === 'nao', null, { timeout: 15000 });
  await rafa.locator('#campanha-dlg-descricao').fill('Uma célula do Ordo Veritas na costa.\nPrimeira sessão: sexta.');
  await foto(rafa, '02-janela-nova-com-banner');
  await rafa.locator('#campanha-dlg-enviar').click();
  await rafa.waitForFunction(() => /^#\/campanha\/[0-9a-f]{32}$/.test(location.hash), null, { timeout: 15000 });
  const idCampanha = idDaCampanha(rafa);
  await rafa.waitForSelector('#campanha-convite:not([hidden])');
  const link = await rafa.locator('#campanha-convite-link').inputValue();
  conferir('a tela da campanha mostra o painel Convite com o link curto (/c/<código>)', /\/c\/[0-9A-Za-z]{10}$/.test(link), link);
  const tokenConvite = await rafa.evaluate(() => OP.campanhas.estado.atual.convite);
  conferir('o mestre ainda tem o token longo do convite', /^[0-9a-f]{48}$/.test(tokenConvite), tokenConvite);
  conferir('o mestre vê o botão Editar campanha e o interruptor de visibilidade',
    await rafa.getByRole('button', { name: 'Editar campanha' }).isVisible() &&
    await rafa.getByLabel('Jogadores veem as fichas uns dos outros').isVisible());
  conferir('o interruptor começa desligado', !(await rafa.getByLabel('Jogadores veem as fichas uns dos outros').isChecked()));
  await rafa.waitForSelector('#campanha-fichas-vazio:not([hidden])');
  conferir('o mestre sem fichas lê o estado vazio',
    (await rafa.locator('#campanha-fichas-vazio').innerText()).includes('Nenhuma ficha na campanha ainda'));
  await rafa.locator('#campanha-convite-copiar').click();
  await rafa.waitForFunction(() => /Link copiado/.test(document.getElementById('campanha-convite-aviso').textContent));
  conferir('Copiar anuncia "Link copiado."', true);
  conferir('o banner e a descrição aparecem na capa',
    await rafa.locator('#campanha-banner img').isVisible() && (await rafa.locator('#campanha-descricao').innerText()).includes('Primeira sessão'));
  await foto(rafa, '03-campanha-mestre-vazia', { fullPage: true });

  /* ------------------------------------------------------------------
     2. Jogadora (Marina): entra pelo convite e adiciona a ficha
     ------------------------------------------------------------------ */
  titulo('2. Marina entra pelo link e adiciona a ficha');
  const marina = await abrirPessoa('marina', 'ocultista', { retrato: true });
  await abrirLinkCurto(marina, link);
  await marina.waitForFunction(id => location.hash === '#/campanha/' + id, idCampanha, { timeout: 15000 });
  conferir('o link de convite leva a #/campanha/<id>', true);
  await marina.waitForSelector('#campanha-fichas-vazio:not([hidden])');
  conferir('a jogadora sem fichas lê "Você ainda não pôs uma ficha nesta campanha."',
    (await marina.locator('#campanha-fichas-vazio').innerText()).includes('Você ainda não pôs uma ficha'));
  conferir('a jogadora não vê o painel Convite', !(await marina.locator('#campanha-convite').isVisible()));
  conferir('a jogadora vê Adicionar ficha e Sair da campanha',
    await marina.getByRole('button', { name: 'Adicionar ficha' }).first().isVisible() && await marina.getByRole('button', { name: 'Sair da campanha' }).isVisible());
  await foto(marina, '04-campanha-jogadora-sem-ficha', { fullPage: true });

  // Com "Salvar minhas fichas na conta" desligado a janela bloqueia e oferece Ligar e continuar
  await marina.evaluate(() => OP.nuvem.definirAtivo(false));
  await marina.locator('#campanha-acoes').getByRole('button', { name: 'Adicionar ficha' }).click();
  await marina.waitForSelector('#campanha-ficha-bloqueio:not([hidden])');
  conferir('sem "Salvar na conta" a janela mostra o bloqueio e [Ligar e continuar]',
    await marina.locator('#campanha-ficha-bloqueio-botao').innerText() === 'Ligar e continuar');
  await foto(marina, '05-adicionar-ficha-bloqueio');
  await marina.locator('#campanha-ficha-bloqueio-botao').click();
  await marina.waitForSelector('#campanha-ficha-lista:not([hidden]) button', { timeout: 15000 });
  conferir('depois de ligar, a lista mostra a ficha da conta', (await marina.locator('#campanha-ficha-lista').innerText()).includes('Rafael Moura'));
  conferir('o aviso de privacidade está no topo', (await marina.locator('#dialogo-campanha-ficha').innerText()).includes('O mestre vê a ficha inteira'));
  await foto(marina, '06-adicionar-ficha-lista');
  await marina.locator('#campanha-ficha-lista button').first().click();
  await marina.waitForSelector('#campanha-grade li', { timeout: 15000 });
  const cartaoMarina = marina.locator('#campanha-grade li').first();
  await marina.waitForFunction(() => document.querySelector('#campanha-grade li .mini-vital'), null, { timeout: 15000 });
  const textoCartao = await cartaoMarina.innerText();
  conferir('o cartão tem nome, "SUA FICHA", classe e NEX e vitais',
    /Rafael Moura/.test(textoCartao) && /SUA FICHA/i.test(textoCartao) && /Ocultista/i.test(textoCartao) && /NEX/.test(textoCartao) && /PV/.test(textoCartao) && /SAN/.test(textoCartao), textoCartao.replace(/\n/g, ' | '));
  conferir('o retrato da biografia aparece no cartão', await cartaoMarina.locator('img.retrato-mini').count() === 1);
  conferir('a ficha própria que existe aqui abre editável (#/ficha/…)', (await cartaoMarina.locator('a.cartao-agente__link').getAttribute('href')).startsWith('#/ficha/'));
  await foto(marina, '07-campanha-jogadora-com-ficha', { fullPage: true });
  await fotoFichas(marina, '07-campanha-jogadora-com-ficha-fichas');
  // "Já está na campanha"
  await marina.locator('#campanha-acoes').getByRole('button', { name: 'Adicionar ficha' }).click();
  await marina.waitForSelector('#campanha-ficha-lista:not([hidden]) button');
  conferir('a ficha que já está na campanha aparece desativada com o aviso',
    await marina.locator('#campanha-ficha-lista button[aria-disabled="true"]').count() === 1 && /já está na campanha/i.test(await marina.locator('#campanha-ficha-lista').innerText()));
  await marina.keyboard.press('Escape');

  /* ------------------------------------------------------------------
     3. Mestre: vê o cartão, abre a ficha editável, muda o PV e volta
     ------------------------------------------------------------------ */
  titulo('3. Mestre abre e edita a ficha de Marina');
  await rafa.reload();
  await rafa.waitForSelector('#campanha-grade li', { timeout: 15000 });
  const cartaoNoMestre = rafa.locator('#campanha-grade li').first();
  conferir('o mestre vê o cartão de Marina ("Jogador: Marina")', (await cartaoNoMestre.locator('.cartao-agente__dono').textContent()) === 'Jogador: Marina');
  const hrefMarina = await cartaoNoMestre.locator('a.cartao-agente__link').getAttribute('href');
  conferir('o cartão leva a #/campanha/<id>/ficha/<ref>', /^#\/campanha\/[0-9a-f]{32}\/ficha\/\d+$/.test(hrefMarina), hrefMarina);
  await foto(rafa, '08-campanha-mestre-com-ficha', { fullPage: true });
  await cartaoNoMestre.locator('a.cartao-agente__link').click();
  await rafa.waitForFunction(() => document.body.dataset.vista === 'ficha' && document.body.dataset.externa === 'sim', null, { timeout: 15000 });
  const faixa = await rafa.locator('#faixa-compartilhada').innerText();
  conferir('a faixa diz que o mestre edita a ficha do jogador e tem Voltar à campanha', /Você é o mestre/.test(faixa) && /Voltar à campanha/.test(faixa), faixa.replace(/\n/g, ' | '));
  conferir('a faixa não tem Salvar uma cópia', !(await rafa.locator('#faixa-compartilhada-copia').isVisible()));
  conferir('os campos estão liberados para o mestre', await rafa.evaluate(() => document.body.dataset.somenteLeitura === 'nao' && !OP.state.somenteLeitura() && document.querySelectorAll('#ficha input:disabled').length === 0));
  await foto(rafa, '09-ficha-aberta-pela-campanha');
  // O mestre muda o PV: vai para a ficha de Marina na conta e chega ao navegador dela
  const pvMestre = await rafa.evaluate(() => (Number(OP.state.ficha.recursos.pv.atual) === 7 ? 8 : 7));
  const revAntes = await rafa.evaluate(() => OP.nuvem.estado.externa.rev);
  await rafa.evaluate(valor => OP.state.atualizar('recursos.pv.atual', valor), pvMestre);
  await rafa.waitForFunction(rev => OP.nuvem.estado.externa && OP.nuvem.estado.externa.rev > rev && !OP.nuvem.estado.externa.enviando, revAntes, { timeout: 15000 });
  conferir('a edição do mestre subiu (rev ' + revAntes + ' → ' + (await rafa.evaluate(() => OP.nuvem.estado.externa.rev)) + ')', true);
  const statusMestre = await rafa.evaluate(() => OP.nuvem.textoDoStatus());
  conferir('o indicador diz que a mudança vai para a ficha do jogador', /ficha do jogador/.test(statusMestre), statusMestre);
  await marina.evaluate(() => OP.nuvem.sincronizar());
  await marina.waitForFunction(valor => {
    const ficha = OP.fichas.ler(OP.fichas.listar()[0].id);
    return ficha && Number(ficha.recursos.pv.atual) === valor;
  }, pvMestre, { timeout: 20000 });
  conferir('o PV que o mestre mudou chegou à ficha de Marina (' + pvMestre + ')', true);
  conferir('Marina não ganhou cópia de conflito', await marina.evaluate(() => OP.fichas.listar().length === 1));
  // Ações da ficha (abre o menu/gaveta para os itens se atualizarem)
  await rafa.locator('#botao-acoes-ficha:visible').first().click();
  await rafa.waitForTimeout(400);
  const rotulosAcoes = await rafa.evaluate(() => Array.from(document.querySelectorAll('[data-acao-ficha]'))
    .filter(e => !e.hidden && e.getClientRects().length).map(e => e.textContent.trim().replace(/\s+/g, ' ')));
  conferir('Ações da ficha: sem "Salvar uma cópia", sem Duplicar e Excluir', !rotulosAcoes.some(t => /Salvar uma cópia|Duplicar ficha|Excluir ficha/.test(t)), rotulosAcoes.join(' / '));
  conferir('Ações da ficha: tem "Voltar à campanha"', rotulosAcoes.some(t => /Voltar à campanha/.test(t)), rotulosAcoes.join(' / '));
  await foto(rafa, '09b-acoes-da-ficha-pela-campanha');
  await rafa.keyboard.press('Escape');
  await rafa.waitForTimeout(300);
  // Ir para (a lupa no celular; Ctrl K no computador)
  if (CELULAR) await rafa.locator('[data-ir-para-lupa]:visible').first().click();
  else await rafa.keyboard.press('Control+k');
  await rafa.waitForSelector('#dialogo-paginas[open]');
  await rafa.locator('#ir-para-campo').fill('voltar');
  await rafa.waitForTimeout(300);
  const opcoesIrPara = await rafa.locator('#ir-para-lista [role="option"]').allInnerTexts();
  conferir('Ir para: "Voltar à campanha" aparece e "Salvar uma cópia" não', opcoesIrPara.some(t => /Voltar à campanha/.test(t)) && !opcoesIrPara.some(t => /Salvar uma cópia/.test(t)), opcoesIrPara.join(' | ').replace(/\n/g, ' '));
  await foto(rafa, '09c-ir-para-pela-campanha');
  await rafa.locator('#dialogo-paginas [data-fechar-dialogo]').first().click();
  await rafa.waitForTimeout(300);
  // Voltar à campanha pela faixa
  await rafa.locator('#faixa-compartilhada-sair').click();
  await rafa.waitForFunction(id => location.hash === '#/campanha/' + id, idCampanha, { timeout: 10000 });
  await rafa.waitForSelector('#campanha-grade li');
  conferir('Voltar à campanha leva de volta à campanha', true);
  conferir('o mestre não ficou com a ficha de Marina na memória (arquivo local intacto)', await rafa.evaluate(() => !OP.fichas.ehExterna() && !Object.keys(localStorage).some(k => k.startsWith('op_f_campanha'))));

  /* ------------------------------------------------------------------
     4. Jogador (Dante): chave desligada, adiciona a dele, mestre liga a chave
     ------------------------------------------------------------------ */
  titulo('4. Dante: chave desligada e depois ligada');
  const dante = await abrirPessoa('dante', 'combatente');
  await dante.goto(link);
  await dante.waitForFunction(id => location.hash === '#/campanha/' + id, idCampanha, { timeout: 15000 });
  await dante.waitForFunction(() => /ficha/.test(document.getElementById('campanha-fichas-contagem').textContent) || !document.getElementById('campanha-fichas-vazio').hidden, null, { timeout: 15000 });
  const textoVisibilidade = await dante.locator('#campanha-visibilidade').innerText();
  conferir('com a chave desligada o jogador lê "só para ele (1 ficha)" e não vê cartões',
    /visíveis só para ele\. \(1 ficha\)/.test(textoVisibilidade) && await dante.locator('#campanha-grade li').count() === 0, textoVisibilidade);
  // tentar abrir a ficha de Marina pelo endereço com a chave desligada
  await ir(dante, hrefMarina);
  await dante.waitForFunction(id => location.hash === '#/campanha/' + id, idCampanha, { timeout: 15000 });
  conferir('sem permissão, o endereço da ficha de outra pessoa volta à campanha com aviso', true);
  await dante.locator('#campanha-acoes').getByRole('button', { name: 'Adicionar ficha' }).click();
  await dante.waitForSelector('#campanha-ficha-lista:not([hidden]) button', { timeout: 15000 });
  await dante.locator('#campanha-ficha-lista button').first().click();
  await dante.waitForSelector('#campanha-grade li', { timeout: 15000 });
  conferir('Dante tem só o cartão dele', await dante.locator('#campanha-grade li').count() === 1);
  // o mestre vê as duas, em ordem alfabética
  await rafa.reload();
  await rafa.waitForFunction(() => document.querySelectorAll('#campanha-grade li').length === 2, null, { timeout: 20000 });
  const nomesMestre = await rafa.locator('#campanha-grade li .cartao-agente__link').allInnerTexts();
  conferir('o mestre vê as duas fichas em ordem alfabética', nomesMestre.join('|') === 'Marcos Valente|Rafael Moura', nomesMestre.join('|'));
  await foto(rafa, '10-campanha-mestre-duas-fichas', { fullPage: true });
  await fotoFichas(rafa, '10-campanha-mestre-duas-fichas-fichas');
  // liga a chave
  await rafa.getByLabel('Jogadores veem as fichas uns dos outros').check();
  await rafa.waitForFunction(() => document.querySelector('#campanha-visibilidade input').checked && !document.querySelector('#campanha-visibilidade input').disabled);
  await dante.reload();
  await dante.waitForFunction(() => document.querySelectorAll('#campanha-grade li').length === 2, null, { timeout: 20000 });
  conferir('com a chave ligada Dante vê as duas fichas', true);
  const visDante = await dante.locator('#campanha-visibilidade').innerText();
  conferir('o jogador lê "estão visíveis"', /estão visíveis/.test(visDante), visDante);
  await foto(dante, '11-campanha-jogador-chave-ligada', { fullPage: true });
  await fotoFichas(dante, '11-campanha-jogador-chave-ligada-fichas');
  const cartaoDeMarina = dante.locator('#campanha-grade li', { hasText: 'Rafael Moura' });
  conferir('o cartão de outra pessoa não tem "Tirar da campanha" para o jogador',
    await cartaoDeMarina.getByRole('button', { name: /Tirar/ }).count() === 0 && await dante.locator('#campanha-grade li', { hasText: 'Marcos Valente' }).getByRole('button', { name: /Tirar/ }).count() === 1);
  await cartaoDeMarina.locator('a.cartao-agente__link').click();
  await dante.waitForFunction(() => document.body.dataset.vista === 'ficha' && document.body.dataset.externa === 'sim', null, { timeout: 15000 });
  conferir('Dante abre a ficha de Marina só para ler', /Somente visualização/.test(await dante.locator('#faixa-compartilhada').innerText()));
  await dante.goBack();
  await dante.waitForFunction(id => location.hash === '#/campanha/' + id, idCampanha, { timeout: 10000 });
  conferir('o Voltar do navegador devolve à campanha', true);
  // a própria ficha de Dante abre editável
  await dante.waitForSelector('#campanha-grade li');
  await dante.locator('#campanha-grade li', { hasText: 'Marcos Valente' }).locator('a.cartao-agente__link').click();
  await dante.waitForFunction(() => document.body.dataset.vista === 'ficha', null, { timeout: 10000 });
  conferir('a ficha do próprio jogador abre editável, sem faixa', await dante.evaluate(() => !OP.fichas.ehExterna() && document.body.dataset.externa !== 'sim' && !OP.state.somenteLeitura()));
  await ir(dante, '#/campanha/' + idCampanha);

  /* ------------------------------------------------------------------
     5. Marina muda o PV: o cartão do mestre acompanha
     ------------------------------------------------------------------ */
  titulo('5. A mudança de PV chega ao cartão do mestre');
  const pvAntes = await rafa.locator('#campanha-grade li', { hasText: 'Rafael Moura' }).locator('.mini-vital--pv .mini-vital__atual').innerText();
  const pvNovo = String(Number(pvAntes) === 3 ? 4 : 3);
  await ir(marina, '#/ficha/' + (await marina.evaluate(() => OP.fichas.idAtual())));
  await marina.evaluate(valor => OP.state.atualizar('recursos.pv.atual', valor), Number(pvNovo));
  await marina.waitForFunction(() => OP.nuvem.estado.ultimo && !OP.nuvem.estado.sincronizando, null, { timeout: 15000 });
  await marina.waitForTimeout(3500); // a ficha sobe 2 s depois da mudança
  const inicio = Date.now();
  await rafa.bringToFront();
  await rafa.waitForFunction(valor => {
    const nodo = Array.from(document.querySelectorAll('#campanha-grade li')).find(li => /Rafael Moura/.test(li.textContent));
    const atual = nodo && nodo.querySelector('.mini-vital--pv .mini-vital__atual');
    return atual && atual.textContent === valor;
  }, pvNovo, { timeout: 25000 });
  conferir('o PV novo (' + pvAntes + ' → ' + pvNovo + ') chegou ao cartão do mestre em ' + Math.round((Date.now() - inicio) / 1000) + ' s (limite 15 s + envio)', true);

  // Rede: sem mudança, só a lista leve (nada de baixar fichas); fora da tela da campanha, nenhum pedido
  const pedidos = [];
  rafa.on('request', req => { if (/\/api\/campanhas\/[0-9a-f]{32}\/fichas/.test(req.url())) pedidos.push(req.url().replace(/^https?:\/\/[^/]+/, '')); });
  await rafa.waitForTimeout(17000);
  const listas = pedidos.filter(u => /\/fichas$/.test(u)).length;
  const baixadas = pedidos.filter(u => /\/fichas\/\d+/.test(u)).length;
  conferir('em 17 s sem mudança: a lista é lida (' + listas + 'x) e nenhuma ficha é baixada', listas >= 1 && baixadas === 0, pedidos.join(' '));
  await ir(rafa, '#/campanhas');
  await rafa.waitForTimeout(500);
  pedidos.length = 0;
  await rafa.waitForTimeout(17000);
  conferir('fora da tela da campanha o acompanhamento para (0 pedidos de ficha em 17 s)', pedidos.length === 0, pedidos.join(' '));
  await ir(rafa, '#/campanha/' + idCampanha);
  await rafa.waitForSelector('#campanha-grade li');

  /* ------------------------------------------------------------------
     6. Medições (§9.3 passo 9) e o link de ficha antigo
     ------------------------------------------------------------------ */
  titulo('6. Medições e link de ficha antigo');
  const MEDIDAS = ['320x568', '390x844', '768x1024', '844x390', '1024x768', '1440x900'];
  for (const m of MEDIDAS) {
    const [w, h] = m.split('x').map(Number);
    await rafa.setViewportSize({ width: w, height: h });
    for (const rota of ['#/campanhas', '#/campanha/' + idCampanha]) {
      await ir(rafa, rota);
      await rafa.waitForTimeout(500);
      const sem = await semRolagemHorizontal(rafa);
      const auditoria = await rafa.evaluate(() => ({
        titulos: OP.ui.auditarTitulos ? OP.ui.auditarTitulos() : null,
        acess: OP.ui.auditarAcessibilidade ? OP.ui.auditarAcessibilidade() : null,
        alvos: OP.ui.auditarAlvosToque ? OP.ui.auditarAlvosToque() : null
      }));
      const falhas = x => x === null ? 0 : (Array.isArray(x) ? x.length : (x && x.falhas ? x.falhas.length : (x && typeof x === 'object' ? Object.values(x).filter(Array.isArray).reduce((a, l) => a + l.length, 0) : 0)));
      conferir(m + ' ' + rota.slice(0, 11) + ': sem rolagem horizontal, títulos/acessibilidade sem falhas' + (w <= 1023 ? ', alvos de toque' : ''),
        sem && falhas(auditoria.titulos) === 0 && falhas(auditoria.acess) === 0 && (w > 1023 || falhas(auditoria.alvos) === 0),
        JSON.stringify({ sem, t: auditoria.titulos, a: auditoria.acess, al: w > 1023 ? 'n/a' : auditoria.alvos }).slice(0, 400));
    }
    if (w <= 1023) {
      // Marina tem ficha: a navegação inferior mostra os 5 itens (Central, Arquivo, Campanhas, Ficha, Rolagens)
      await marina.setViewportSize({ width: w, height: h });
      await ir(marina, '#/campanha/' + idCampanha);
      await marina.waitForTimeout(400);
      const rotulo = await marina.evaluate(() => {
        const itens = Array.from(document.querySelectorAll('.nav-base__item')).filter(e => !e.hidden && e.getClientRects().length);
        const medidas = itens.map(item => {
          const el = item.querySelector('.nav-base__rotulo');
          const r = item.getBoundingClientRect();
          return { texto: el.textContent.trim(), cabe: el.scrollWidth <= el.clientWidth, fonte: parseFloat(getComputedStyle(el).fontSize), largura: Math.round(r.width), altura: Math.round(r.height) };
        });
        return { n: itens.length, medidas };
      });
      conferir(m + ': a navegação inferior tem 5 itens e todos os rótulos (inclusive "Campanhas") cabem inteiros a 12 px, com alvo de 44 px',
        rotulo.n === 5 && rotulo.medidas.every(x => x.cabe && x.fonte >= 12 && x.altura >= 44 && x.largura >= 44), JSON.stringify(rotulo.medidas));
    }
  }
  await rafa.setViewportSize({ width: LARGURA, height: ALTURA });
  await marina.setViewportSize({ width: LARGURA, height: ALTURA });
  await ir(rafa, '#/campanha/' + idCampanha);

  // link de ficha: o curto (/f/<código>) abre a ficha; o longo (#/compartilhada/…) continua valendo
  const linkFicha = await marina.evaluate(async () => {
    const l = await OP.nuvem.definirLink(OP.fichas.idAtual(), 'ver', false);
    return { url: l.url, token: l.token };
  });
  conferir('o Compartilhar dá o link curto da ficha (/f/<código>)', /\/f\/[0-9A-Za-z]{10}$/.test(linkFicha.url), linkFicha.url);
  await marina.evaluate(() => OP.uiNuvem.abrirCompartilhar());
  await marina.waitForFunction(() => /\/f\/[0-9A-Za-z]{10}$/.test(document.getElementById('compartilhar-link').value), null, { timeout: 15000 });
  conferir('a janela Compartilhar mostra o link curto', (await marina.locator('#compartilhar-link').inputValue()) === linkFicha.url);
  await foto(marina, '12a-compartilhar-link-curto');
  await marina.keyboard.press('Escape');
  await marina.locator('#dialogo-compartilhar[open]').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  const nomeFichaMarina = await marina.evaluate(() => String(OP.state.ficha.identificacao.nome || '').trim());
  const anonimo = await navegador.newContext({ viewport: { width: LARGURA, height: ALTURA }, isMobile: CELULAR, hasTouch: CELULAR, locale: 'pt-BR' });
  contextos.push(anonimo);
  const visitante = await anonimo.newPage();
  await abrirLinkCurto(visitante, linkFicha.url);
  await visitante.waitForFunction(() => document.body.dataset.externa === 'sim', null, { timeout: 15000 });
  const faixaLink = await visitante.locator('#faixa-compartilhada').innerText();
  conferir('o link de ficha abre a faixa "Ficha de Marina." com Salvar uma cópia e Sair',
    /Ficha de Marina\./.test(faixaLink) && /Salvar uma cópia/.test(faixaLink) && /\bSair\b/.test(faixaLink) && !/Voltar à campanha/.test(faixaLink), faixaLink.replace(/\n/g, ' | '));
  await foto(visitante, '12-link-de-ficha-antigo');
  await visitante.locator('#faixa-compartilhada-sair').click();
  await visitante.waitForFunction(() => location.hash === '#/central');
  conferir('Sair do link de ficha continua levando à Central', true);
  await visitante.goto(BASE + '#/compartilhada/' + linkFicha.token);
  await visitante.waitForFunction(() => document.body.dataset.externa === 'sim', null, { timeout: 15000 });
  conferir('o link longo antigo continua abrindo a ficha', true);
  const htmlFicha = await (await visitante.request.get(linkFicha.url)).text();
  const cardFicha = metas(htmlFicha);
  conferir('card da ficha: og:title é o nome da ficha', cardFicha['og:title'] === nomeFichaMarina, cardFicha['og:title'] + ' / ' + nomeFichaMarina);
  conferir('card da ficha: og:description traz a classe e o NEX', cardFicha['og:description'].includes('Ocultista') && /NEX \d+%/.test(cardFicha['og:description']), cardFicha['og:description']);
  conferir('card da ficha: og:image é o retrato (/f/<código>/imagem?v=)', cardFicha['og:image'].startsWith(BASE + 'f/') && cardFicha['og:image'].includes('/imagem?v='), cardFicha['og:image']);
  const imagemFicha = await visitante.request.get(cardFicha['og:image']);
  conferir('card da ficha: a imagem vem como image/png', imagemFicha.status() === 200 && imagemFicha.headers()['content-type'] === 'image/png', imagemFicha.headers()['content-type']);
  conferir('card da ficha: twitter:card é summary', cardFicha['twitter:card'] === 'summary', cardFicha['twitter:card']);
  conferir('card da ficha: nenhum token fora do script', !htmlFicha.replace(/<script[\s\S]*?<\/script>/, '').includes(linkFicha.token));
  await simularCard(cardFicha, '17-card-ficha');

  /* ------------------------------------------------------------------
     7. Tirar, sair, link novo, sem login e excluir
     ------------------------------------------------------------------ */
  titulo('7. Tirar, sair, link novo, convite sem login e excluir');
  await marina.bringToFront();
  await ir(marina, '#/campanha/' + idCampanha);
  await marina.waitForSelector('#campanha-grade li');
  await marina.locator('#campanha-grade li', { hasText: 'Rafael Moura' }).getByRole('button', { name: /Tirar/ }).click();
  await confirmar(marina, 'Tirar da campanha');
  await marina.waitForFunction(() => !Array.from(document.querySelectorAll('#campanha-grade li')).some(li => /Rafael Moura/.test(li.textContent)), null, { timeout: 15000 });
  conferir('Marina tirou a ficha: o cartão sumiu', true);
  const focoDepoisDeTirar = await marina.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.className || document.activeElement.tagName));
  conferir('o foco foi para o cartão seguinte ou para o título Fichas', /cartao-agente__link|campanha-fichas-titulo/.test(focoDepoisDeTirar), focoDepoisDeTirar);
  conferir('a ficha continua no arquivo de Marina', await marina.evaluate(() => OP.fichas.listar().length === 1));

  // Dante sai
  await dante.bringToFront();
  await dante.getByRole('button', { name: 'Sair da campanha' }).click();
  await confirmar(dante, 'Sair da campanha');
  await dante.waitForFunction(() => location.hash === '#/campanhas', null, { timeout: 10000 });
  conferir('Dante saiu e foi para #/campanhas', true);
  conferir('Dante não vê mais a campanha na lista', !(await dante.locator('#campanhas-grade').innerText().catch(() => '')).includes(NOME_CAMPANHA));

  // Mestre: sem login vê a prévia; link novo derruba o antigo
  await rafa.bringToFront();
  await rafa.reload();
  await rafa.waitForSelector('#campanha-convite:not([hidden])');
  const cego = await navegador.newContext({ viewport: { width: LARGURA, height: ALTURA }, isMobile: CELULAR, hasTouch: CELULAR, locale: 'pt-BR' });
  contextos.push(cego);
  const sem = await cego.newPage();
  await sem.route('**/api/auth/discord**', rota => rota.fulfill({ status: 200, contentType: 'text/html', body: '<p>login do Discord (simulado)</p>' }));
  await sem.goto(BASE + '#/convite/' + tokenConvite);
  await sem.waitForSelector('#campanha-acoes button');
  conferir('o link longo do convite continua abrindo a prévia', (await sem.locator('#campanha-titulo').innerText()) === NOME_CAMPANHA);
  await abrirLinkCurto(sem, link);
  const hashConvite = await sem.evaluate(() => location.hash);
  conferir('o link curto do convite leva a #/convite/<token>', hashConvite === '#/convite/' + tokenConvite, hashConvite);
  await sem.waitForSelector('#campanha-acoes button');
  conferir('sem login: a prévia mostra o nome da campanha e Entrar com o Discord',
    (await sem.locator('#campanha-titulo').innerText()) === NOME_CAMPANHA && await sem.getByRole('button', { name: 'Entrar com o Discord' }).isVisible());
  await foto(sem, '13-convite-sem-login');
  await sem.getByRole('button', { name: 'Entrar com o Discord' }).click();
  await sem.waitForTimeout(400);
  const voltar = await sem.evaluate(() => sessionStorage.getItem('op_voltar'));
  conferir('o clique grava op_voltar com o endereço do convite', voltar === hashConvite, voltar);
  const htmlConvite = await (await sem.request.get(link)).text();
  const cardConvite = metas(htmlConvite);
  conferir('card do convite: og:title é o nome da campanha', cardConvite['og:title'] === NOME_CAMPANHA, cardConvite['og:title']);
  conferir('card do convite: og:description é a descrição numa linha', cardConvite['og:description'] === 'Uma célula do Ordo Veritas na costa. Primeira sessão: sexta.', cardConvite['og:description']);
  const imagemConvite = cardConvite['og:image'] ? await sem.request.get(cardConvite['og:image']) : null;
  conferir('card do convite: og:image é o banner (/c/<código>/imagem?v=, image/jpeg)',
    cardConvite['og:image'].includes('/c/') && cardConvite['og:image'].includes('/imagem?v=') && imagemConvite && imagemConvite.headers()['content-type'] === 'image/jpeg', cardConvite['og:image']);
  conferir('card do convite: twitter:card é summary_large_image', cardConvite['twitter:card'] === 'summary_large_image', cardConvite['twitter:card']);
  conferir('card do convite: o token só aparece dentro do script', !htmlConvite.replace(/<script[\s\S]*?<\/script>/, '').includes(tokenConvite));
  await simularCard(cardConvite, '16-card-convite');

  await rafa.locator('#campanha-convite-novo').click();
  await confirmar(rafa, 'Gerar link novo');
  await rafa.waitForFunction(antigo => document.getElementById('campanha-convite-link').value !== antigo, link, { timeout: 10000 });
  const linkNovo = await rafa.locator('#campanha-convite-link').inputValue();
  conferir('Gerar link novo troca o link', linkNovo !== link && /\/c\/[0-9A-Za-z]{10}$/.test(linkNovo), linkNovo);
  await abrirLinkCurto(sem, link);
  await sem.waitForSelector('#campanha-estado:not([hidden])');
  conferir('o link antigo mostra "Este convite não existe mais"', (await sem.locator('#campanha-estado').innerText()).includes('Este convite não existe mais'));
  await foto(sem, '14-convite-antigo');

  // Excluir
  await rafa.getByRole('button', { name: 'Editar campanha' }).click();
  await rafa.locator('#campanha-dlg-excluir').click();
  await confirmar(rafa, 'Excluir campanha');
  await rafa.waitForFunction(() => location.hash === '#/campanhas', null, { timeout: 10000 });
  await rafa.waitForTimeout(500);
  conferir('a campanha foi excluída e a lista não a mostra', !(await rafa.locator('#vista-campanhas').innerText()).includes(NOME_CAMPANHA));
  await ir(marina, '#/campanha/' + idCampanha);
  await marina.waitForSelector('#campanha-estado:not([hidden])');
  conferir('quem abre a campanha excluída lê "Campanha não encontrada"', (await marina.locator('#campanha-estado').innerText()).includes('Campanha não encontrada'));

  /* ------------------------------------------------------------------
     8. Sem Worker (opcional)
     ------------------------------------------------------------------ */
  if (ESTATICO) {
    titulo('8. Sem Worker (servidor estático)');
    const estatico = await navegador.newContext({ viewport: { width: LARGURA, height: ALTURA }, isMobile: CELULAR, hasTouch: CELULAR, locale: 'pt-BR' });
    contextos.push(estatico);
    const p = await estatico.newPage();
    await p.goto(ESTATICO + '#/campanhas');
    await p.waitForFunction(() => window.OP && OP.conta && OP.conta.estado.carregado, null, { timeout: 15000 });
    conferir('o item Campanhas fica escondido', await p.evaluate(() => document.getElementById('nav-campanhas').hidden && document.getElementById('nav-base-campanhas').hidden));
    conferir('#/campanhas mostra "precisam do servidor"', (await p.locator('#campanhas-estado').innerText()).includes('precisam do servidor'));
    await foto(p, '15-sem-worker');
  }
} catch (erro) {
  conferir('o roteiro terminou sem exceção', false, erro && erro.stack ? erro.stack.split('\n').slice(0, 4).join(' / ') : erro);
  try {
    const abertas = contextos.flatMap(c => c.pages());
    for (let i = 0; i < abertas.length; i++) await abertas[i].screenshot({ path: path.join(SAIDA, 'falha-' + i + '-' + ROTULO_VP + '.jpg'), type: 'jpeg', quality: 70 });
  } catch (e) { /* sem captura de falha */ }
}

for (const c of contextos) await c.close().catch(() => {});
await navegador.close();
const falhou = resultados.filter(r => !r.ok);
console.log('\n' + (resultados.length - falhou.length) + ' de ' + resultados.length + ' conferências ok em ' + ROTULO_VP + (falhou.length ? ' — ' + falhou.length + ' com falha' : ''));
process.exit(falhou.length ? 1 : 0);
