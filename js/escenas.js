/* =====================================================================
   ESCENAS TÁCTILES — el fuego y la moto. Se juegan con el dedo sobre
   el mundo, que sigue vivo detrás (el motor acerca la cámara).
   Formas simples mientras no exista el arte de las piezas (docs/ARTE.md).
   Cada escena enseña probando una variable a la vez y devuelve un
   resultado con la forma de una opción de carta (Juego.resultadoEscena).
   Datos verificados: docs/FUENTES.md (Smokey Bear, NGK, manuales Honda).
   ===================================================================== */
const Escenas = (() => {
'use strict';
let raiz, cv, ctx, ui, W=0, H=0, dpr=1, activa=null, raf=0, alTerminar=null;
const $ = s => raiz.querySelector(s);

function montar(){
  if(raiz) return;
  raiz=document.createElement('div'); raiz.className='tactil'; raiz.setAttribute('role','dialog');
  raiz.innerHTML=`<canvas></canvas><div class="tactil-ui">
    <div class="t-cab"><strong class="t-titulo"></strong><span class="t-estado"></span></div>
    <p class="t-msg" aria-live="polite"></p><div class="t-botones"></div></div>`;
  document.body.appendChild(raiz);
  cv=raiz.querySelector('canvas'); ctx=cv.getContext('2d'); ui=raiz.querySelector('.tactil-ui');
  new ResizeObserver(medir).observe(raiz);
  cv.addEventListener('pointerdown',e=>activa&&activa.abajo&&activa.abajo(pos(e),e));
  cv.addEventListener('pointermove',e=>activa&&activa.mover&&activa.mover(pos(e),e));
  cv.addEventListener('pointerup',e=>activa&&activa.arriba&&activa.arriba(pos(e),e));
  cv.addEventListener('pointercancel',e=>activa&&activa.arriba&&activa.arriba(pos(e),e));
}
function medir(){ dpr=Math.min(2,window.devicePixelRatio||1); W=raiz.clientWidth; H=raiz.clientHeight; cv.width=W*dpr; cv.height=H*dpr; }
function roundRect(x,y,w,h,r){ ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h); }
function pos(e){ const r=cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
function msg(t){ $('.t-msg').innerHTML=t; }
function botones(lista){
  const b=$('.t-botones'); b.innerHTML='';
  lista.forEach(([txt,fn,extra])=>{ const x=document.createElement('button'); x.className='t-btn'+(extra?' '+extra:''); x.textContent=txt; x.onclick=fn; b.appendChild(x); });
}
function abrir(escena,titulo){
  montar(); medir(); activa=escena; raiz.classList.add('ver'); $('.t-titulo').textContent=titulo;
  cancelAnimationFrame(raf); let t0=performance.now();
  const bucle=t=>{ const dt=Math.min(.05,(t-t0)/1000); t0=t; if(!activa) return; raf=requestAnimationFrame(bucle); activa.paso&&activa.paso(dt); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H); activa.dibujar(); };
  raf=requestAnimationFrame(bucle);
}
function cerrar(resultado){
  activa=null; cancelAnimationFrame(raf); raiz.classList.remove('ver');
  if(typeof Motor!=='undefined'&&Motor.enfocar) Motor.enfocar(null);
  const f=alTerminar; alTerminar=null; f&&f(resultado);
}

/* ===================================================================
   EL FUEGO
   Yesca → astillas → leña. Piedras o el cuerpo contra el viento.
   Soplar suave, con ritmo, aviva; soplar fuerte con poca llama la apaga.
   =================================================================== */
const TIPOS = {
  pajonal: { nombre:'Pajonal', clase:'yesca', arde:3,  umbral:0,   calor:.5 },
  papel:   { nombre:'Papel',        clase:'yesca', arde:2,  umbral:0,   calor:.55 },
  hojas:   { nombre:'Frailejón', clase:'yesca', arde:4, umbral:0, calor:.6 },
  astillas:{ nombre:'Astillas',     clase:'astilla', arde:6, umbral:.28, calor:.42 },
  leña:    { nombre:'Leña',  clase:'leña',  arde:30, umbral:.62, calor:.34 },
  piedra:  { nombre:'Piedra',       clase:'piedra' }
};
function fuego(S, listo){
  montar(); medir();
  const w=S.mundo, techo=ZONAS[S.zona].refugio>=.5;
  const humedo = !techo && ['llovizna','granizo','niebla'].includes(w.clima);
  const viento = Math.min(1, w.viento + (ZONAS[S.zona].vista.viento||0)*.4);
  const bandeja = [
    { tipo:'pajonal', n:3, humedo },
    { tipo:'astillas', n:4 },
    { tipo:'leña', n:2+w.leña },
    { tipo:'piedra', n:4 }
  ];
  if(S.flags['yesca-seca']) bandeja.splice(1,0,{tipo:'papel', n:1});
  bandeja.splice(1,0,{tipo:'hojas', n:2});
  const E = { capas:[], piedras:[], fosforos:S.fosforos, usados:0, cubrir:false, encendido:false, H:0, aire:1,
    arrastre:null, soplo:null, soploT:0, pulsos:0, intentos:0, motivos:[], exito:false, mejor:0, leñaArde:0, hojas:false,
    llamas:[], terminado:false, t:0 };
  const cx=()=>W/2, cy=()=>H*.46, R=()=>Math.min(W,H)*.13;
  const vientoAng = -Math.PI*.1;                    // el viento llega desde la izquierda
  function protegido(){ // piedras del lado del viento, o el cuerpo
    const lado = E.piedras.filter(p=>Math.cos(Math.atan2(p.y-cy(),p.x-cx())-Math.PI-vientoAng)>.3).length;
    return E.cubrir ? 1 : Math.min(1, lado/2);
  }
  const vientoEf = () => viento*(1-protegido()*.85);
  function slot(i){ const n=bandeja.length, w2=Math.max(30,Math.min(86,(W-24)/n)); return {x:W/2+(i-(n-1)/2)*w2, y:H-176, w:w2-8, h:62}; }

  function encender(){
    if(E.terminado) return;
    if(E.fosforos<=0){ msg('No quedan fósforos.'); return; }
    E.fosforos--; E.usados++; E.intentos++;
    const primera = E.capas.find(c=>c.estado==='nueva');
    if(!primera){ msg('El fósforo arde entre tus dedos y se apaga. No había nada que prender.'); return actualizarBotones(); }
    if(Math.random() < vientoEf()*.85){ msg('El viento apaga el fósforo antes de que toque la yesca. Queda un hilo de humo.'); E.motivos.push('viento'); return actualizarBotones(); }
    if(TIPOS[primera.tipo].clase!=='yesca'){ msg(`La llama lame ${TIPOS[primera.tipo].nombre.toLowerCase()} y se apaga. Abajo de todo tiene que ir algo fino.`); E.motivos.push('grueso'); return actualizarBotones(); }
    if(primera.humedo){ msg('Humo blanco y olor a pasto mojado. La yesca no prende: estaba húmeda.'); E.motivos.push('humedo'); primera.estado='ceniza'; return actualizarBotones(); }
    // capas apretadas: demasiado material antes de prender, o leña encima de la yesca
    const nuevas=E.capas.filter(c=>c.estado==='nueva');
    const apretado = nuevas.length>7 || (nuevas[1] && TIPOS[nuevas[1].tipo].clase==='leña');
    E.aire = apretado ? .45 : 1;
    E.encendido=true; primera.estado='arde'; primera.t=0; E.H=Math.max(E.H,.22);
    msg(apretado?'Prende, pero la llama se ahoga entre tanto material. Sopla con cuidado.':'¡Prende! Una llamita azul y luego amarilla. Mantén el dedo en el fuego para soplar: suave y con ritmo.');
    actualizarBotones();
  }
  function actualizarBotones(){
    botones([
      [`Encender (${E.fosforos} fósforo${E.fosforos===1?'':'s'})`, encender, E.fosforos?'':'off'],
      [E.cubrir?'Te cubres con el cuerpo':'Cubrir con el cuerpo', ()=>{ E.cubrir=!E.cubrir; actualizarBotones(); }, E.cubrir?'on':''],
      [E.exito?'Listo':'Dejarlo así', terminar]
    ]);
  }
  function apagado(){
    E.encendido=false; E.H=0;
    const sig=E.capas.find(c=>c.estado==='nueva');
    let porque;
    if(E.soploFuerte){ porque='Soplaste fuerte y la llama, todavía pequeña, se apagó.'; E.motivos.push('soplo'); }
    else if(E.aire<1){ porque='Mucho humo y poca llama: el material estaba tan apretado que no entraba aire.'; E.motivos.push('apretado'); }
    else if(sig && TIPOS[sig.tipo].clase==='leña'){ porque='La llama lamió el leño grueso y murió: el salto desde la yesca era muy grande.'; E.motivos.push('salto'); }
    else if(!sig){ porque='Se consumió todo lo que había. Faltó algo más grueso para seguir.'; E.motivos.push('poco'); }
    else if(vientoEf()>.35){ porque='El viento se llevó el calor antes de que prendiera lo siguiente.'; E.motivos.push('viento'); }
    else porque='La llama se fue apagando sola.';
    msg(porque+(E.fosforos?' Puedes cambiar una cosa y volver a intentar.':''));
    E.soploFuerte=false; actualizarBotones();
  }
  function terminar(){
    if(E.terminado) return; E.terminado=true;
    const fuerza = E.exito ? 1 : E.encendido ? Math.min(.6,E.H) : 0;
    const leñaPuesta = E.capas.filter(c=>c.tipo==='leña').length;
    const orden = E.capas.filter(c=>c.estado!=='nueva').map(c=>TIPOS[c.tipo].clase);
    const ordenBueno = orden.indexOf('yesca')===0 && orden.indexOf('astilla')>0 && orden.indexOf('leña')>orden.indexOf('astilla');
    // las dos primeras leñas las juntaste ahí mismo; las demás salen de lo que tenías guardado
    const o = { fosforos:-E.usados, mundo:{ fuego:fuerza, leña:2-leñaPuesta } };
    if(E.hojas){ o.huella=1; o.mundo.frailejones=-1; }
    if(E.exito){
      o.fx={ calor:16, mente:6 };
      o.c = `El fuego agarra la leña y se queda. ${E.intentos>1?`Te costó ${E.intentos} intentos, pero`:'A la primera, y'} ahora el calor te llega a la cara.`;
      if(ordenBueno) o.aprende='fuego-orden';
    } else if(fuerza>0){
      o.fx={ calor:6 }; o.c='Queda una llama pequeña que no pasa de las astillas. Algo de calor, poco.';
    } else {
      o.fx={ mente:-6, calor:-3 }; o.c = E.usados ? `Gastaste ${E.usados} fósforo${E.usados>1?'s':''} y no hay fuego.` : 'Lo dejas. No hay fuego.';
    }
    o.salva='El fuego necesita combustible, oxígeno y calor. Se empieza con yesca fina y seca (pasto, hojas, ramitas), luego astillas y al final leña; se sopla suave en la base y sin ahogarlo con demasiado material.';
    o.fuente='Smokey Bear / Servicio Forestal de EE. UU., How to Build Your Campfire';
    cerrar(o);
  }

  const esc = {
    abajo(p){
      if(E.terminado) return;
      bandeja.forEach((b,i)=>{ const s=slot(i); if(b.n>0 && Math.abs(p.x-s.x)<s.w/2 && Math.abs(p.y-s.y)<s.h/2){ E.arrastre={tipo:b.tipo, i, x:p.x, y:p.y, humedo:b.humedo}; } });
      if(!E.arrastre && E.encendido && Math.hypot(p.x-cx(),p.y-cy())<R()*1.3){ E.soplo=performance.now(); }
    },
    mover(p){ if(E.arrastre){ E.arrastre.x=p.x; E.arrastre.y=p.y; } },
    arriba(p){
      if(E.soplo){ const d=(performance.now()-E.soplo)/1000; E.soplo=null; soplar(d); }
      const a=E.arrastre; if(!a) return; E.arrastre=null;
      const d=Math.hypot(p.x-cx(),p.y-cy());
      if(a.tipo==='piedra'){
        if(d<R()*2.4){ bandeja[a.i].n--; const ang=Math.atan2(p.y-cy(),p.x-cx()); E.piedras.push({x:cx()+Math.cos(ang)*R()*1.45, y:cy()+Math.sin(ang)*R()*1.45*.6});
          msg(protegido()>=1?'Las piedras cortan el viento.':'Una piedra. El viento todavía pasa.'); }
        return;
      }
      if(d<R()*1.2){
        bandeja[a.i].n--;
        E.capas.push({ tipo:a.tipo, estado:'nueva', t:0, humedo:a.humedo&&a.tipo==='pajonal', j:Math.random() });
        if(a.tipo==='hojas' && !E.hojas){ E.hojas=true; msg('Arrancas las hojas secas de un frailejón vivo. Prenden muy bien. El tronco queda pelado.'); }
        else if(a.humedo && a.tipo==='pajonal') msg('El pajonal está húmedo por {clima}.'.replace('{clima}', w.clima==='niebla'?'la niebla':w.clima));
        if(E.encendido) msg('Agregas '+TIPOS[a.tipo].nombre.toLowerCase()+' al fuego.');
      }
    },
    paso(dt){
      E.t+=dt;
      if(!E.encendido || E.terminado) return;
      let gana=0; const ve=vientoEf();
      E.capas.forEach(c=>{
        if(c.estado==='arde'){ c.t+=dt; gana+=TIPOS[c.tipo].calor*(c.humedo?.3:1); if(c.t>=TIPOS[c.tipo].arde) c.estado='ceniza'; }
      });
      // prende la siguiente capa si hay calor suficiente
      const sig=E.capas.find(c=>c.estado==='nueva');
      if(sig && E.H>=TIPOS[sig.tipo].umbral && E.capas.some(c=>c.estado==='arde')){ sig.estado='arde'; sig.t=0; }
      E.H += (gana*.55*E.aire - .16 - ve*.22) * dt;
      E.H = Math.max(0, Math.min(1, E.H));
      if(E.capas.some(c=>c.estado==='arde'&&c.tipo==='leña')){ E.leñaArde+=dt; if(E.leñaArde>2.5 && E.H>.55 && !E.exito){ E.exito=true; msg('La leña prendió. El fuego se sostiene solo.'); actualizarBotones(); } }
      E.mejor=Math.max(E.mejor,E.H);
      if(E.H<=0.01 || !E.capas.some(c=>c.estado==='arde')) apagado();
      // llamas para dibujar
      if(Math.random()<E.H*1.6) E.llamas.push({x:cx()+(Math.random()-.5)*R()*.9, y:cy()-4, v:30+Math.random()*50*E.H, t:0, s:4+E.H*12});
    },
    dibujar(){ dibujarFuego(); }
  };
  function soplar(seg){
    if(!E.encendido) return;
    if(seg>1.1 && E.H<.5){ E.soploFuerte=true; E.H=Math.max(0,E.H-.6); msg('Soplas fuerte. La llama se tumba…'); }
    else if(seg>1.1){ E.H+=.05; msg('Soplido largo: el fuego ya aguanta, pero gastas aire.'); }
    else { E.H+=.09*E.aire; E.pulsos++; if(E.pulsos===3) msg('Así: soplos cortos, en la base. El fuego respira contigo.'); }
  }
  function dibujarFuego(){
    const x=cx(), y=cy(), r=R();
    // indicador de viento
    const ve=vientoEf();
    ctx.save(); ctx.globalAlpha=.75; ctx.strokeStyle='#dfe3de'; ctx.lineWidth=2;
    for(let k=0;k<5;k++){ const yy=y-r*2.2+k*14, off=((E.t*90*(.3+viento))+k*37)%(W*.4);
      ctx.globalAlpha=.15+.5*ve; ctx.beginPath(); ctx.moveTo(10+off,yy); ctx.lineTo(10+off+40+viento*60,yy); ctx.stroke(); }
    ctx.globalAlpha=1; ctx.fillStyle='#dfe3de'; ctx.font='12px system-ui,sans-serif';
    ctx.fillText(ve>.45?'Viento fuerte →':ve>.2?'Viento →':'Protegido del viento', 12, y-r*2.45); ctx.restore();
    // suelo y piedras del círculo
    ctx.fillStyle='rgba(30,26,22,.85)'; ctx.beginPath(); ctx.ellipse(x,y+r*.25,r*1.25,r*.55,0,0,7); ctx.fill();
    for(let k=0;k<9;k++){ const a=k/9*6.283; piedra(x+Math.cos(a)*r*1.12, y+r*.25+Math.sin(a)*r*.5, 11); }
    E.piedras.forEach(p=>piedra(p.x,p.y,18));
    // capas
    E.capas.forEach((c,i)=>{ const yy=y+r*.15-i*7, col={yesca:'#c9962f',astilla:'#7a5a3a',leña:'#4a3b2a'}[TIPOS[c.tipo].clase];
      ctx.globalAlpha=c.estado==='ceniza'?.35:1; dibujarItem(c.tipo, x+(c.j-.5)*r*.5, yy, r*1.1, c.estado==='ceniza'?'#3a3530':col, c.humedo); ctx.globalAlpha=1; });
    // llamas y brasas
    if(E.encendido||E.H>0){
      const g=ctx.createRadialGradient(x,y,2,x,y,r*2.6); g.addColorStop(0,`rgba(255,170,80,${.55*E.H})`); g.addColorStop(1,'rgba(255,120,40,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*2.6,0,7); ctx.fill();
    }
    E.llamas=E.llamas.filter(l=>{ l.t+=1/60; l.y-=l.v/60; l.x+=(vientoEf()*30)/60; const k=l.t/.7; if(k>1) return false;
      ctx.fillStyle=`rgba(255,${200-140*k|0},${90-80*k|0},${(1-k)*.85})`; ctx.beginPath(); ctx.ellipse(l.x,l.y,Math.max(.1,l.s*(1-k*.5)*.55),Math.max(.1,l.s*(1-k*.3)),0,0,7); ctx.fill(); return true; });
    // barra de calor
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(W/2-80,y+r*1.05,160,6); ctx.fillStyle='#e0b25e'; ctx.fillRect(W/2-80,y+r*1.05,160*E.H,6);
    // bandeja
    bandeja.forEach((b,i)=>{ const s=slot(i);
      ctx.fillStyle='rgba(236,230,214,.12)'; ctx.strokeStyle='rgba(236,230,214,.35)'; roundRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h,10); ctx.fill(); ctx.stroke();
      ctx.globalAlpha=b.n?1:.3; dibujarItem(b.tipo,s.x,s.y-6,s.w*.75,null,b.humedo); ctx.globalAlpha=1;
      ctx.fillStyle='#ece6d6'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='center';
      ctx.fillText(TIPOS[b.tipo].nombre, s.x, s.y+s.h/2+14); if(b.humedo){ ctx.fillStyle='#9fb3c0'; ctx.fillText('húmedo', s.x, s.y+s.h/2+27); } ctx.fillText('×'+b.n, s.x+s.w/2-12, s.y-s.h/2+14); ctx.textAlign='left'; });
    if(E.arrastre){ dibujarItem(E.arrastre.tipo,E.arrastre.x,E.arrastre.y,60,null,E.arrastre.humedo); }
    $('.t-estado').textContent = E.exito?'Fuego vivo':E.encendido?'Ardiendo':'Apagado';
  }
  function piedra(x,y,s){ ctx.fillStyle='#3b3d40'; ctx.beginPath(); ctx.ellipse(x,y,s,s*.7,0,0,7); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(x-s*.2,y-s*.25,s*.5,s*.25,0,0,7); ctx.fill(); }
  function dibujarItem(tipo,x,y,ancho,color,humedo){
    ctx.save(); ctx.translate(x,y);
    if(tipo==='pajonal'){ ctx.strokeStyle=color||(humedo?'#8a7a4a':'#c9962f'); ctx.lineWidth=2; for(let k=0;k<9;k++){ ctx.beginPath(); ctx.moveTo(-ancho*.35+k*ancho*.08,6); ctx.quadraticCurveTo(0,-8,ancho*.35-k*ancho*.05,-2+k%3*3); ctx.stroke(); } }
    else if(tipo==='papel'){ ctx.fillStyle=color||'#ece6d6'; ctx.rotate(-.2); ctx.fillRect(-ancho*.22,-ancho*.16,ancho*.44,ancho*.32); ctx.fillStyle='#9a917f'; for(let k=0;k<3;k++) ctx.fillRect(-ancho*.17,-ancho*.08+k*6,ancho*.3,1.5); }
    else if(tipo==='hojas'){ ctx.fillStyle=color||'#b9bca8'; for(let k=0;k<5;k++){ ctx.save(); ctx.rotate(-.6+k*.3); ctx.beginPath(); ctx.ellipse(0,-ancho*.12,ancho*.05,ancho*.22,0,0,7); ctx.fill(); ctx.restore(); } }
    else if(tipo==='astillas'){ ctx.strokeStyle=color||'#8a6a45'; ctx.lineWidth=3; ctx.lineCap='round'; for(let k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo(-ancho*.32,-6+k*4); ctx.lineTo(ancho*.32,-2+k*3-(k%2)*6); ctx.stroke(); } }
    else if(tipo==='leña'){ ctx.fillStyle=color||'#4a3b2a'; roundRect(-ancho*.36,-ancho*.08,ancho*.72,ancho*.17,6); ctx.fill(); ctx.fillStyle='#8a6a45'; ctx.beginPath(); ctx.ellipse(ancho*.36,0,ancho*.05,ancho*.085,0,0,7); ctx.fill(); }
    else if(tipo==='piedra'){ ctx.restore(); return piedra(x,y,ancho*.25); }
    ctx.restore();
  }
  actualizarBotones();
  msg(`Arrastra la yesca, las astillas y la leña al círculo de piedras, en el orden que quieras. Las piedras sueltas sirven contra el viento. Luego enciende.`);
  if(typeof Motor!=='undefined'&&Motor.enfocar){ Motor.enfocar('fogata'); Motor.postura('soplar'); }
  alTerminar=listo; abrir(esc,'El fuego');
}

/* ===================================================================
   LA MOTO
   Una causa oculta, distinta en cada partida. Cada prueba cuesta
   tiempo. Cambiar varias cosas antes de patear impide saber cuál sirvió.
   =================================================================== */
const CAUSAS_MOTO = ['interruptor','bujia-mojada','bujia-carbon','agua-gasolina','filtro','cable'];
// posiciones en píxeles del sprite «moto» del atlas (mira a la derecha)
const PARTES = {
  interruptor:{ x:700, y:150, nombre:'Interruptor de apagado' },
  tanque:     { x:640, y:300, nombre:'Tanque' },
  capuchon:   { x:545, y:345, nombre:'Capuchón de la bujía' },
  bujia:      { x:600, y:400, nombre:'Bujía' },
  filtro:     { x:430, y:350, nombre:'Filtro de aire' },
  carburador: { x:505, y:470, nombre:'Carburador' }
};
const SALVA_MOTO = {
  interruptor:['El interruptor de apagado del manubrio, en OFF, impide que la moto arranque; es fácil golpearlo sin darse cuenta. Es lo primero que se revisa.','Manuales del propietario Honda y Polaris; guía de servicio Honda'],
  'bujia-mojada':['Una bujía mojada de gasolina no da chispa: pasa al ahogar el motor intentando arrancarlo en frío. Se saca, se seca y se vuelve a intentar.','NGK, análisis de bujías; Polaris, Wet Fouled Plug'],
  'bujia-carbon':['Una bujía cubierta de hollín negro y seco indica mezcla demasiado rica, filtro de aire obstruido o mucho uso a baja velocidad. Limpiarla puede no bastar; la solución es cambiarla y corregir la causa.','NGK, análisis de bujías; Bosch, Spark Plug Condition Identification'],
  'agua-gasolina':['El agua no se mezcla con la gasolina: se va al fondo y es lo primero que llega al carburador. Se drena por el tornillo de la cuba.','Manuales Honda (drenaje de la cuba del carburador)'],
  filtro:['Un filtro de aire obstruido o empapado deja entrar poco aire y la mezcla queda demasiado rica: la moto se ahoga.','NGK, análisis de bujías; Bosch, Spark Plug Condition Identification'],
  cable:['Si el capuchón de la bujía no está bien puesto, la chispa no llega o salta por fuera, y la moto no arranca o falla.','NGK, análisis de bujías (fugas de chispa en el capuchón)']
};
let imgAtlas=null;
function moto(S, listo){
  montar(); medir();
  if(!S.moto) S.moto={ causa:CAUSAS_MOTO[Math.floor(Math.random()*CAUSAS_MOTO.length)], arreglado:false, bujiaFuera:false, bujiaLimpia:false, vio:{} };
  const M=S.moto, tiene=o=>S.objetos.includes(o);
  const E={ acciones:0, cambios:[], patadas:0, sel:null, log:[], arranco:false, aprendio:false, terminado:false, t:0 };
  const MAX=8;
  if(!imgAtlas){ imgAtlas=new Image(); imgAtlas.src='arte/atlas.png'; }
  function gastar(){ E.acciones++; if(E.acciones>=MAX){ anotar('Se te fue la luz trabajando en la moto.'); setTimeout(terminar,900); } }
  function anotar(t){ E.log.unshift(t); msg(E.log.slice(0,2).join('<br><span class="t-viejo">')+(E.log.length>1?'</span>':'')); }
  function cambio(id){ E.cambios.push(id); }
  function opciones(parte){
    const c=M.causa, op=[];
    if(parte==='interruptor'){
      op.push(['Mirar',()=>{ gastar(); M.vio.interruptor=true; anotar(c==='interruptor'&&!M.arreglado?'El interruptor rojo del manubrio está en OFF. Debió golpearse cuando la moto cayó en el barro.':'El interruptor está en RUN.'); }]);
      if(c==='interruptor' && M.vio.interruptor && !M.arreglado) op.push(['Ponerlo en RUN',()=>{ gastar(); M.arreglado=true; cambio('interruptor'); anotar('Clic. RUN.'); }]);
    }
    if(parte==='tanque') op.push(['Mirar',()=>{ gastar(); anotar('Lo mueves: la gasolina chapotea. Tiene más de medio tanque y la llave de paso está abierta.'); }]);
    if(parte==='capuchon'){
      op.push(['Mirar',()=>{ gastar(); M.vio.capuchon=true; anotar(c==='cable'&&!M.arreglado?'El capuchón de la bujía está flojo: se mueve con el dedo, no está calzado.':'El capuchón está firme, bien calzado.'); }]);
      if(c==='cable' && M.vio.capuchon && !M.arreglado) op.push(['Calzarlo hasta que haga clic',()=>{ gastar(); M.arreglado=true; cambio('capuchon'); anotar('Empujas hasta oír el clic.'); }]);
    }
    if(parte==='bujia'){
      if(!M.bujiaFuera){
        op.push(['Sacarla', ()=>{ if(!tiene('llave-bujia')){ anotar('Sin llave de bujía no sale. Con la navaja solo raspas la rosca.'); return; }
          gastar(); M.bujiaFuera=true; M.vio.bujia=true;
          anotar(c==='bujia-mojada'&&!M.arreglado?'La punta sale empapada y huele fuerte a gasolina.'
               : (c==='bujia-carbon'||c==='filtro')&&!M.arreglado?'La punta está negra, cubierta de hollín seco como polvo.'
               : 'La punta está seca, de color café claro.'); }]);
      } else {
        if(c==='bujia-mojada' && !M.arreglado) op.push(['Secarla y esperar',()=>{ gastar(); gastar(); M.arreglado=true; cambio('secar'); anotar('La secas con la camiseta y la dejas al aire un rato largo para que se evapore la gasolina del cilindro.'); }]);
        if((c==='bujia-carbon'||c==='filtro') && !M.bujiaLimpia) op.push(['Rasparla con la navaja',()=>{ if(!tiene('navaja')){ anotar('No tienes con qué rasparla.'); return; } gastar(); M.bujiaLimpia=true; cambio('raspar');
          if(c==='bujia-carbon' && Math.random()<.4){ M.arreglado=true; } anotar('Raspas el hollín hasta ver el metal. Queda mejor, no perfecta.'); }]);
        if(tiene('pieza')) op.push(['Poner la bujía nueva',()=>{ gastar(); cambio('pieza'); if(c==='bujia-carbon'||c==='bujia-mojada') M.arreglado=true; S.objetos=S.objetos.filter(o=>o!=='pieza'); anotar('Enroscas la bujía nueva con cuidado de no forzar la rosca.'); }]);
        op.push(['Volver a ponerla',()=>{ gastar(); M.bujiaFuera=false; anotar('La enroscas y calzas el capuchón.'); }]);
      }
    }
    if(parte==='filtro'){
      op.push(['Abrir la caja',()=>{ gastar(); M.vio.filtro=true; anotar(c==='filtro'&&!M.arreglado?'Adentro hay agua y barro: la esponja del filtro está empapada. Por ahí no entra aire.':'La esponja está sucia de polvo, pero seca.'); }]);
      if(c==='filtro' && M.vio.filtro && !M.arreglado) op.push(['Escurrir y secar el filtro',()=>{ gastar(); gastar(); M.arreglado=true; cambio('filtro'); anotar('Lo escurres, lo exprimes en la camiseta y lo dejas al viento.'); }]);
    }
    if(parte==='carburador'){
      op.push(['Abrir el tornillo de drenaje',()=>{ gastar(); M.vio.carburador=true;
        if(c==='agua-gasolina' && !M.arreglado){ M.arreglado=true; cambio('drenar'); anotar('Sale gasolina al jarro… y al fondo se juntan unas gotas transparentes que no se mezclan. Agua. Dejas correr hasta que sale limpia.'); }
        else anotar('Sale solo gasolina, limpia. Cierras el tornillo.'); }]);
    }
    return op;
  }
  function patear(){
    if(E.terminado) return;
    if(M.bujiaFuera){ anotar('La bujía está afuera. Así no va a prender.'); return; }
    gastar(); E.patadas++;
    if(M.arreglado){
      E.arranco=true;
      const fue=E.cambios.length;
      E.aprendio = fue===1;
      anotar(fue===1?'¡Tose, se ahoga, y arranca! Sabes exactamente qué fue.'
           : fue>1?'¡Arranca! Pero cambiaste varias cosas antes de probar: no sabes cuál de ellas fue.'
           : '¡Arranca!');
      setTimeout(terminar,1400);
    } else {
      anotar(['Patada. Nada.','Patada. Un ruido seco y nada.','Te duele la rodilla. Nada.'][E.patadas%3]);
      if(M.causa==='bujia-mojada' && E.patadas>2) anotar('Huele cada vez más a gasolina.');
      E.cambios=[];
    }
    E.patear=0.5;
  }
  function terminar(){
    if(E.terminado) return; E.terminado=true;
    const o={ fx:{ cuerpo:-3*E.patadas }, tiempo:Math.max(1,Math.ceil(E.acciones/4)) };
    if(E.arranco){
      o.final='moto'; o.c='La moto arranca.';
      if(E.aprendio) o.aprende='moto-'+M.causa;
      const sv=SALVA_MOTO[M.causa]; o.salva=sv[0]; o.fuente=sv[1];
    } else {
      o.fx.mente=-4;
      o.flag='moto-revisar';
      if((M.causa==='bujia-carbon') && M.vio.bujia){ o.flag=['moto-revisar','moto-sin-pieza']; o.c='La bujía está negra de hollín. Rasparla no alcanza: hace falta una nueva.'; }
      else o.c=E.log.length?'Dejas la moto como está. Algo más sabes de ella.':'La miras un rato y la dejas.';
    }
    cerrar(o);
  }
  const esc={
    abajo(p){
      const g=geom(); let mejor=null, dm=1e9;
      for(const k in PARTES){ const q=aPantalla(g,PARTES[k]); const d=Math.hypot(p.x-q.x,p.y-q.y); if(d<34&&d<dm){ dm=d; mejor=k; } }
      E.sel=mejor; menu();
    },
    paso(dt){ E.t+=dt; if(E.patear>0) E.patear-=dt; },
    dibujar(){
      const g=geom();
      ctx.save(); if(E.patear>0) ctx.translate((Math.random()-.5)*6,(Math.random()-.5)*3);
      if(imgAtlas.complete && ATLAS.moto){ const [sx,sy,sw,sh]=ATLAS.moto; ctx.drawImage(imgAtlas,sx,sy,sw,sh,g.x,g.y,g.w,g.h); }
      ctx.restore();
      for(const k in PARTES){ const q=aPantalla(g,PARTES[k]); const vista=M.vio[k]||(k==='tanque'&&E.log.length);
        ctx.strokeStyle=E.sel===k?'#e0b25e':'rgba(236,230,214,.8)'; ctx.lineWidth=E.sel===k?3:2;
        ctx.fillStyle=E.sel===k?'rgba(224,178,94,.25)':'rgba(20,28,32,.35)';
        ctx.beginPath(); ctx.arc(q.x,q.y,13+Math.sin(E.t*3+q.x)*1.5,0,7); ctx.fill(); ctx.stroke();
        if(vista){ ctx.fillStyle='#e0b25e'; ctx.beginPath(); ctx.arc(q.x+10,q.y-10,3.5,0,7); ctx.fill(); }
        if(E.sel===k){ ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; const tw=ctx.measureText(PARTES[k].nombre).width+12;
          ctx.fillStyle='rgba(20,28,32,.85)'; roundRect(q.x-tw/2,q.y-42,tw,20,6); ctx.fill(); ctx.fillStyle='#e0b25e'; ctx.fillText(PARTES[k].nombre,q.x,q.y-28); ctx.textAlign='left'; } }
      // tiempo
      ctx.fillStyle='#ece6d6'; ctx.font='12px system-ui,sans-serif'; ctx.fillText('Tiempo',12,g.y-14);
      for(let k=0;k<MAX;k++){ ctx.fillStyle=k<E.acciones?'#e0b25e':'rgba(236,230,214,.25)'; ctx.fillRect(62+k*14,g.y-24,10,10); }
      $('.t-estado').textContent=E.arranco?'¡Arrancó!':`Patadas: ${E.patadas}`;
    }
  };
  function geom(){ const [ , , sw,sh]=ATLAS.moto; const w=Math.min(W*.96, 640), h=w*sh/sw; return {x:(W-w)/2, y:H*.16, w, h, k:w/sw}; }
  function aPantalla(g,p){ return {x:g.x+p.x*g.k, y:g.y+p.y*g.k}; }
  function menu(){
    const base=[['Patear el arranque',patear],['Dejarla',terminar]];
    if(!E.sel){ botones(base); return; }
    botones([...opciones(E.sel).map(([t,f])=>[PARTES[E.sel].nombre+': '+t,()=>{ if(E.terminado) return; f(); menu(); }]), ...base]);
  }
  menu();
  msg(`Toca una parte de la moto para revisarla. Cada cosa que haces cuesta tiempo. ${tiene('llave-bujia')?'Tienes llave de bujía.':'No tienes llave de bujía.'}${tiene('pieza')?' Tienes una bujía nueva.':''}`);
  if(typeof Motor!=='undefined'&&Motor.enfocar){ Motor.enfocar('moto'); Motor.postura('reparar'); }
  alTerminar=listo; abrir(esc,'La moto');
}

return { fuego, moto };
})();
