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

/* ---------------- arte pintado: atlas, fondos y piezas quemadas ---------------- */
const IMG={};
function imagen(ruta){ if(!IMG[ruta]){ const im=new Image(); im.src=ruta; IMG[ruta]=im; } return IMG[ruta]; }
const atlas=()=>imagen('arte/'+ATLAS_PAGINAS[0]);
const cargada=im=>im.complete&&im.naturalWidth>0;
// dibuja un recorte del atlas en (x, y) con el ancho dado; ancla [u, v] dentro de la pieza
function pieza(n,x,y,ancho,o={}){
  const a=atlas(), r=ATLAS[n]; if(!r||!cargada(a)) return 0;
  const sw=r[2]-12, sh=r[3]-12, alto=ancho*sh/sw, an=o.ancla||[.5,.5];
  ctx.save(); ctx.globalAlpha*=(o.alfa??1); ctx.translate(x,y); if(o.rot) ctx.rotate(o.rot); if(o.espejo) ctx.scale(-1,1);
  ctx.drawImage(o.img||a, o.img?0:r[0]+6, o.img?0:r[1]+6, sw, sh, -ancho*an[0], -alto*an[1], ancho, alto);
  ctx.restore(); return alto;
}
// versión carbonizada de una pieza (se calcula una vez)
const CARBON={};
function carbon(n){
  if(CARBON[n]) return CARBON[n];
  const a=atlas(), r=ATLAS[n]; if(!r||!cargada(a)) return null;
  const c=document.createElement('canvas'); c.width=r[2]-12; c.height=r[3]-12; const g=c.getContext('2d');
  g.drawImage(a,r[0]+6,r[1]+6,c.width,c.height,0,0,c.width,c.height);
  try{ const d=g.getImageData(0,0,c.width,c.height), p=d.data;
    for(let i=0;i<p.length;i+=4){ const l=(p[i]+p[i+1]+p[i+2])/3; p[i]=l*.28+18; p[i+1]=l*.22+12; p[i+2]=l*.2+10; }
    g.putImageData(d,0,0); }catch(e){ return null; }
  return CARBON[n]=c;
}
// versión de una pieza ajustada a la luz del fondo donde se pone: mismo brillo y saturación
// de la zona, reflejos comprimidos y más oscura abajo (luz difusa desde arriba). Se calcula una vez.
const AJUSTADA={};
function medirZona(img,x,y,w,h){
  const c=document.createElement('canvas'); c.width=16; c.height=16; const g=c.getContext('2d');
  g.drawImage(img,x,y,w,h,0,0,16,16); const p=g.getImageData(0,0,16,16).data; let l=0,sa=0,n=0;
  for(let i=0;i<p.length;i+=4){ const mx=Math.max(p[i],p[i+1],p[i+2]), mn=Math.min(p[i],p[i+1],p[i+2]); l+=(p[i]*.3+p[i+1]*.59+p[i+2]*.11); sa+=mx?(mx-mn)/mx:0; n++; }
  return { l:l/n, s:sa/n };
}
function ajustada(n,zona){
  const clave=n+'|'+(zona?Math.round(zona.l)+','+zona.s.toFixed(2):'');
  if(AJUSTADA[clave]!==undefined) return AJUSTADA[clave];
  const a=atlas(), r=ATLAS[n]; if(!r||!cargada(a)||!zona) return null;
  const c=document.createElement('canvas'); c.width=r[2]-12; c.height=r[3]-12; const g=c.getContext('2d');
  g.drawImage(a,r[0]+6,r[1]+6,c.width,c.height,0,0,c.width,c.height);
  try{
    const d=g.getImageData(0,0,c.width,c.height), p=d.data; let l=0,sa=0,k=0;
    for(let i=0;i<p.length;i+=4){ if(p[i+3]<200) continue; const mx=Math.max(p[i],p[i+1],p[i+2]), mn=Math.min(p[i],p[i+1],p[i+2]); l+=p[i]*.3+p[i+1]*.59+p[i+2]*.11; sa+=mx?(mx-mn)/mx:0; k++; }
    l/=k||1; sa/=k||1;
    const fl=Math.min(1.1,Math.max(.78,1+(zona.l/l-1)*.6)), fs=Math.min(1.05,Math.max(.86,1+(zona.s/Math.max(.05,sa)-1)*.5));
    for(let y=0;y<c.height;y++){ const sombra=1-.22*Math.pow(y/c.height,1.4);
      for(let x=0;x<c.width;x++){ const i=(y*c.width+x)*4; if(!p[i+3]) continue;
        let R=p[i],G=p[i+1],B=p[i+2]; const L=R*.3+G*.59+B*.11;
        R=L+(R-L)*fs; G=L+(G-L)*fs; B=L+(B-L)*fs;                       // saturación de la zona
        const f=fl*sombra, comp=v=>{ v*=f; return v>200?200+(v-200)*.45:v; };   // brillo y reflejos comprimidos
        p[i]=comp(R); p[i+1]=comp(G); p[i+2]=comp(B); } }
    g.putImageData(d,0,0);
  }catch(e){ return AJUSTADA[clave]=null; }
  return AJUSTADA[clave]=c;
}
// sombra de contacto: asienta la pieza en el suelo
function sombraContacto(x,y,ancho,fuerza=.5){
  const g=ctx.createRadialGradient(x,y,0,x,y,ancho*.5);
  g.addColorStop(0,`rgba(20,14,10,${fuerza})`); g.addColorStop(1,'rgba(20,14,10,0)');
  ctx.save(); ctx.fillStyle=g; ctx.translate(x,y); ctx.scale(1,.32); ctx.beginPath(); ctx.arc(0,0,ancho*.5,0,7); ctx.fill(); ctx.restore();
}
// tinte de la hora sobre el primer plano (el fuego se suma después y lo ilumina)
const TINTE_HORA=['rgb(150,150,190)','rgb(255,255,255)','rgb(255,255,250)','rgb(255,205,170)','rgb(70,82,120)'];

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
  // el fondo pintado cubre la pantalla; la mancha de ceniza (565, 680 en la imagen) queda a 44 % del alto
  const FONDO='arte/capas/cerca-fogata.png', BW=1122, BH=1402, CENIZA=[565,680];
  imagen(FONDO); atlas();
  const geo=()=>{ const s=Math.max(W/BW,H/BH); let ox=(W-BW*s)/2, oy=H*.44-CENIZA[1]*s; oy=Math.min(0,Math.max(H-BH*s,oy)); return {s,ox,oy}; };
  const cx=()=>{ const g=geo(); return g.ox+CENIZA[0]*g.s; }, cy=()=>{ const g=geo(); return g.oy+CENIZA[1]*g.s; };
  const anillo=()=>Math.min(W*.86, BW*geo().s*.5), R=()=>anillo()*.3;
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
    E.fosforos--; E.usados++; E.intentos++; E.cerilla={t:0};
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
        if(d<R()*3.2){ bandeja[a.i].n--; const ang=Math.atan2(p.y-cy(),p.x-cx()); E.piedras.push({x:cx()+Math.cos(ang)*R()*1.75, y:cy()+Math.sin(ang)*R()*1.05+R()*.15, n:'piedra'+(1+E.piedras.length%4)});
          msg(protegido()>=1?'Las piedras cortan el viento.':'Una piedra. El viento todavía pasa.'); }
        return;
      }
      if(d<R()*1.2){
        bandeja[a.i].n--;
        const k=E.capas.length; E.capas.push({ tipo:a.tipo, estado:'nueva', t:0, humedo:a.humedo&&a.tipo==='pajonal', j:Math.random(),
          dx:(Math.random()-.5)*.7, dy:(Math.random()-.5)*.35-k*.05, rot:(Math.random()-.5)*(a.tipo==='leña'?1.2:.6), leño:1+k%3 });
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
  const SPRITE={ pajonal:h=>h?'pajonalHumedo':'pajonalSeco', papel:()=>'papel', hojas:()=>'hojasFrailejon', astillas:()=>'astillas', leña:(h,k)=>'leño'+(k||1), piedra:()=>'piedra2' };
  const ANCHO={ pajonal:1.15, papel:.6, hojas:1.0, astillas:1.05, leña:1.15, piedra:.6 };
  let humo=[];
  function dibujarFuego(){
    const x=cx(), y=cy(), r=R(), g=geo(), fondo=imagen(FONDO), A=anillo();
    // fondo pintado y luz de la hora
    if(cargada(fondo)) ctx.drawImage(fondo,g.ox,g.oy,BW*g.s,BH*g.s); else { ctx.fillStyle='#2a241e'; ctx.fillRect(0,0,W,H); }
    // círculo de piedras: vacío con ceniza vieja; si el fuego agarró, leña ardiendo
    const zona = cargada(fondo) ? (E.zona||(E.zona=medirZona(fondo,CENIZA[0]-300,CENIZA[1]-260,600,520))) : null;
    const nf=E.exito?'fogataMedia':'fogataCeniza';
    sombraContacto(x,y+A*.12,A*1.05,.55);
    pieza(nf,x,y,A,{ancla:[.5,.55],img:ajustada(nf,zona)||undefined});
    // piedras puestas contra el viento
    E.piedras.forEach(p=>{ sombraContacto(p.x,p.y+r*.12,r*.95,.5); pieza(p.n,p.x,p.y,r*.85,{ancla:[.5,.7],img:ajustada(p.n,zona)||undefined}); });
    // lo que armaste, en el orden en que lo pusiste; lo que arde se carboniza
    const desvanece = E.exito ? Math.max(0,1-E.leñaArde/3) : 1;
    E.capas.forEach(c=>{
      const n=SPRITE[c.tipo](c.humedo,c.leño), px=x+c.dx*r, py=y+c.dy*r, an=r*ANCHO[c.tipo];
      const q = c.estado==='ceniza' ? 1 : c.estado==='arde' ? Math.min(1,c.t/TIPOS[c.tipo].arde) : 0;
      if(q<1){ sombraContacto(px,py+an*.12,an*.9,.4*desvanece); pieza(n,px,py,an,{rot:c.rot,alfa:(1-q*.85)*desvanece,img:ajustada(n,zona)||undefined}); }
      const cb=carbon(n); if(cb&&q>0) pieza(n,px,py,an,{rot:c.rot,alfa:q*desvanece,img:cb});
    });
    // luz de la hora sobre todo lo pintado (el fuego se suma después y lo ilumina)
    ctx.save(); ctx.globalCompositeOperation='multiply'; ctx.fillStyle=TINTE_HORA[Math.min(4,S.m)]; ctx.fillRect(0,0,W,H); ctx.restore();
    // humo: blanco y espeso si la yesca está húmeda o el fuego se ahoga
    const humea = !E.exito && ((E.encendido && (E.aire<1 || E.capas.some(c=>c.humedo&&c.estado!=='nueva'))) || (E.H>0 && E.H<.25));
    if((E.encendido||E.exito) && Math.random()<(humea?.35:.12)) humo.push({x:x+(Math.random()-.5)*r*.6, y:y-r*.2, t:0, s:r*.25});
    humo=humo.filter(h=>{ h.t+=1/60; h.y-=r*.012; h.x+=vientoEf()*r*.02+Math.sin(h.t*2)*.3; h.s+=r*.006; if(h.t>4) return false;
      ctx.fillStyle=`rgba(${humea?225:150},${humea?225:148},${humea?222:145},${(1-h.t/4)*(humea?.28:.08)})`; ctx.beginPath(); ctx.arc(h.x,h.y,h.s,0,7); ctx.fill(); return true; });
    // luz del fuego: ilumina el suelo, las piedras y lo que está cerca
    const luz=Math.max(E.H, E.exito?.75:0)*(.85+.15*Math.sin(E.t*23)*Math.sin(E.t*7.3)+.05*Math.random());
    if(luz>.01){ ctx.save(); ctx.globalCompositeOperation='lighter';
      const gl=ctx.createRadialGradient(x,y-r*.3,r*.2,x,y-r*.3,r*4.5); gl.addColorStop(0,`rgba(255,140,50,${.34*luz})`); gl.addColorStop(.4,`rgba(220,100,35,${.14*luz})`); gl.addColorStop(1,'rgba(200,80,30,0)');
      ctx.fillStyle=gl; ctx.fillRect(0,0,W,H); ctx.restore(); }
    // llamas: lenguas que suben, se tuercen con el viento y se apagan
    if(E.encendido || E.exito){
      const n=E.exito?2:1; for(let k=0;k<n;k++) if(Math.random()<Math.max(E.H,E.exito?.8:0)*1.2)
        E.llamas.push({x:x+(Math.random()-.5)*r*(E.exito?.9:.55), y:y-r*.05, v:r*(.7+Math.random()*.8)*(.5+Math.max(E.H,.5)), t:0, s:r*(.09+Math.random()*.11)*(.6+E.H)});
    }
    ctx.save(); ctx.globalCompositeOperation='lighter';
    E.llamas=E.llamas.filter(l=>{ l.t+=1/60; const k=l.t/.75; if(k>1) return false;
      l.y-=l.v/60; l.x+=(vientoEf()*r*.9+Math.sin(l.t*14+l.v)*r*.25)/60;
      const al=Math.max(.1,l.s*(1-k*.6)), gr=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,al*1.6);
      gr.addColorStop(0,`rgba(255,${210-100*k|0},${110-90*k|0},${(1-k)*.42})`); gr.addColorStop(.55,`rgba(240,${110-60*k|0},25,${(1-k)*.2})`); gr.addColorStop(1,'rgba(180,50,15,0)');
      ctx.fillStyle=gr; ctx.beginPath(); ctx.ellipse(l.x,l.y-al*.6,al*.55,al*2.1,Math.sin(l.t*9+l.v)*.15,0,7); ctx.fill(); return true; });
    ctx.restore();
    // la mano con el fósforo, al encender
    if(E.cerilla){ const c=E.cerilla; c.t+=1/60; const k=Math.min(1,c.t/.45), sal=Math.max(0,(c.t-.9)/.35);
      if(sal>=1) E.cerilla=null; else {
        const hx=W*.92+(x+r*.55-W*.92)*k, hy=H*.82+(y-r*.1-H*.82)*k, an=r*2.2;
        pieza('manoFosforo',hx,hy,an,{ancla:[.86,.06],alfa:1-sal});
        ctx.save(); ctx.globalCompositeOperation='lighter'; const fl=ctx.createRadialGradient(hx,hy,0,hx,hy,r*.35);
        fl.addColorStop(0,`rgba(255,220,140,${.9*(1-sal)})`); fl.addColorStop(1,'rgba(255,120,40,0)'); ctx.fillStyle=fl; ctx.beginPath(); ctx.arc(hx,hy,r*.35,0,7); ctx.fill(); ctx.restore(); } }
    // viento
    const ve=vientoEf();
    ctx.save(); ctx.strokeStyle='rgba(236,240,236,.6)'; ctx.lineWidth=1.5;
    for(let k=0;k<5;k++){ const yy=H*.2+k*16, off=((E.t*110*(.3+viento))+k*53)%(W*.9);
      ctx.globalAlpha=.08+.45*ve; ctx.beginPath(); ctx.moveTo(off-40,yy); ctx.lineTo(off+20+viento*50,yy+3); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle='rgba(20,24,26,.65)'; roundRect(10,H*.2-22,150,18,6); ctx.fill();
    ctx.fillStyle='#ece6d6'; ctx.font='12px system-ui,sans-serif'; ctx.fillText(ve>.45?'Viento fuerte →':ve>.2?'Viento →':'Protegido del viento',18,H*.2-9);
    // calor de la fogata
    ctx.fillStyle='rgba(0,0,0,.45)'; roundRect(W/2-82,y+A*.42,164,8,4); ctx.fill();
    ctx.fillStyle='#e0b25e'; roundRect(W/2-82,y+A*.42,164*Math.max(E.H,E.exito?1:0),8,4); ctx.fill();
    // bandeja con los materiales
    const s0=slot(0); ctx.fillStyle='rgba(20,24,26,.72)'; roundRect(8,s0.y-s0.h/2-10,W-16,s0.h+48,14); ctx.fill();
    bandeja.forEach((b,i)=>{ const s=slot(i);
      ctx.globalAlpha=b.n?1:.3; pieza(SPRITE[b.tipo](b.humedo,1),s.x,s.y,s.w*.92); ctx.globalAlpha=1;
      ctx.fillStyle='#ece6d6'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='center';
      ctx.fillText(TIPOS[b.tipo].nombre, s.x, s.y+s.h/2+14); if(b.humedo){ ctx.fillStyle='#9fb3c0'; ctx.fillText('húmedo', s.x, s.y+s.h/2+27); }
      ctx.fillStyle='#e0b25e'; ctx.fillText('×'+b.n, s.x+s.w/2-8, s.y-s.h/2+4); ctx.textAlign='left'; });
    if(E.arrastre){ const a=E.arrastre; pieza(SPRITE[a.tipo](a.humedo,1),a.x,a.y,r*ANCHO[a.tipo]); }
    $('.t-estado').textContent = E.exito?'Fuego vivo':E.encendido?'Ardiendo':'Apagado';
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
  if(!imgAtlas){ imgAtlas=new Image(); imgAtlas.src='arte/'+ATLAS_PAGINAS[0]; }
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

/* ===================================================================
   BUSCAR Y FABRICAR (js/datos/recetas.js, docs/MINIJUEGOS.md)
   =================================================================== */
// materiales sin arte todavía: formas simples (docs/ARTE.md los pedirá)
const SPRITE_MAT={ pajonal:'pajonalSeco', piedra:'piedra2', hojarasca:'hojasFrailejon' };
function material(m,x,y,ancho,o={}){
  if(!(ancho>0)) return 0;
  if(SPRITE_MAT[m] && ATLAS[SPRITE_MAT[m]]) return pieza(SPRITE_MAT[m],x,y,ancho,o);
  ctx.save(); ctx.translate(x,y); if(o.rot) ctx.rotate(o.rot); ctx.globalAlpha*=(o.alfa??1); const a=ancho;
  if(m==='palo'){ ctx.strokeStyle='#5b4330'; ctx.lineWidth=a*.09; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-a*.45,a*.05); ctx.quadraticCurveTo(0,-a*.06,a*.45,0); ctx.stroke(); ctx.strokeStyle='#7a5a3d'; ctx.lineWidth=a*.03; ctx.stroke(); }
  else if(m==='tela'){ ctx.fillStyle='#5f6467'; ctx.beginPath(); ctx.moveTo(-a*.4,-a*.12); ctx.lineTo(a*.38,-a*.16); ctx.lineTo(a*.42,a*.1); ctx.lineTo(-a*.36,a*.14); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=1.5; for(let k=-2;k<=2;k++){ ctx.beginPath(); ctx.moveTo(k*a*.12,-a*.12); ctx.lineTo(k*a*.12+a*.04,a*.12); ctx.stroke(); } }
  else if(m==='carbon'){ ctx.fillStyle='#1c1a19'; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.ellipse((k%3-1)*a*.22,(k<3?-1:1)*a*.08,a*.13,a*.09,k,0,7); ctx.fill(); } }
  else if(m==='arena'){ const g=ctx.createRadialGradient(0,0,0,0,0,a*.4); g.addColorStop(0,'#b9a27a'); g.addColorStop(1,'rgba(150,130,95,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(0,0,a*.45,a*.2,0,0,7); ctx.fill(); }
  else if(m==='botella'){ ctx.fillStyle='rgba(190,215,220,.55)'; ctx.strokeStyle='rgba(230,240,240,.8)'; ctx.lineWidth=1.5; roundRect(-a*.13,-a*.35,a*.26,a*.62,a*.06); ctx.fill(); ctx.stroke(); ctx.fillRect(-a*.05,-a*.47,a*.1,a*.13); }
  else if(m==='alambre'){ ctx.strokeStyle='#8a8f93'; ctx.lineWidth=2; ctx.beginPath(); for(let k=0;k<3;k++) ctx.ellipse(0,0,a*(.28-k*.05),a*(.16-k*.03),k*.4,0,7); ctx.stroke(); }
  else if(m==='cuerda'){ ctx.strokeStyle='#a08a5e'; ctx.lineWidth=3; ctx.beginPath(); for(let k=0;k<3;k++) ctx.ellipse(0,0,a*(.28-k*.05),a*(.16-k*.03),k*.6,0,7); ctx.stroke(); }
  ctx.restore();
}
const NOMBRE_MAT=m=>MATERIALES[m]?MATERIALES[m].nombre:m;
const dedos=S=>Math.max(0,Math.min(1,(36-S.calor)/16));        // frío en las manos: 0 bien, 1 torpe

/* ---------- BUSCAR: tocar el suelo del paisaje ---------- */
function buscar(S, listo){
  montar(); medir(); raiz.classList.add('transparente');
  const zona=S.zona, tabla=Object.entries(MATERIALES).map(([m,d])=>[m,(d.zonas[zona]||0)+((S.mundo.cenizas||{})[zona]&&d.fogata?d.fogata:0)]).filter(([,p])=>p>0);
  const E={ toques:0, max:6, hallados:{}, marcas:[], fx:{cuerpo:0}, flags:[], huella:0, t:0, fin:false };
  const frio=dedos(S);
  // se busca sobre la vista del páramo (el recuadro de la escena), no sobre el resto de la pantalla
  const caja=()=>{ const e=document.getElementById('escena'); const r=e?e.getBoundingClientRect():{left:0,top:H*.2,width:W,height:H*.5}; return {x:r.left,y:r.top+r.height*.45,w:r.width,h:r.height*.55,top:r.top,alto:r.height}; };
  function tocar(p){
    const c=caja();
    if(E.fin || E.toques>=E.max || p.x<c.x || p.x>c.x+c.w || p.y<c.y || p.y>c.y+c.h) return;
    E.toques++;
    let txt, m=null;
    if(Math.random()<frio*.35) txt='Tus dedos no sienten nada. Tocas y no sabes qué tocas.';
    else if(Math.random()<.08){ if(zona==='laguna'){ txt='Metes la mano en el agua helada hasta el codo.'; E.flags.push('mojado'); } else { txt='El pajonal te corta la mano.'; E.fx.cuerpo-=2; } }
    else if(Math.random()<.1 && ['turbera','laguna','frailejonal'].includes(zona)){ txt='Un caminito de hierba aplastada y bolitas de excremento: por aquí pasan conejos.'; E.flags.push('rastro-conejo'); }
    else { const tot=tabla.reduce((a,[,p])=>a+p,0)+.6; let r=Math.random()*tot;
      for(const [mm,pp] of tabla){ r-=pp; if(r<=0){ m=mm; break; } }
      if(m){ E.hallados[m]=(E.hallados[m]||0)+1; txt=`Encuentras ${NOMBRE_MAT(m)}.`; if(MATERIALES[m].huella){ E.huella+=MATERIALES[m].huella; txt+=' La arrancas de un frailejón vivo.'; } }
      else txt='Nada que sirva.'; }
    E.marcas.push({x:p.x,y:p.y,t:0,m}); msg(txt); estado();
    if(E.toques>=E.max) setTimeout(terminar,900);
  }
  function estado(){ $('.t-estado').textContent=`Búsquedas: ${E.max-E.toques}`; }
  function terminar(){ if(E.fin) return; E.fin=true; raiz.classList.remove('transparente'); cerrar({ hallados:E.hallados, fx:E.fx, flags:E.flags, huella:E.huella }); }
  const esc={ abajo:tocar, paso(dt){ E.t+=dt; }, dibujar(){
    const c=caja(); ctx.fillStyle='rgba(14,19,23,.86)';                     // oscurece todo menos la vista del páramo
    ctx.fillRect(0,0,W,c.top); ctx.fillRect(0,c.top+c.alto,W,H-c.top-c.alto);
    ctx.strokeStyle='rgba(224,178,94,.5)'; ctx.setLineDash([6,6]); ctx.strokeRect(c.x+6,c.y,c.w-12,c.h-6); ctx.setLineDash([]);
    E.marcas.forEach(k=>{ k.t+=1/60; const a=Math.max(0,1-k.t/2.2);
      ctx.strokeStyle=`rgba(236,230,214,${a*.8})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(k.x,k.y,10+k.t*22,0,7); ctx.stroke();
      if(k.m){ material(k.m,k.x,k.y-18-k.t*14,58,{alfa:Math.min(1,a*1.5)}); } });
  } };
  botones([['Terminar de buscar',terminar]]);
  msg(`Toca el suelo donde quieras buscar. Tienes ${E.max} intentos antes de que se vaya el momento.${frio>.4?' Tienes los dedos tan fríos que cuesta sentir lo que tocas.':''}`);
  if(typeof Motor!=='undefined'&&Motor.enfocar){ Motor.enfocar([200,410,1.7]); Motor.postura('agachado'); }
  alTerminar=listo; abrir(esc,'Buscar'); estado();
}

/* ---------- FABRICAR: un minijuego por receta ---------- */
function fabricar(S, receta, piezas, listo){
  montar(); medir();
  const r=RECETAS.find(x=>x.id===receta), frio=dedos(S), FONDO='arte/capas/cerca-fogata.png'; imagen(FONDO);
  const E={ t:0, fin:false, usados:{}, calidad:0, arr:null };
  const tiembla=()=>frio>0?(Math.random()-.5)*frio*28:0;
  const usa=(m,n=1)=>{ E.usados[m]=(E.usados[m]||0)+n; };
  const tengo=m=>(piezas[m]||0)-(E.usados[m]||0);
  function fondo(){ const f=imagen(FONDO); if(cargada(f)){ const s=Math.max(W/1122,H/1402); ctx.drawImage(f,(W-1122*s)/2,(H-1402*s)/2,1122*s,1402*s); }
    ctx.fillStyle='rgba(10,12,14,.35)'; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.globalCompositeOperation='multiply'; ctx.fillStyle=TINTE_HORA[Math.min(4,S.m)]; ctx.fillRect(0,0,W,H); ctx.restore(); }
  function bandeja(lista){ const n=lista.length, w2=Math.min(90,(W-24)/n), y=H-170;
    ctx.fillStyle='rgba(20,24,26,.75)'; roundRect(8,y-40,W-16,92,14); ctx.fill();
    lista.forEach((m,i)=>{ const x=W/2+(i-(n-1)/2)*w2; ctx.globalAlpha=tengo(m)>0?1:.3; material(m,x,y,w2*.8); ctx.globalAlpha=1;
      ctx.fillStyle='#ece6d6'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(NOMBRE_MAT(m).split(' ')[0],x,y+38); ctx.fillStyle='#e0b25e'; ctx.fillText('×'+tengo(m),x+w2*.32,y-26); ctx.textAlign='left'; });
    return lista.map((m,i)=>({m,x:W/2+(i-(n-1)/2)*w2,y,w:w2})); }
  function tomarDe(slots,p){ const s=slots.find(s=>Math.abs(p.x-s.x)<s.w/2&&Math.abs(p.y-s.y)<40&&tengo(s.m)>0); if(s) E.arr={m:s.m,x:p.x,y:p.y}; }
  function terminar(){ if(E.fin) return; E.fin=true; cerrar({ calidad:E.calidad, usados:E.usados, receta:r.id }); }
  let esc, slots=[];
  const comun={ mover(p){ if(E.arr){ E.arr.x=p.x; E.arr.y=p.y; } }, paso(dt){ E.t+=dt; } };

  if(r.juego==='capas'){        // cama: capas de pajonal sobre el lecho
    const lecho=()=>({x:W/2,y:H*.48,rx:W*.36,ry:H*.12}); const capas=[];
    esc={...comun, abajo(p){ tomarDe(slots,p); }, arriba(p){ const a=E.arr; E.arr=null; if(!a) return; const l=lecho();
        if(((p.x-l.x)/l.rx)**2+((p.y-l.y)/l.ry)**2<1.2){ usa(a.m); capas.push({x:p.x+tiembla(),y:p.y+tiembla(),rot:(Math.random()-.5)*.8});
          E.calidad=Math.min(1,capas.length/4); msg(capas.length<4?`Capa ${capas.length}. Todavía sientes el frío del suelo a través.`:'Un colchón de un palmo. Al acostarte, el frío ya no sube.'); estado(); } },
      dibujar(){ fondo(); const l=lecho(); ctx.fillStyle='rgba(30,22,16,.35)'; ctx.beginPath(); ctx.ellipse(l.x,l.y,l.rx,l.ry,0,0,7); ctx.fill();
        capas.forEach((c,i)=>material('pajonal',c.x,c.y-i*2,W*.3,{rot:c.rot}));
        slots=bandeja(['pajonal']); if(E.arr) material(E.arr.m,E.arr.x,E.arr.y,W*.25); } };
    msg('Arrastra el pajonal sobre el lecho, capa por capa. Mientras más grueso, menos frío sube del suelo.');
  }
  else if(r.juego==='muro'){    // corta-viento: piedras del lado del viento
    const ang=-Math.PI+(Math.random()-.5)*.8, c=()=>({x:W/2,y:H*.5}); const puestas=[];
    const cubre=()=>puestas.filter(q=>Math.cos(Math.atan2(q.y-c().y,q.x-c().x)-ang)>.5).length;
    esc={...comun, abajo(p){ tomarDe(slots,p); }, arriba(p){ const a=E.arr; E.arr=null; if(!a) return;
        if(Math.hypot(p.x-c().x,p.y-c().y)<W*.42){ usa(a.m); puestas.push({x:p.x+tiembla(),y:p.y+tiembla()}); E.calidad=Math.min(1,cubre()/3);
          msg(E.calidad>=1?'El muro corta el viento. Detrás, el aire está quieto.':cubre()?'Esa piedra ayuda. El viento todavía entra.':'Esa piedra no tapa nada: el viento viene del otro lado.'); estado(); } },
      dibujar(){ fondo(); const o=c();
        ctx.strokeStyle='rgba(236,240,236,.7)'; ctx.lineWidth=2; for(let k=0;k<6;k++){ const d=((E.t*120+k*60)%(W*.6)), px=o.x+Math.cos(ang)*(W*.55-d), py=o.y+Math.sin(ang)*(W*.55-d)+(k-3)*14;
          ctx.globalAlpha=.6; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px-Math.cos(ang)*26,py-Math.sin(ang)*26); ctx.stroke(); } ctx.globalAlpha=1;
        ctx.fillStyle='rgba(184,50,42,.9)'; ctx.beginPath(); ctx.arc(o.x,o.y,9,0,7); ctx.fill(); ctx.fillStyle='#ece6d6'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('donde duermes',o.x,o.y+24); ctx.textAlign='left';
        puestas.forEach((q,i)=>{ sombraContacto(q.x,q.y+8,W*.14,.45); pieza('piedra'+(1+i%4),q.x,q.y,W*.13,{ancla:[.5,.7]}); });
        slots=bandeja(['piedra']); if(E.arr) material('piedra',E.arr.x,E.arr.y,W*.12); } };
    msg('Las rayas muestran de dónde llega el viento. Arrastra las piedras para hacer un muro de ese lado.');
  }
  else if(r.juego==='orden'){   // filtro: capas dentro de la botella cortada, de abajo hacia arriba
    const capas=[], b=()=>({x:W/2,y:H*.47,w:W*.26,h:H*.34}); let probado=null;
    esc={...comun, abajo(p){ tomarDe(slots,p); }, arriba(p){ const a=E.arr; E.arr=null; if(!a||probado) return; const o=b();
        if(Math.abs(p.x-o.x)<o.w*.8 && Math.abs(p.y-o.y)<o.h*.6 && capas.length<3){ usa(a.m); capas.push(a.m); msg(`Pones ${NOMBRE_MAT(a.m)}.`); estado(); } },
      dibujar(){ fondo(); const o=b();
        ctx.fillStyle='rgba(190,215,220,.22)'; ctx.strokeStyle='rgba(230,240,240,.8)'; ctx.lineWidth=2; roundRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h,12); ctx.fill(); ctx.stroke();
        ctx.fillRect(o.x-o.w*.12,o.y+o.h/2,o.w*.24,o.h*.08);   // pico, boca abajo
        capas.forEach((m,i)=>{ const yy=o.y+o.h/2-o.h*.14-i*o.h*.22; ctx.save(); ctx.beginPath(); ctx.rect(o.x-o.w/2+3,yy-o.h*.11,o.w-6,o.h*.22); ctx.clip();
          ctx.fillStyle={tela:'#5f6467',carbon:'#1f1c1a',arena:'#b49d74'}[m]||'#666'; ctx.fillRect(o.x-o.w/2,yy-o.h*.11,o.w,o.h*.22); ctx.restore(); });
        if(probado){ const k=Math.min(1,(E.t-probado.t)/1.5); ctx.fillStyle=probado.color; ctx.globalAlpha=k; ctx.beginPath(); ctx.ellipse(o.x,o.y+o.h/2+o.h*.2,o.w*.35,o.h*.06,0,0,7); ctx.fill(); ctx.globalAlpha=1; }
        slots=bandeja(['tela','carbon','arena']); if(E.arr) material(E.arr.m,E.arr.x,E.arr.y,W*.2); } };
    const probar=()=>{ if(probado) return terminar(); if(capas.length<3) return msg('Faltan capas.');
      const [abajo,medio,arriba]=capas;
      if(abajo!=='tela'){ E.calidad=0; probado={t:E.t,color:'rgba(60,50,40,.9)'}; msg('El agua arrastra la arena y el carbón por el pico. Abajo de todo tenía que ir la tela.'); }
      else if(medio==='carbon'&&arriba==='arena'){ E.calidad=1; probado={t:E.t,color:'rgba(170,200,215,.85)'}; msg('Gota a gota, sale clara. Clara no es lo mismo que limpia: igual hay que hervirla.'); }
      else { E.calidad=.5; probado={t:E.t,color:'rgba(120,120,115,.85)'}; msg('Sale, pero gris: el carbón suelto arriba se va con el agua. Sirve a medias.'); }
      botones([['Listo',terminar]]); };
    botones([['Echar agua',probar],['Dejarlo',terminar]]);
    msg('La botella está cortada y boca abajo, con el pico hacia abajo. Pon tres capas, de abajo hacia arriba.');
    esc.sinBotones=true;
  }
  else if(r.juego==='nudo'){    // lazo: apretar el nudo en el momento justo, tres veces
    let aciertos=0, fallos=0; const zona=()=>.22-frio*.12;
    esc={...comun, abajo(){ const pos=(E.t*.9)%1, ok=Math.abs(pos-.5)<zona()/2;
        if(ok){ aciertos++; msg(aciertos<3?`Vuelta ${aciertos}. El alambre muerde los dedos.`:'El nudo corre suave y la estaca queda firme.'); } else { fallos++; msg('Se te zafa la vuelta.'+(frio>.4?' Los dedos no te obedecen.':'')); }
        E.calidad=aciertos>=3?1:0; if(aciertos>=3||fallos>=3) setTimeout(terminar,800); estado(); },
      dibujar(){ fondo(); const x=W/2,y=H*.45,R=W*.28, pos=(E.t*.9)%1, z=zona();
        ctx.lineWidth=10; ctx.strokeStyle='rgba(236,230,214,.2)'; ctx.beginPath(); ctx.arc(x,y,R,0,7); ctx.stroke();
        ctx.strokeStyle='rgba(224,178,94,.8)'; ctx.beginPath(); ctx.arc(x,y,R,Math.PI*2*(.5-z/2)-Math.PI/2,Math.PI*2*(.5+z/2)-Math.PI/2); ctx.stroke();
        const a=Math.PI*2*pos-Math.PI/2; ctx.fillStyle='#ece6d6'; ctx.beginPath(); ctx.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,9,0,7); ctx.fill();
        material(tengo('alambre')>0||E.usados.alambre?'alambre':'cuerda',x,y,R*1.1); } };
    msg('Toca cuando la marca pase por la zona dorada para cerrar cada vuelta del nudo. Tres vueltas.');
    usa(piezas.alambre?'alambre':'cuerda'); usa('palo');
  }
  else if(r.juego==='entablillar'){ // tablillas: palos a los lados, atar arriba y abajo, sin apretar de más
    const pierna=()=>({x:W/2,y:H*.2,w:W*.16,h:H*.5}); let palos=0, atados=0, tension=0, apretando=false, entumecido=false;
    esc={...comun,
      abajo(p){ if(palos<2) return tomarDe(slots,p); const o=pierna(); const ty=[o.y+o.h*.22,o.y+o.h*.86][atados];
        if(atados<2 && Math.abs(p.y-ty)<36){ apretando=true; tension=0; } },
      arriba(p){ const a=E.arr; E.arr=null;
        if(a){ const o=pierna(); if(Math.abs(p.x-o.x)<o.w*1.6 && p.y>o.y && p.y<o.y+o.h){ usa('palo'); palos++; msg(palos<2?'Un palo a un lado.':'Dos palos, de arriba de la rodilla hasta el pie. Ahora ata: mantén el dedo en cada equis para apretar.'); } return; }
        if(apretando){ apretando=false; usa('tela',atados?0:1);
          if(tension>.85){ entumecido=true; msg('Los dedos del pie se ponen blancos y hormiguean: está muy apretado. Afloja y vuelve a atar.'); }
          else if(tension<.35) msg('Queda flojo: el palo se mueve. Vuelve a atar.');
          else { atados++; msg(atados<2?'Atado arriba, firme. Ahora abajo.':'Firme, sin cortar la sangre. El tobillo ya no se dobla.'); if(atados>=2){ E.calidad=entumecido?.7:1; setTimeout(terminar,1000); } } estado(); } },
      paso(dt){ E.t+=dt; if(apretando) tension=Math.min(1.1,tension+dt*.45*(1+frio)); },
      dibujar(){ fondo(); const o=pierna();
        ctx.fillStyle='#2e2b29'; roundRect(o.x-o.w/2,o.y,o.w,o.h*.82,o.w*.4); ctx.fill();               // pierna
        ctx.fillStyle='#4a3b2c'; roundRect(o.x-o.w*.55,o.y+o.h*.8,o.w*1.4,o.h*.16,o.w*.3); ctx.fill();   // bota
        ctx.fillStyle='rgba(184,80,60,.35)'; ctx.beginPath(); ctx.arc(o.x,o.y+o.h*.74,o.w*.38,0,7); ctx.fill(); // tobillo hinchado
        for(let k=0;k<palos;k++) material('palo',o.x+(k?1:-1)*o.w*.62,o.y+o.h*.5,o.h*.95,{rot:Math.PI/2});
        if(palos>=2) [o.y+o.h*.22,o.y+o.h*.86].forEach((ty,i)=>{ ctx.strokeStyle=i<atados?'#7a6a5a':'rgba(224,178,94,.9)'; ctx.lineWidth=i<atados?8:3;
          if(i<atados){ ctx.beginPath(); ctx.moveTo(o.x-o.w*.8,ty); ctx.lineTo(o.x+o.w*.8,ty); ctx.stroke(); }
          else if(i===atados){ ctx.beginPath(); ctx.moveTo(o.x-14,ty-14); ctx.lineTo(o.x+14,ty+14); ctx.moveTo(o.x+14,ty-14); ctx.lineTo(o.x-14,ty+14); ctx.stroke(); } });
        if(apretando){ ctx.fillStyle='rgba(0,0,0,.5)'; roundRect(W*.2,H*.12,W*.6,10,5); ctx.fill(); ctx.fillStyle=tension>.85?'#c25a43':tension>.35?'#8fb070':'#e0b25e'; roundRect(W*.2,H*.12,W*.6*Math.min(1,tension),10,5); ctx.fill(); }
        slots=palos<2?bandeja(['palo']):[]; if(E.arr) material('palo',E.arr.x,E.arr.y,W*.4); } };
    msg('Pon un palo a cada lado de la pierna, desde arriba de la rodilla hasta el pie.');
  }
  function estado(){ $('.t-estado').textContent=r.nombre; }
  if(!esc.sinBotones) botones([['Terminar',terminar]]);
  alTerminar=listo; abrir(esc,r.nombre); estado();
}

return { fuego, moto, buscar, fabricar };
})();
