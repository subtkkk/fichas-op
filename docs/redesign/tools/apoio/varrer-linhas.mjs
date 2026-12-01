import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/home/user/fichas-op/docs/redesign/tools/capturar.mjs');
const { chromium } = require('playwright');
const FX='/home/user/fichas-op/docs/redesign/fixtures/';
const fx={}; for (const f of ['nova','combatente','especialista','ocultista']) fx[f]=JSON.parse(fs.readFileSync(FX+'ficha-'+f+'.json','utf8'));
const baseCss=fs.readFileSync(process.argv[2],'utf8');
function semente(atual){const it={op_prefs:JSON.stringify({tema:'escuro',som:'nao'})};const ordem=['combatente','ocultista','especialista','nova'];ordem.forEach(k=>{it['op_f_'+fx[k].ficha.id]=JSON.stringify(fx[k].ficha)});it.op_idx_v2=JSON.stringify({versao:2,atualId:fx[atual].ficha.id,fichas:ordem.map(k=>fx[k].indice)});return it;}
const PAGS=['combate','habilidades','rituais','inventario','biografia','agente','rolagens'];
const telas=[];
for (const f of ['nova','combatente','especialista','ocultista']) for (const p of PAGS) telas.push({f,p});
telas.push({f:'combatente',rota:'#/central'}); telas.push({f:'combatente',rota:'#/arquivo'});
const MED = () => {
  const out={};
  const path=(el)=>{const a=[];while(el&&el!==document.body){let s=el.tagName.toLowerCase();if(el.id){s+='#'+el.id;a.unshift(s);break;}if(el.classList.length)s+='.'+[...el.classList].join('.');const par=el.parentElement;if(par){const i=[...par.children].indexOf(el);s+=':'+i;}a.unshift(s);el=par;}return a.join('>');};
  for (const el of document.querySelectorAll('body *')) {
    const cs=getComputedStyle(el);
    if (!(cs.display.includes('flex')||cs.display.includes('grid'))) continue;
    const r=el.getBoundingClientRect(); if(r.width===0||r.height===0) continue;
    const kids=[...el.children].map(c=>c.getBoundingClientRect()).filter(k=>k.width>0&&k.height>0);
    if (kids.length<2) continue;
    kids.sort((a,b)=>a.top-b.top);
    let linhas=0, fundo=-1e9;
    for (const k of kids){ if (k.top>=fundo-1){linhas++;fundo=k.bottom;} else fundo=Math.max(fundo,k.bottom);}
    out[path(el)]=linhas;
  }
  return out;
};
const b=await chromium.launch();
const res={};
for (const w of [1280,1440]) for (const css of ['base','atual']) for (const t of telas) {
  const ctx=await b.newContext({viewport:{width:w,height:w===1280?800:900},reducedMotion:'reduce',colorScheme:'dark',locale:'pt-BR',serviceWorkers:'block'});
  if (css==='base') await ctx.route('**/css/style.css', r=>r.fulfill({status:200,contentType:'text/css',body:baseCss}));
  await ctx.addInitScript(it=>{try{localStorage.clear();Object.keys(it).forEach(k=>localStorage.setItem(k,it[k]))}catch(e){}}, semente(t.f));
  const pg=await ctx.newPage();
  await pg.goto('http://127.0.0.1:8765/'+(t.rota||('#/ficha/'+fx[t.f].ficha.id)),{waitUntil:'load'});
  await pg.waitForFunction(()=>window.OP&&OP.fichas&&document.body.dataset.vista,null,{timeout:15000});
  await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(400);
  if (t.p) { await pg.evaluate(p=>OP.uiPaginas&&OP.uiPaginas.ir(p,{anunciar:false}),t.p); await pg.waitForTimeout(250); }
  const k=`${w}|${t.rota||t.f+'-'+t.p}`;
  res[k]=res[k]||{}; res[k][css]=await pg.evaluate(MED);
  await ctx.close();
}
await b.close();
for (const [k,v] of Object.entries(res)) for (const p of new Set([...Object.keys(v.base),...Object.keys(v.atual)])) {
  if (v.base[p]!==v.atual[p]) console.log(k, p.slice(-140), v.base[p],'->',v.atual[p]);
}
