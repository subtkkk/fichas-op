// Gera a imagem padrão do card de prévia dos links (img/card.png, 1200×630).
// Uso: node docs/links-curtos/tools/gerar-card.mjs [--saida caminho]   (padrão: <raiz>/img/card.png)
//
// Cores chapadas (sem degradê nem grão) e tudo dentro do quadrado central de 630 px, porque o
// WhatsApp recorta o centro na miniatura. Fontes e cores são as do site (DESIGN.md): o selo é o
// mesmo marca__selo da barra global. Só o PNG vai para o site; este script fica em docs/ (.assetsignore).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '..', '..', '..');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch (erro) {
  ({ chromium } = createRequire(path.join(RAIZ, 'docs/redesign/tools/capturar.mjs'))('playwright'));
}

const i = process.argv.indexOf('--saida');
const SAIDA = path.resolve(i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : path.join(RAIZ, 'img', 'card.png'));
const LARGURA = 1200;
const ALTURA = 630;
const LIMITE_BYTES = 300000;

const fonte = (arquivo) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(RAIZ, 'fonts', arquivo)).toString('base64');

const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:"Cormorant Garamond";src:url(${fonte('cormorant-garamond-latin.woff2')}) format("woff2");font-weight:300 700}
@font-face{font-family:"IBM Plex Mono";src:url(${fonte('ibm-plex-mono-500-latin.woff2')}) format("woff2");font-weight:500}
html,body{margin:0;width:1200px;height:630px;background:#0a0b0d}
.card{position:relative;box-sizing:border-box;width:1200px;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ece6da}
.card::before{content:"";position:absolute;inset:24px;border:1px solid rgba(236,230,218,.12)}
.selo{width:168px;height:168px;fill:none;stroke:#c9a45c;stroke-width:.6}
.selo .anel{stroke-dasharray:1.6 2.4;opacity:.7}
.selo .nucleo{fill:#c9a45c;stroke:none}
.nome{margin-top:28px;font:600 128px/1 "Cormorant Garamond";letter-spacing:.02em}
.sub{margin-top:22px;font:500 24px/1 "IBM Plex Mono";letter-spacing:.22em;text-transform:uppercase;color:#bab3a6}
.traco{margin-top:30px;width:48px;height:2px;background:#c9a45c}
.rodape{position:absolute;bottom:52px;font:500 15px/1 "IBM Plex Mono";letter-spacing:.18em;text-transform:uppercase;color:#88827a}
</style></head><body><div class="card">
<svg class="selo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5"/><circle class="anel" cx="16" cy="16" r="10.5"/><path d="M16 5.5 26.5 16 16 26.5 5.5 16z"/><path d="M16 5.5v21M5.5 16h21"/><circle class="nucleo" cx="16" cy="16" r="2.4"/></svg>
<div class="nome">Dossiê</div><div class="sub">Fichas de Ordem Paranormal</div><div class="traco"></div>
<div class="rodape">Ferramenta de fã · não oficial</div>
</div></body></html>`;

const navegador = await chromium.launch();
let falhou = false;
try {
  const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: ALTURA }, deviceScaleFactor: 1 });
  await pagina.setContent(html);
  await pagina.evaluate(() => document.fonts.ready);
  const fontes = await pagina.evaluate(() => [
    document.fonts.check('600 128px "Cormorant Garamond"'),
    document.fonts.check('500 24px "IBM Plex Mono"')
  ]);
  if (!fontes[0] || !fontes[1]) {
    console.error('As fontes não carregaram:', fontes);
    falhou = true;
  } else {
    fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
    await pagina.screenshot({ path: SAIDA, type: 'png', clip: { x: 0, y: 0, width: LARGURA, height: ALTURA } });
  }
} finally {
  await navegador.close();
}
if (!falhou) {
  const png = fs.readFileSync(SAIDA);
  const largura = png.readUInt32BE(16);
  const altura = png.readUInt32BE(20);
  console.log(SAIDA + ': ' + largura + '×' + altura + ', ' + png.length + ' bytes');
  if (largura !== LARGURA || altura !== ALTURA) { console.error('Dimensões erradas.'); falhou = true; }
  if (png.length >= LIMITE_BYTES) { console.error('Arquivo grande demais (limite ' + LIMITE_BYTES + ' bytes).'); falhou = true; }
}
process.exit(falhou ? 1 : 0);
