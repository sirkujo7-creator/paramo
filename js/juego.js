/* =====================================================================
   JUEGO — ciclo del día, selección de cartas, efectos, finales.
   No dibuja: entrega a index.html lo que hay que mostrar y al motor la
   configuración de la escena.
   ===================================================================== */
const Juego = (() => {
'use strict';
const BARRAS = ['cuerpo','agua','calor','mente'];
const clamp = v => Math.max(0, Math.min(100, v));
let S = null;

function nuevo(){
  S = { cuerpo:60, agua:35, calor:45, mente:65, dia:1, m:0, zona:'turbera',
        flags:{}, huella:0, usadas:{}, hoy:[], carta:null, fin:null, mundo:Mundo.nuevo() };
  return S;
}

/* ---------- condiciones declarativas ---------- */
function cumple(req){
  if(!req) return true;
  for(const k in req){
    const v=req[k];
    if(k==='flag' && !S.flags[v]) return false;
    if(k==='sinFlag' && S.flags[v]) return false;
    if(k.endsWith('Max') && BARRAS.includes(k.slice(0,-3)) && S[k.slice(0,-3)]>v) return false;
    if(k.endsWith('Min') && BARRAS.includes(k.slice(0,-3)) && S[k.slice(0,-3)]<v) return false;
    if(k==='clima' && !v.includes(S.mundo.clima)) return false;
    if(k==='diaMin' && S.dia<v) return false;
  }
  return true;
}
function disponible(c){
  if(!(c.zonas.includes('*')||c.zonas.includes(S.zona))) return false;
  if(c.momentos && !c.momentos.includes(S.m)) return false;
  if(c.unaVez && S.usadas[c.id]) return false;
  if(S.hoy.includes(c.id)) return false;
  return cumple(c.requiere);
}

/* ---------- selección ---------- */
function elegirCarta(){
  const lista=CARTAS.filter(disponible);
  if(!lista.length) return null;
  const pesos=lista.map(c=>c.peso||1);
  let r=Math.random()*pesos.reduce((a,b)=>a+b,0);
  for(let i=0;i<lista.length;i++){ r-=pesos[i]; if(r<=0) return lista[i]; }
  return lista[lista.length-1];
}
// prepara la carta del momento actual; null si el día terminó
function siguiente(){
  if(S.fin) return null;
  while(S.m<=4){
    const c=elegirCarta();
    if(c){ S.carta=c.id; return c; }
    S.m++;
  }
  S.carta=null; return null;
}
const carta = () => CARTAS.find(c=>c.id===S.carta) || null;

/* ---------- aplicar una decisión ---------- */
function elegir(lado){
  const c=carta(); if(!c) return null;
  const o=c[lado];
  const antes={}; BARRAS.forEach(k=>antes[k]=S[k]);
  for(const k in (o.fx||{})) S[k]=clamp(S[k]+o.fx[k]);
  if(o.flag) S.flags[o.flag]=true;
  if(o.huella) S.huella+=o.huella;
  for(const k in (o.mundo||{})) S.mundo[k]=(S.mundo[k]||0)+o.mundo[k];
  if(o.ir && ZONAS[o.ir]) S.zona=o.ir;
  S.usadas[c.id]=true; S.hoy.push(c.id);
  S.carta=null; S.m++;
  return { c:o.c, fx:o.fx||{}, salva:c.salva, fuente:c.fuente, antes };
}

/* ---------- lo que se muestra ---------- */
function vista(){
  const c=carta(), z=ZONAS[S.zona];
  const cfg=Object.assign({}, z.vista, Mundo.vista(S.mundo), c?c.escena:{}, { desnudos:S.huella });
  if(!c){ // noche sin carta: fuego si lo armaste
    Object.assign(cfg, S.flags.fuego ? {postura:'sentado', fuego:1, fogata:true} : {postura:'pie', viento:.35, rafagas:.3, rachas:true});
  }
  return { cfg, m:Math.min(S.m,4), lugar: c ? z.lugar : (S.flags.fuego?'Noche junto al fuego':'Noche en el páramo') };
}

return { nuevo, siguiente, carta, elegir, vista, cumple, get S(){ return S; }, BARRAS };
})();
