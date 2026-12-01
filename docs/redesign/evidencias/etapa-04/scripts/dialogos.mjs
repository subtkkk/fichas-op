import {chromium,abrir} from './lib.mjs';
import fs from 'fs';
const [w,h]=[+process.argv[2]||390,+process.argv[3]||844];
const tag=process.argv[4]||'d';
const ids=['dialogo-vital','dialogo-confirmar','dialogo-defesa','dialogo-rd','dialogo-patente','dialogo-carga','dialogo-descanso','dialogo-acoes-ficha','dialogo-rolagens','dialogo-paginas','dialogo-editar-atributos','dialogo-editar-pericias','dialogo-livro','dialogo-regras','dialogo-fontes','dialogo-aparencia','dialogo-sobre','dialogo-compartilhar','dialogo-ajuda','dialogo-conta'];
const b=await chromium.launch(); const {p}=await abrir(b,w,h);
const res=[];
for (const id of ids){
  const info=await p.evaluate(async (id)=>{
    const d=document.getElementById(id); if(!d) return {id,erro:'sem'};
    if(id==='dialogo-rolagens'){ OP.uiPaginas.ir('rolagens'); }
    else if(id==='dialogo-vital'){ document.querySelector('[data-abrir-vital="pe"]').click(); }
    else if(id==='dialogo-acoes-ficha'){ document.getElementById('botao-acoes-ficha').click(); }
    else if(id==='dialogo-paginas'){ document.getElementById('nav-base-ir-para').click(); }
    else if(id==='dialogo-aparencia'){ OP.uiAparencia.abrirAparencia(); }
    else if(id==='dialogo-patente'){ OP.uiPaginas.ir('inventario',{rolar:false,anunciar:false}); document.getElementById('inv-patente-abrir').click(); }
    else if(id==='dialogo-carga'){ OP.uiPaginas.ir('inventario',{rolar:false,anunciar:false}); document.getElementById('inv-carga-abrir').click(); }
    else if(id==='dialogo-descanso'){ document.getElementById('botao-descansar').click(); }
    else if(id==='dialogo-regras'){ document.getElementById('botao-regras-opcionais').click(); }
    else if(id==='dialogo-defesa'){ document.querySelector('[data-abrir-defesa="defesa"]').click(); }
    else if(id==='dialogo-rd'){ document.querySelector('[data-abrir-rd]').click(); }
    else if(id==='dialogo-editar-atributos'){ document.getElementById('botao-editar-atributos').click(); }
    else if(id==='dialogo-editar-pericias'){ document.getElementById('botao-editar-pericias').click(); }
    else if(id==='dialogo-sobre'){ document.getElementById('botao-sobre').click(); }
    else if(id==='dialogo-fontes'){ document.getElementById('botao-fontes').click(); }
    else if(id==='dialogo-compartilhar'){ document.getElementById('botao-compartilhar').click(); }
    else if(id==='dialogo-ajuda'){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'?',bubbles:true})); }
    else if(id==='dialogo-confirmar'){ d.showModal(); }
    else { OP.ui.abrirDialogo(d,null); }
    await new Promise(r=>setTimeout(r,450));
    if(!d.open){ try{ OP.ui.abrirDialogo(d,null);}catch(e){} await new Promise(r=>setTimeout(r,400)); }
    const r=d.getBoundingClientRect();
    const fechar=d.querySelector('[data-fechar-dialogo],[data-fechar-vital],.botao-icone[aria-label^="Fechar"]');
    const fr=fechar?fechar.getBoundingClientRect():null;
    const o={id,open:d.open,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),b:Math.round(r.bottom),fechar:fr?{x:Math.round(fr.x),y:Math.round(fr.y),w:Math.round(fr.width),h:Math.round(fr.height),visivel:fr.top>=r.top-1&&fr.bottom<=r.bottom+1&&fr.right<=innerWidth+1&&fr.height>0}:null,radius:getComputedStyle(d).borderRadius, ovf:document.documentElement.scrollWidth-innerWidth};
    return o;
  },id);
  await p.screenshot({path:`dlg-${tag}-${id}.png`});
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
  await p.waitForTimeout(150);
  res.push(info);
}
for(const r of res) console.log(JSON.stringify(r));
console.log(p.__errs.filter(e=>!/404/.test(e)).join('\n'));
fs.writeFileSync(`dlg-${tag}.json`,JSON.stringify(res,null,1));
await b.close();
