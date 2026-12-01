import {chromium,abrir,semente} from './lib.mjs';
const b=await chromium.launch();
const out={};
// 1 gaveta Rolagens
{
  const {p}=await abrir(b,390,844);
  const r={};
  await p.click('#nav-base-rolagens'); await p.waitForTimeout(300);
  r.abriuNav=await p.evaluate(()=>{const d=document.getElementById('dialogo-rolagens');return d.open&&d.contains(document.getElementById('pagina-rolagens'))&&document.querySelectorAll('#pagina-rolagens').length===1&&document.getElementById('nav-base-rolagens').getAttribute('aria-expanded')});
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  r.fechouEsc=await p.evaluate(()=>({aberto:document.getElementById('dialogo-rolagens').open, devolvido:document.getElementById('paginas').contains(document.getElementById('pagina-rolagens')), foco:document.activeElement.id, exp:document.getElementById('nav-base-rolagens').getAttribute('aria-expanded')}));
  await p.evaluate(()=>{document.activeElement.blur(); document.body.focus();});
  await p.keyboard.press('9'); await p.waitForTimeout(300);
  r.tecla9=await p.evaluate(()=>document.getElementById('dialogo-rolagens').open);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(()=>{document.querySelector('[data-rolar-atributo="agi"]').click();}); await p.waitForTimeout(300);
  r.histVisivel=await p.evaluate(()=>{const e=document.getElementById('rr-detalhes');const rc=e.getBoundingClientRect();return {txt:e.textContent,h:rc.height,w:rc.width}});
  await p.click('#rr-detalhes'); await p.waitForTimeout(300);
  r.hist=await p.evaluate(()=>document.getElementById('dialogo-rolagens').open);
  // tab/ foco preso
  await p.evaluate(()=>{});
  const focos=[]; for(let i=0;i<40;i++){await p.keyboard.press('Tab'); focos.push(await p.evaluate(()=>!!document.activeElement.closest('#dialogo-rolagens')));}
  r.focoPreso=focos.every(Boolean);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  r.errs=p.__errs.filter(e=>!/404/.test(e));
  out.gaveta=r; await p.context().close();
}
// 2 avisos
async function avisos(w,h){
  const {p}=await abrir(b,w,h);
  await p.evaluate(()=>{document.querySelector('[data-rolar-atributo="agi"]').click();}); await p.waitForTimeout(300);
  const res=[];
  for (const pagina of ['resumo','pericias','inventario']){
    await p.evaluate(x=>OP.uiPaginas.ir(x,{anunciar:false}),pagina); await p.waitForTimeout(150);
    for (const pos of [0,0.5,1]){
      await p.evaluate(f=>{const m=document.documentElement.scrollHeight-innerHeight; window.scrollTo(0,m*f);},pos); await p.waitForTimeout(120);
      const snap=()=>p.evaluate(()=>{
        const f=document.getElementById('faixa-avisos'); const fr=f.getBoundingClientRect();
        const ctrls=[...document.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(e=>e.getClientRects().length&&!e.closest('dialog')&&!e.disabled);
        const set=[];
        for(const e of ctrls){const r=e.getBoundingClientRect(); if(r.width<1||r.height<1)continue; const cx=r.left+r.width/2, cy=r.top+r.height/2; if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)continue; const hit=document.elementFromPoint(cx,cy); if(hit&&(hit===e||e.contains(hit))) set.push((e.id||e.className||e.tagName)+'@'+Math.round(cx)+','+Math.round(cy));}
        const dentro=set.filter(s=>true);
        const av=document.querySelector('.aviso-app:not([data-saindo="sim"])'); const ar=av?av.getBoundingClientRect():null;
        // controles da faixa visíveis mas cobertos
        const cobertos=ctrls.filter(e=>f.contains(e)&&!e.closest('.aviso-app')&&e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !(hit===e||e.contains(hit));}).map(e=>e.id||e.className);
        return {set, faixa:{y:fr.y,h:fr.height}, aviso:ar?{y:ar.y,b:ar.bottom,x:ar.x,r:ar.right}:null, cobertos, fx:{y:fr.y,b:fr.bottom,x:fr.x,r:fr.right}};
      });
      const antes=await snap();
      await p.evaluate(()=>OP.uiApp.aviso('ok','Ficha "Rafael Moura" removida.',{acao:{rotulo:'Desfazer',fazer(){}}})); await p.waitForTimeout(450);
      const durante=await snap();
      const fora=(a,b)=>a.filter(x=>!b.includes(x));
      const semFaixa=s=>s.filter(x=>{const y=+x.split(',')[1]; return true;});
      // ignora controles da própria faixa (resultado some por hidden)
      const faixaY=antes.faixa.y;
      const so=s=>s.filter(x=>+x.split('@')[1].split(',')[1]<faixaY-1 || +x.split('@')[1].split(',')[1]>faixaY+antes.faixa.h+1);
      const perdidos=fora(so(antes.set),so(durante.set));
      res.push({pagina,pos,perdidos,contido: durante.aviso? (durante.aviso.y>=durante.fx.y-1&&durante.aviso.b<=durante.fx.b+1&&durante.aviso.x>=durante.fx.x-1&&durante.aviso.r<=durante.fx.r+1):null, dFaixa:Math.abs(durante.faixa.y-antes.faixa.y)+Math.abs(durante.faixa.h-antes.faixa.h), cobertos:durante.cobertos});
      await p.evaluate(()=>{document.querySelectorAll('.aviso-app__fechar').forEach(b=>b.click());}); await p.waitForTimeout(350);
    }
  }
  await p.context().close();
  return res;
}
for (const [w,h] of [[320,568],[390,844],[844,390],[768,1024]]) {
  const r=await avisos(w,h);
  out['avisos '+w+'x'+h]={perdidos:r.flatMap(x=>x.perdidos), todosContidos:r.every(x=>x.contido), dFaixa:Math.max(...r.map(x=>x.dFaixa)), cobertos:r.flatMap(x=>x.cobertos)};
}
console.log(JSON.stringify(out,null,1));
await b.close();
