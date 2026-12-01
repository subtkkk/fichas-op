import {chromium,semente} from './lib.mjs';
const b=await chromium.launch();
async function run(w,h,kb){
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const {it,id}=semente();
  await ctx.addInitScript(([it,h])=>{
    if(!sessionStorage.__s){for(const k in it)localStorage.setItem(k,it[k]);sessionStorage.__s='1';}
    const vv=new EventTarget(); vv.height=h; vv.width=innerWidth; vv.offsetTop=0; vv.offsetLeft=0; vv.scale=1;
    Object.defineProperty(window,'visualViewport',{value:vv,configurable:true});
    window.__vv=vv;
  },[it,h]);
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/#/ficha/'+id); await p.waitForTimeout(600);
  const res={};
  const medir=()=>p.evaluate(()=>{
    const vis=e=>e&&e.getClientRects().length>0;
    const R=e=>{const r=e.getBoundingClientRect();return {y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height)}};
    const fixos=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return (cs.position==='fixed'||cs.position==='sticky')&&vis(e)&&!e.closest('dialog')&&e.getBoundingClientRect().height>0&&!/pular|atmosfera|simbolos/.test(e.className.toString())}).map(e=>(e.id||e.className.toString().split(' ')[0]));
    const a=document.activeElement; const ra=a&&a.getBoundingClientRect();
    return {teclado:document.documentElement.getAttribute('data-teclado'), fixos, campo:a&&a.id, campoDentro: ra? (ra.top>=0&&ra.bottom<=window.__vv.height):null, vvh:window.__vv.height, spb:getComputedStyle(document.documentElement).scrollPaddingBottom, nav:vis(document.getElementById('nav-base')), faixa:vis(document.getElementById('faixa-avisos'))};
  });
  // campo da página: Jogador em Agente
  await p.evaluate(()=>OP.uiPaginas.ir('agente',{anunciar:false})); await p.waitForTimeout(200);
  res.antes=await medir();
  await p.focus('#campo-jogador'); await p.evaluate(kb=>{window.__vv.height=window.__vv.height-kb;window.__vv.dispatchEvent(new Event('resize'));},kb); await p.waitForTimeout(300);
  res.aberto=await medir();
  // gaveta do vital com teclado
  await p.evaluate(()=>{document.activeElement.blur();}); await p.waitForTimeout(100);
  await p.evaluate(()=>{window.__vv.height=window.__vv.height+0;});
  await p.evaluate(()=>{OP.uiPaginas.ir('resumo',{anunciar:false}); document.querySelector('[data-abrir-vital="pv"]').click();}); await p.waitForTimeout(400);
  await p.focus('#vital-quantia').catch(()=>{});
  await p.evaluate(kb=>{window.__vv.height=window.__vv.height;window.__vv.dispatchEvent(new Event('resize'));},kb); await p.waitForTimeout(300);
  await p.screenshot({path:'tk-'+w+'.png'}); res.gaveta=await p.evaluate(()=>{const d=document.getElementById('dialogo-vital');const r=d.getBoundingClientRect();const a=document.activeElement;const ra=a.getBoundingClientRect();return {teclado:document.documentElement.getAttribute('data-teclado'),dlg:{y:Math.round(r.y),b:Math.round(r.bottom)},vvh:window.__vv.height,campo:a.id,ab:ra.bottom,at:ra.top,dt:r.top,st:d.scrollTop,campoDentro:ra.top>=r.top&&ra.bottom<=r.bottom+1&&ra.bottom<=window.__vv.height, dentroVV:r.bottom<=window.__vv.height+1};});
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
  // fecha teclado
  await p.evaluate(()=>{document.activeElement.blur&&document.activeElement.blur(); window.__vv.height=innerHeight; window.__vv.dispatchEvent(new Event('resize'));}); await p.waitForTimeout(300);
  res.depois=await medir();
  res.errs=errs; await ctx.close(); return res;
}
for (const [w,h,kb] of [[390,844,336],[320,568,253]]) { console.log(w,h,JSON.stringify(await run(w,h,kb),null,0)); }
await b.close();
