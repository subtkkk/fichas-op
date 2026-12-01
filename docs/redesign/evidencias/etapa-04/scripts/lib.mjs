import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/home/user/fichas-op/docs/redesign/tools/x.mjs');
export const { chromium } = require('playwright');
const FX='/home/user/fichas-op/docs/redesign/fixtures/';
export function fx(n){return JSON.parse(fs.readFileSync(FX+'ficha-'+n+'.json','utf8'));}
export function semente(){
  const ordem=['combatente','ocultista','especialista','nova']; const f={}; ordem.forEach(k=>f[k]=fx(k));
  const it={op_prefs:JSON.stringify({tema:'escuro',som:'nao'})};
  ordem.forEach(k=>{it['op_f_'+f[k].ficha.id]=JSON.stringify(f[k].ficha);});
  it.op_idx_v2=JSON.stringify({versao:2,atualId:f.combatente.ficha.id,fichas:ordem.map(k=>f[k].indice)});
  return {it, id:f.combatente.ficha.id};
}
export async function abrir(browser,w,h,opts={}){
  const touch = opts.touch ?? (w<=900);
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
  const {it,id}=semente();
  await ctx.addInitScript(([it])=>{ if(!sessionStorage.__s){ for(const k in it) localStorage.setItem(k,it[k]); sessionStorage.__s='1';} },[it]);
  const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://127.0.0.1:8765/'+(opts.rota===undefined?'#/ficha/'+id:opts.rota));
  await p.waitForTimeout(600);
  p.__errs=errs; p.__id=id;
  return {ctx,p};
}
