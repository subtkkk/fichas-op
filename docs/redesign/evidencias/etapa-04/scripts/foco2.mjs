import {chromium,abrir} from './lib.mjs';
const b=await chromium.launch();
for (const [w,h] of [[390,844],[320,568],[844,390],[768,1024]]) {
  const {p}=await abrir(b,w,h);
  const viol=[]; let n=0;
  for (const pg of ['resumo','pericias','combate','habilidades','rituais','inventario','biografia','agente']) {
    await p.evaluate(x=>OP.uiPaginas.ir(x,{anunciar:false}),pg); await p.waitForTimeout(100);
    await p.evaluate(()=>{window.scrollTo(0,0); document.getElementById('paginas')?.focus?.(); document.activeElement.blur();});
    // foco inicial: depois das abas
    await p.evaluate(()=>{const e=document.querySelector('#pagina-'+OP.uiPaginas.atual()); });
    for (let i=0;i<45;i++){
      await p.keyboard.press('Tab'); await p.waitForTimeout(60);
      const r=await p.evaluate(()=>{const e=document.activeElement; if(!e||e===document.body)return null; if(e.closest('.trilho,.indice,.nav-base,.faixa-avisos,dialog,.linha-identidade,.pular,.pular-ficha'))return {skip:true}; const r=e.getBoundingClientRect(); const tr=document.querySelector('.trilho').getBoundingClientRect(), ix=document.querySelector('.indice').getBoundingClientRect(); const fx=document.getElementById('faixa-avisos').getBoundingClientRect(); const nv=document.getElementById('nav-base').getBoundingClientRect();
        const topoCab=Math.max(tr.bottom,ix.bottom); const stuck=getComputedStyle(document.querySelector('.indice')).position==='sticky' && ix.top<=1; const baseTopo=Math.min(fx.top, nv.top>innerHeight/2?nv.top:1e9);
        return {id:e.id||e.className||e.tagName, top:r.top, bottom:r.bottom, topoCab, stuck, baseTopo, sob: r.height>0 && ((stuck&&r.top<topoCab-1)||(r.bottom>baseTopo+1&&r.top<innerHeight))};});
      if(r&&!r.skip){n++; if(r.sob) viol.push(pg+':'+r.id+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+' cab'+r.topoCab+' base'+r.baseTopo);}
    }
  }
  console.log(w,h,'focos',n,'sob camada',viol.length, viol.slice(0,6));
  await p.context().close();
}
await b.close();
