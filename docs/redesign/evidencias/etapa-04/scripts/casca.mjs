import {chromium,abrir} from './lib.mjs';
import fs from 'fs';
const vps=(process.argv[2]||'320x568,360x740,390x844,430x932,844x390,390x664,375x548,320x460,844x340,768x1024').split(',');
const paginas=['resumo','pericias','combate','habilidades','rituais','inventario','biografia','agente'];
const b=await chromium.launch();
const out=[];
for (const v of vps){
  const [w,h]=v.split('x').map(Number);
  const {p}=await abrir(b,w,h);
  const r={vp:v, paginas:{}};
  for (const pg of paginas){
    await p.evaluate(x=>OP.uiPaginas.ir(x,{rolar:true,anunciar:false}),pg);
    await p.waitForTimeout(120);
    await p.evaluate(()=>window.scrollTo(0,400));
    await p.waitForTimeout(80);
    const m=await p.evaluate(()=>{
      const R=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,b:r.bottom,r:r.right}};
      const vis=e=>e&&e.getClientRects().length>0;
      const o={};
      o.overflow=document.documentElement.scrollWidth-window.innerWidth;
      const tr=document.querySelector('.trilho'), ix=document.querySelector('.indice');
      o.trilho=R(tr); o.indice=R(ix);
      o.cabecalho=(Math.abs(o.trilho.y-o.indice.y)<2)?Math.max(o.trilho.h,o.indice.h):o.trilho.h+o.indice.h;
      o.cabPct=+(o.cabecalho/innerHeight*100).toFixed(1);
      o.vitais=[...document.querySelectorAll('.trilho .vital__topo')].map(e=>{const r=R(e);return {y:r.y,h:r.h,w:r.w,ok:r.h>=44&&r.y>=0&&r.b<=innerHeight}});
      o.botoes=[...document.querySelectorAll('.trilho .vital__botao')].filter(vis).map(R).map(r=>({w:Math.round(r.w),h:Math.round(r.h)}));
      const bt=[...document.querySelectorAll('.trilho .vital__botao')].filter(vis).map(R);
      o.gapBotoes=bt.length>1?Math.min(...bt.slice(1).map((r,i)=>Math.abs(r.x-bt[i].r)).filter(g=>g<40)):null;
      o.abas=[...ix.querySelectorAll('[role=tab]')].filter(vis).map(e=>({h:Math.round(R(e).h)}));
      const at=ix.querySelector('[aria-selected=true]'); const fa=ix.querySelector('.abas-paginas');
      const ra=R(at), rf=R(fa); o.abaAtivaNaVista=ra.x>=rf.x-1&&ra.r<=rf.r+1; o.abaAtiva=at.id;
      o.camadas=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return (cs.position==='sticky'||cs.position==='fixed')&&vis(e)&&!e.closest('dialog')&&R(e).y<5&&R(e).h>0&&R(e).w>100}).map(e=>e.className.toString().split(' ')[0]||e.tagName);
      const nav=document.getElementById('nav-base'); const nr=R(nav);
      o.nav={x:nr.x,y:nr.y,w:nr.w,h:nr.h};
      const it=[...nav.querySelectorAll('.nav-base__item')].filter(vis).map(R);
      o.navItens=it.length; o.navMin=Math.min(...it.map(r=>Math.min(r.w,r.h)));
      o.navGap=it.length>1?Math.min(...it.slice(1).map((r,i)=>Math.min(Math.abs(r.x-it[i].r),Math.abs(r.y-it[i].b)))):null;
      o.navRotulos=[...nav.querySelectorAll('.nav-base__item')].filter(vis).map(e=>e.querySelector('.nav-base__rotulo').textContent+':'+Math.round(parseFloat(getComputedStyle(e.querySelector('.nav-base__rotulo')).fontSize)));
      const fx=R(document.getElementById('faixa-avisos')); o.faixa={y:fx.y,h:fx.h,b:fx.b,x:fx.x,w:fx.w};
      o.spb=getComputedStyle(document.documentElement).scrollPaddingBottom; o.spt=getComputedStyle(document.documentElement).scrollPaddingTop;
      o.baseTopo=Math.min(fx.y, nr.y>innerHeight/2?nr.y:1e9);
      o.livrePct=+(((o.baseTopo>1e8?innerHeight:o.baseTopo)-o.cabecalho)/innerHeight*100).toFixed(1);
      o.texMenor12=[...document.querySelectorAll('.nav-base *, .trilho *, .indice *, .linha-identidade *, .faixa-avisos *')].filter(e=>vis(e)&&e.children.length===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,12));
      o.dock=!!document.getElementById('dock-indice')||document.querySelectorAll('[data-pagina-delta]').length;
      return o;
    });
    r.paginas[pg]=m;
  }
  r.errs=p.__errs.filter(e=>!/404/.test(e));
  out.push(r);
  await p.context().close();
}
fs.writeFileSync('casca.json',JSON.stringify(out,null,1));
for (const r of out){
  const pg=r.paginas;
  const ps=Object.values(pg);
  const f=ps[0];
  console.log(r.vp, 'ovf', Math.max(...ps.map(x=>x.overflow)), 'cab', f.cabecalho, f.cabPct+'%', 'livre', Math.min(...ps.map(x=>x.livrePct))+'%',
   'camadas', [...new Set(ps.map(x=>x.camadas.join('+')))].join('|'),
   'vitaisOk', ps.every(x=>x.vitais.length===3&&x.vitais.every(v=>v.ok)),
   'btn', JSON.stringify(f.botoes.slice(0,2)), 'gap', f.gapBotoes,
   'abas', Math.min(...f.abas.map(a=>a.h)), 'ativaVista', ps.every(x=>x.abaAtivaNaVista),
   'nav', f.navItens, Math.round(f.navMin), f.navGap, 'faixa', JSON.stringify(f.faixa), 'spb', f.spb, 'dock', f.dock, 'txt<12', JSON.stringify(f.texMenor12), r.errs.join(';'));
}
await b.close();
