/* =====================================================================
   JUEGO — ciclo del día, selección de cartas, efectos, cadena de
   viajeros, finales y guardado. No dibuja: entrega a index.html lo que
   hay que mostrar y al motor la configuración de la escena.
   ===================================================================== */
const Juego = (() => {
'use strict';
const BARRAS = ['cuerpo','agua','calor','mente'];
const clamp = v => Math.max(0, Math.min(100, v));
const azar = a => a[Math.floor(Math.random()*a.length)];
// la fecha local (no UTC): en Colombia el día cambia a medianoche, no a las 7 de la noche
const hoyISO = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const CLAVE_PARTIDA='paramo.partida', CLAVE_CADENA='paramo.cadena';
const RECUERDAN=['matilde','perro'];
// las piezas de la verdad sobre Aurora (docs/RELACIONES.md); secretosMin cuenta cuántas sabe la cadena
const VERDAD=['ruben-puerta','yesenia-paginas','abelardo-tarde','wilson-la-vio','informe-falso','matilde-cartas'];          // las únicas que recuerdan a los viajeros anteriores
let S = null, C = null;   // S: la partida; C: la cadena de viajeros (lo que se hereda)

/* ---------------- guardado (si falla, el juego sigue) ---------------- */
function leer(k){ try{ const t=localStorage.getItem(k); return t?JSON.parse(t):null; }catch(e){ return null; } }
function escribir(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function guardar(){ escribir(CLAVE_PARTIDA,S); escribir(CLAVE_CADENA,C); }
function cadenaNueva(){ return { n:0, sabe:{}, paginas:[], huella:0, restos:null, historia:[], secretos:{}, confianza:{}, fecha:null, memoria:{} }; }

/* ---------------- el calendario de la cadena ----------------
   Cada viajero llega en una fecha: el primero, un día cualquiera de 2025; los siguientes, de tres a
   catorce meses después del anterior. El tiempo de la cadena solo avanza. El mes decide la temporada
   (régimen bimodal andino, IDEAM: lluvias de marzo a mayo y de septiembre a noviembre). */
const DIAS_SEMANA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const LLUVIOSOS=[2,3,4,8,9,10];                       // índices de mes (0 = enero)
function fechaLlegada(){
  if(!C.fecha){ const d=new Date(2025,0,1+Math.floor(Math.random()*365)); return d.toISOString().slice(0,10); }
  const d=new Date(C.fecha+'T12:00:00'); d.setDate(d.getDate()+90+Math.floor(Math.random()*330));
  return d.toISOString().slice(0,10);
}
function fecha(dia){ const d=new Date((S.llegada||'2025-06-01')+'T12:00:00'); d.setDate(d.getDate()+((dia??S.dia)-1)); return d; }
function fechaTexto(dia){ const d=fecha(dia); return DIAS_SEMANA[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()]+' de '+d.getFullYear(); }

/* ---------------- arcos: cada partida sortea sus historias ----------------
   Como en un reinado de Reigns, no todo pasa en todas las partidas: los arcos marcados con
   «arco» en las cartas solo existen si salieron en el sorteo. Los hilos centrales (Aurora, los
   mineros, el perro, don Abelardo) siempre están. */
const ARCOS=[ { id:'guzman', p:.6 }, { id:'hernan', p:.55 }, { id:'leonel', p:.5 }, { id:'lucia', p:.45 }, { id:'vereda', p:.6 } ];
function sortearArcos(){
  let a=ARCOS.filter(x=>Math.random()<x.p).map(x=>x.id);
  while(a.length<2){ const x=azar(ARCOS).id; if(!a.includes(x)) a.push(x); }   // nunca menos de dos
  if(a.length>3) a=a.sort(()=>Math.random()-.5).slice(0,3);                       // ni más de tres: que cada uno respire
  return a;
}

/* ---------------- partida nueva: un viajero más en la cadena ---------------- */
function mochila(){
  const extra = ['navaja','chocolatina','poncho','linterna','gafas','llave-bujia','cuerda'];
  const o = ['jarro','celular'];
  while(o.length<4){ const x=azar(extra); if(!o.includes(x)) o.push(x); }
  return o;
}
function nuevo(){
  C = leer(CLAVE_CADENA) || cadenaNueva();
  C.secretos=C.secretos||{}; C.confianza=C.confianza||{}; C.memoria=C.memoria||{};
  C.n++;
  const llegada=fechaLlegada(); C.fecha=llegada;
  const temporada=LLUVIOSOS.includes(new Date(llegada+'T12:00:00').getMonth())?'lluvias':'seca';
  S = { viajero:C.n, llegada, arcos:sortearArcos(), vistas:{}, hiloT:{}, cuerpo:65, agua:42, calor:62, mente:62, dia:1, m:0, zona:'turbera',
        flags:{}, huella:C.huella, usadas:{}, hoy:[], carta:null, forzadas:[], estados:{},
        objetos:mochila(), materiales:{}, usos:{}, hilos:{}, confianza:{}, rumores:[], deudas:[], ecos:[], origenes:{}, eco:null, noche:0, fosforos:5, fin:null, cerrado:null, mundo:Mundo.nuevo(temporada), registro:[] };
  S.forzadas.push('turbera-agua-turbia');
  for(const p of RECUERDAN) if(C.confianza[p]) S.confianza[p]=C.confianza[p];           // la primera mañana siempre empieza con la sed
  if(C.restos) S.flags['restos-'+C.restos.zona]=true;
  guardar();
  return S;
}
function cargar(){
  C = leer(CLAVE_CADENA) || cadenaNueva();
  S = leer(CLAVE_PARTIDA);
  if(!S || S.fin) return nuevo();
  if(!S.llegada) S.llegada=fechaLlegada(); if(!S.arcos) S.arcos=sortearArcos();
  Object.assign(S, Object.assign({ vistas:{}, hiloT:{}, hilos:{}, confianza:{}, rumores:[], deudas:[], ecos:[], origenes:{}, eco:null, noche:0, materiales:{}, usos:{} }, S));
  C.secretos=C.secretos||{}; C.confianza=C.confianza||{}; C.memoria=C.memoria||{};
  return S;
}
// el día terminó y aún es el mismo día del calendario: el páramo espera hasta mañana
function bloqueado(){ return !!(S && S.cerrado && S.cerrado===hoyISO() && !/[?&]prueba/.test(location.search)); }
function abrirDia(){ if(S){ S.cerrado=null; guardar(); } }

/* ---------------- condiciones declarativas ---------------- */
function cumple(req){
  if(!req) return true;
  for(const k in req){
    const v=req[k], lista=Array.isArray(v)?v:[v];
    switch(k){
      case 'flag':      if(!lista.every(f=>S.flags[f])) return false; break;
      case 'sinFlag':   if(lista.some(f=>S.flags[f])) return false; break;
      case 'objeto':    if(!lista.every(o=>S.objetos.includes(o))) return false; break;
      case 'sinObjeto': if(lista.some(o=>S.objetos.includes(o))) return false; break;
      case 'sabe':      if(!lista.every(s=>C.sabe[s])) return false; break;
      case 'noSabe':    if(lista.some(s=>C.sabe[s])) return false; break;
      case 'clima':     if(!lista.includes(S.mundo.clima)) return false; break;
      case 'temporada': if(S.mundo.temporada!==v) return false; break;
      case 'zona':      if(!lista.includes(S.zona)) return false; break;
      case 'estado':    if(!lista.every(e=>S.estados[e]&&S.estados[e].activo)) return false; break;
      case 'sinEstado': if(lista.some(e=>S.estados[e])) return false; break;
      case 'diaMin':    if(S.dia<v) return false; break;
      case 'diaMax':    if(S.dia>v) return false; break;
      case 'huellaMin': if(S.huella<v) return false; break;
      case 'huellaMax': if(S.huella>v) return false; break;
      case 'viajeroMin':if(S.viajero<v) return false; break;
      case 'paginasMin':if(C.paginas.length<v) return false; break;
      case 'fuego':     if((S.mundo.fuego>0 && S.mundo.fuegoZona===S.zona)!==v) return false; break;
      case 'leñaMin':   if(S.mundo.leña<v) return false; break;
      case 'fosforosMin': if(S.fosforos<v) return false; break;
      case 'hilo':      for(const h in v) if((S.hilos[h]||0)!==v[h]) return false; break;
      case 'hiloMin':   for(const h in v) if((S.hilos[h]||0)<v[h]) return false; break;
      case 'confianzaMin': for(const p in v) if((S.confianza[p]||0)<v[p]) return false; break;
      case 'confianzaMax': for(const p in v) if((S.confianza[p]||0)>v[p]) return false; break;
      case 'secreto':   if(!lista.every(x=>C.secretos[x])) return false; break;
      case 'sinSecreto':if(lista.some(x=>C.secretos[x])) return false; break;
      case 'secretosMin':if(VERDAD.filter(x=>C.secretos[x]).length<v) return false; break;
      case 'noche':     if(!lista.includes(S.noche||0)) return false; break;
      case 'diaSemana': if(!lista.includes(fecha().getDay())) return false; break;     // 0 domingo … 6 sábado
      case 'diaMes':    { const d=fecha().getDate(); if(d<v[0]||d>v[1]) return false; break; }   // [desde, hasta] del mes
      case 'mes':       if(!lista.includes(fecha().getMonth()+1)) return false; break;  // 1 enero … 12 diciembre
      // la memoria del páramo: lo que pasó en vidas anteriores (no es saber: es historia)
      case 'cadena':    if(!lista.every(x=>C.memoria[x])) return false; break;
      case 'sinCadena': if(lista.some(x=>C.memoria[x])) return false; break;
      case 'arco':      if(!lista.every(x=>S.arcos.includes(x))) return false; break;
      case 'fabricable': { const r=RECETAS.find(x=>x.id===v); if(!r || !conocida(r) || !piezasDe(r)) return false; break; }
      case 'restos':    if(!C.restos || C.restos.encontrados || C.restos.zona!==S.zona) return false; break;
      default:
        if(k.endsWith('Max') && BARRAS.includes(k.slice(0,-3))){ if(S[k.slice(0,-3)]>v) return false; }
        else if(k.endsWith('Min') && BARRAS.includes(k.slice(0,-3))){ if(S[k.slice(0,-3)]<v) return false; }
    }
  }
  return true;
}
function disponible(c){
  if(c.forzada) return false;                       // solo salen cuando algo las llama
  if(!(c.zonas.includes('*')||c.zonas.includes(S.zona))) return false;
  if(c.momentos && !c.momentos.includes(S.m)) return false;
  if(!c.momentos && S.m>=4) return false;            // de noche solo salen las cartas que lo dicen
  if(c.noche && S.m>=4 && !c.noche.includes(S.noche||0)) return false;
  if(c.unaVez && S.usadas[c.id]) return false;
  if(c.pagina && C.paginas.includes(c.pagina)) return false;
  if(S.hoy.includes(c.id)) return false;
  if(c.arco && !(S.arcos||[]).includes(c.arco)) return false;      // el arco no salió en esta partida
  // un hilo deja respirar: el paso siguiente espera «espera» momentos desde el anterior
  if(c.hilo && c.espera && ahora()-(S.hiloT[c.hilo]??-99) < c.espera) return false;
  return cumple(c.requiere);
}

/* ---------------- selección: forzadas, luego al azar ponderado por el mundo ---------------- */
function pesoMundo(c){
  let p=c.peso||1;
  const t=c.tema;
  if(t==='orientacion' && S.mundo.clima==='niebla') p*=2.5;
  if(t==='agua' && S.agua<40) p*= S.agua<20 ? 5 : 2.5;   // con sed, se busca agua: en el páramo casi siempre hay
  if(t==='fuego' && S.calor<35) p*=2;
  if(t==='cansancio') p*= S.cuerpo<25 ? 5 : 2.5;          // agotado, el cuerpo pide parar
  if(t==='historia') p*=1.3;
  if(c.hilo) p*= (S.hilos[c.hilo]||0)>0 ? 4 : 2.2;      // un paso pendiente pide salir; un hilo empezado empuja más
  if(t==='abelardo' && S.huella>3) p*=.3;
  if(t==='acompanante') p*=1+Math.max(0,30-S.mente)/10;
  return p;
}
function elegirCarta(){
  const lista=CARTAS.filter(disponible);
  if(!lista.length) return null;
  const pesos=lista.map(pesoMundo);
  let r=Math.random()*pesos.reduce((a,b)=>a+b,0);
  for(let i=0;i<lista.length;i++){ r-=pesos[i]; if(r<=0) return lista[i]; }
  return lista[lista.length-1];
}
const porId = id => CARTAS.find(c=>c.id===id);
// las cartas que vuelven cambian de cara: la segunda vez no se cuenta igual que la primera
function variante(c){ if(!c || !c.variantes) return null; const k=(S.vistas[c.id]||0)%(c.variantes.length+1); return k? c.variantes[k-1] : null; }
function texto(c){ const v=variante(c); return rellenar(v&&v.texto || c.texto); }
// el reloj en momentos (cinco por día: cuatro de luz y la noche)
const ahora = () => S.dia*5 + Math.min(S.m,4);
// prepara la carta del momento actual; null si la partida terminó o el día se cerró
function siguiente(){
  if(S.fin || S.cerrado) return null;
  if(S.carta) return porId(S.carta);
  if(typeof Estados!=='undefined') Estados.vencer(S);           // los estados ocultos que vencen piden su carta
  // los ecos que vencen pasan primero: vuelve lo que hiciste
  // un eco que pide un lugar (la laguna, donde están los mineros) espera hasta que vuelvas; tras dos días se pierde
  S.ecos=S.ecos.filter(e=>{ if(e.t>ahora()) return true; const c=porId(e.carta);
    if(c && !cumple(c.requiere)) return ahora()-e.t<10;
    S.forzadas.unshift(e.carta); return false; });
  while(S.forzadas.length){ const id=S.forzadas.shift(); const c=porId(id);
    if(c && cumple(c.requiere)){ S.carta=id; S.eco=S.origenes[id]||null; delete S.origenes[id]; guardar(); return c; } }
  for(let vuelta=0; vuelta<6; vuelta++){
    const c=elegirCarta();
    if(c){ S.carta=c.id; S.eco=null; guardar(); return c; }
    if(S.m>=4) break;
    pasoDelTiempo([]);                                           // un momento sin carta: pasa el tiempo
  }
  S.carta='noche-generica'; return porId('noche-generica');
}
const carta = () => S && S.carta ? porId(S.carta) : null;

/* ---------------- fabricar y explorar (js/datos/recetas.js) ---------------- */
function espacioUsado(){ let n=0; for(const k in S.materiales) n+=S.materiales[k]*(MATERIALES[k]?MATERIALES[k].espacio:1); return n; }
function cabe(mat,n){ return espacioUsado()+(MATERIALES[mat]?MATERIALES[mat].espacio:1)*(n||1) <= ESPACIO_MOCHILA; }
function guardarMaterial(mat,n){ let k=0; while(k<(n||1) && cabe(mat)){ S.materiales[mat]=(S.materiales[mat]||0)+1; k++; } return k; }
function conocida(r){ return r.deInicio || r.sabe.some(x=>C.sabe[x]) || !!C.sabe['receta-'+r.id]; }
function piezasDe(r){
  const ok=p=>Object.entries(p).every(([m,n])=>(S.materiales[m]||0)>=n || (m==='cuerda' && S.objetos.includes('cuerda')));
  return ok(r.pide) ? r.pide : (r.alterna && ok(r.alterna) ? r.alterna : null);
}
// la tela sale de la camiseta (con navaja) o de la lona de la carpa
function cortarTela(){
  if(!S.objetos.includes('navaja') && !S.objetos.includes('lona')) return null;
  if(!cabe('tela')) return 'lleno';
  S.materiales.tela=(S.materiales.tela||0)+1;
  if(S.objetos.includes('lona')) return 'lona';
  S.calor=clamp(S.calor-3); return 'camiseta';
}
// fabricar, buscar o probar ocupan el momento: la carta se deja para otra vez y pasa el tiempo
function usarMomento(o){
  if(S.carta){ S.hoy=S.hoy.filter(id=>id!==S.carta); S.carta=null; }
  return resultadoEscena(o);
}
function gastar(piezas){ for(const m in piezas){ if(m==='cuerda'){ S.objetos=S.objetos.filter(x=>x!=='cuerda'); continue; } S.materiales[m]-=piezas[m]; if(S.materiales[m]<=0) delete S.materiales[m]; } }
function fabricado(r,calidad){
  const o={ c:'', fx:{} };
  if(calidad<=0){ o.c=`No sale. Se te van los materiales y el tiempo.`; o.fx={mente:-4}; return o; }
  if(r.da){ if(!S.objetos.includes(r.da)) S.objetos.push(r.da); S.usos[r.da]=Math.max(1,Math.round((r.usos||1)*Math.min(1,calidad))); }
  if(r.id==='cortaviento'){ S.mundo.cortaviento=S.mundo.cortaviento||{}; S.mundo.cortaviento[S.zona]=Math.min(1,calidad); }
  if(r.id==='tablillas'){ o.cura='torcedura'; }
  C.sabe['receta-'+r.id]=true;
  o.salva=r.salva; o.fuente=r.fuente; o.fx={mente:4};
  return o;
}

/* ---------------- textos con datos de la cadena ---------------- */
function rellenar(t){
  if(!t) return t;
  const r=C.restos;
  return t.replace(/\{viajero\}/g, S.viajero)
          .replace(/\{anterior\}/g, r?r.viajero:S.viajero-1)
          .replace(/\{causaAnterior\}/g, r&&CAUSAS[r.causa]?CAUSAS[r.causa].corta:'el frío')
          .replace(/\{fosforos\}/g, S.fosforos)
          .replace(/\{clima\}/g, Mundo.NOMBRE_CLIMA[S.mundo.clima]);
}
// la opción que de verdad se juega (si falta lo que pide, cambia por su «sino»)
function opcion(c,lado){
  let o=c[lado];
  while(o.requiere && !cumple(o.requiere) && o.sino) o=o.sino;
  return o;
}
// con hipotermia, la mente engaña: las opciones se presentan al revés de lo que son
function engañado(){ return S.calor<=22 || !!(S.estados.hipotermia && S.estados.hipotermia.activo); }
// lo que la cadena aprendió a reconocer ya no engaña; la opción que solo da el saber lleva ✦
function lucido(c){ return !!(c && c.lucidez && C.sabe[c.lucidez]); }
function etiqueta(c,lado){ const o=opcion(c,lado); const t=(engañado() && o.tEngaño && !lucido(c)) ? o.tEngaño : o.t; return o.sabido ? '✦ '+t : t; }

/* ---------------- aplicar efectos ---------------- */
function aplicar(o, out){
  for(const k in (o.fx||{})){ S[k]=clamp(S[k]+o.fx[k]); out.fx[k]=(out.fx[k]||0)+o.fx[k]; }
  [].concat(o.flag||[]).forEach(f=>S.flags[f]=true);
  [].concat(o.quitaFlag||[]).forEach(f=>delete S.flags[f]);
  if(o.huella){ S.huella=Math.max(0,S.huella+o.huella); out.huella=(out.huella||0)+o.huella; }
  if(o.fosforos) S.fosforos=Math.max(0,S.fosforos+o.fosforos);
  [].concat(o.da||[]).forEach(x=>{
    const nuevos = x==='restos' ? (C.restos?C.restos.objetos:[]) : [x];   // lo que dejó el viajero anterior
    nuevos.forEach(y=>{ if(!S.objetos.includes(y)) S.objetos.push(y); });
    if(x==='restos' && C.restos){ out.c.push('Te llevas: '+(nuevos.join(', ')||'nada útil')+'.'); C.restos.encontrados=true; }
  });
  [].concat(o.quita||[]).forEach(x=>S.objetos=S.objetos.filter(y=>y!==x));
  const w=S.mundo, mu=o.mundo||{};
  if(mu.leña) w.leña=Math.max(0,w.leña+mu.leña);
  if(mu.fuego!=null){ w.fuego=mu.fuego; w.fuegoZona=mu.fuego>0?S.zona:null; }
  if(mu.fuego>0){ w.cenizas=w.cenizas||{}; w.cenizas[S.zona]=true; }   // donde hubo fuego queda carbón
  if(mu.frailejones) Mundo.dañar(S,'frailejones',-mu.frailejones);
  if(mu.turbera) Mundo.dañar(S,'turbera',-mu.turbera);
  if(mu.clima) w.clima=mu.clima;
  if(o.estado && typeof Estados!=='undefined') [].concat(o.estado).forEach(e=>Estados.iniciar(S,e));
  if(o.cura && typeof Estados!=='undefined') [].concat(o.cura).forEach(e=>Estados.curar(S,e));
  if(o.forzar) S.forzadas.push(...[].concat(o.forzar));
  // hilos, relaciones, secretos, rumores y deudas
  if(o.avanza) [].concat(o.avanza).forEach(h=>{ S.hilos[h]=(S.hilos[h]||0)+1; S.hiloT[h]=ahora(); });
  if(o.hiloA) for(const h in o.hiloA){ S.hilos[h]=o.hiloA[h]; S.hiloT[h]=ahora(); }
  if(o.confianza) for(const p in o.confianza){ S.confianza[p]=Math.max(-3,Math.min(3,(S.confianza[p]||0)+o.confianza[p])); if(RECUERDAN.includes(p)) C.confianza[p]=S.confianza[p]; }
  if(o.secreto) [].concat(o.secreto).forEach(x=>{ if(!C.secretos[x]){ C.secretos[x]=true; out.secretos=(out.secretos||[]).concat(x); } });
  if(o.rumor) [].concat(o.rumor).forEach(r=>S.rumores.push({ dia:S.dia+(r.en??1), persona:r.persona, confianza:r.confianza||0, texto:r.texto||'' }));
  if(o.deuda) S.deudas.push({ dia:S.dia+(o.deuda.en??2), carta:o.deuda.cobra });
  // eco: lo que hiciste vuelve unos momentos después, como una carta propia
  if(o.eco) [].concat(o.eco).forEach(e=>S.ecos.push({ carta:e.carta, t:ahora()+(e.en??3) }));
  if(o.sigue) out.sigue=o.sigue;
  if(o.pagina && !C.paginas.includes(o.pagina)) C.paginas.push(o.pagina);
  if(o.recuerda) [].concat(o.recuerda).forEach(x=>C.memoria[x]=S.viajero);   // queda para los que vengan
  if(o.ir && ZONAS[o.ir]) S.zona=o.ir;
  if(o.aprende) aprender(o.aprende);
  if(o.c) out.c.push(rellenar(o.c));
  if(o.escena) out.escena=o.escena;
  if(o.final) out.final=o.final;
  if(o.muerte) out.muerte=o.muerte;
}
function aprender(id){ if(id && !C.sabe[id]){ C.sabe[id]=true; return true; } return false; }

// una opción puede ser una prueba: si se cumplen las condiciones y la suerte acompaña, «bien»; si no, «mal»
function resolver(o,out){
  aplicar(o,out);
  if(o.prueba){
    const p=o.prueba, ok=cumple(p.req) && Math.random()<(p.p??1);
    resolver(ok?p.bien:p.mal, out);
  }
}

// cuántas cartas caben en cada momento del día (madrugada, mañana, mediodía, tarde); la noche va en tres partes
const CARTAS_MOMENTO=[2,3,3,3];
const DIA_BUSQUEDA=4;      // el día en que abajo alguien denuncia la desaparición y empiezan a buscar
function avanceMomento(){ return S.m>=4 ? (S.noche||0)/3 : Math.min(1,(S.enM||0)/CARTAS_MOMENTO[S.m]); }
function pasoDelTiempo(notas){
  S.enM=0;
  const r=Mundo.paso(S,S.zona);
  for(const k in r.fx){ S[k]=clamp(S[k]+r.fx[k]); }
  notas.push(...r.notas);
  if(typeof Estados!=='undefined') Estados.paso(S);
  // rescate: humo sostenido con cielo despejado, o una llamada desde el risco
  const w=S.mundo;
  let p=0;
  if(w.humo>=2 && w.clima==='despejado') p+= .12*w.humo + (S.flags['tres-fuegos']?.15:0);
  // nadie sabe que tomaste esta ruta: el humo solo lo busca alguien desde que te reportan perdido
  // (al cuarto día). Antes, solo la señal de auxilio de tres fuegos llama la atención de alguien
  if(S.dia<DIA_BUSQUEDA) p*= S.flags['tres-fuegos'] ? .3 : 0;
  // una llamada pone en marcha la búsqueda, pero un helicóptero no sale el mismo día ni vuela en la niebla
  if(S.flags.llamada){ if(S.diaLlamada==null) S.diaLlamada=S.dia;
    if(S.dia>S.diaLlamada && (w.clima==='despejado'||w.clima==='llovizna')) p+= .08; }
  if(p>0 && Math.random()<p && !S.forzadas.includes('rescate-llega')) S.forzadas.push('rescate-llega');
  S.m++;
  return r.fx;
}

/* ---------------- una decisión ---------------- */
function elegir(lado){
  const c=carta(); if(!c) return null;
  const antes={}; BARRAS.forEach(k=>antes[k]=S[k]);
  const out={ c:[], fx:{}, notas:[], paso:{} };
  if(c.pagina && !C.paginas.includes(c.pagina)) C.paginas.push(c.pagina);
  const etq=etiqueta(c,lado), estAntes=Object.keys(S.estados), nDeudas=S.deudas.length, nEcos=S.ecos.length;
  const v=variante(c), o0=opcion(c,lado);
  resolver(v && v[lado] && o0===c[lado] ? Object.assign({}, o0, v[lado]) : o0, out);
  // lo que esta decisión deja pendiente recuerda de dónde viene
  const origen={ dia:S.dia, momento:momentoNombre(), t:etq }, nuevas=[];
  if(typeof Estados!=='undefined') Object.keys(S.estados).filter(k=>!estAntes.includes(k)&&!S.estados[k].activo).forEach(k=>nuevas.push(...Estados.cartasDe(k)));
  S.deudas.slice(nDeudas).forEach(d=>nuevas.push(d.carta));
  S.ecos.slice(nEcos).forEach(e=>nuevas.push(e.carta));
  nuevas.forEach(id=>{ if(!S.origenes[id]) S.origenes[id]=origen; });
  if(c.aprende && c.salva) aprender(c.aprende);
  S.usadas[c.id]=true; S.hoy.push(c.id); S.carta=null; S.vistas[c.id]=(S.vistas[c.id]||0)+1;
  S.registro.push({dia:S.dia, m:S.m, id:c.id, lado});
  const res={ c:out.c.join(' '), fx:out.fx, salva:c.salva, fuente:c.fuente, antes, notas:out.notas, escena:out.escena||null, secretos:out.secretos||[], eco:nuevas.length>0 };
  if(out.final){ terminar(out.final); res.fin=S.fin; return res; }
  if(out.muerte){ morir(out.muerte); res.fin=S.fin; return res; }
  if(out.escena){ guardar(); return res; }           // la escena táctil decide antes de que pase el tiempo
  if(out.sigue){ S.forzadas.unshift(out.sigue); res.sigue=true; guardar(); return res; }   // secuencia: la siguiente carta, en el mismo momento
  cerrarMomento(res);
  return res;
}
// después de una carta (o de una escena) pasa el tiempo; si era de noche, termina el día
function cerrarMomento(res){
  if(S.fin) return res;
  if(S.m>=4){
    // la noche tiene tres partes: anochecer, medianoche y antes del alba
    S.noche=(S.noche||0)+1;
    const ultima=S.noche>=3, fx=Mundo.noche(S,S.zona,1/3,ultima);
    for(const k in fx) S[k]=clamp(S[k]+fx[k]);
    res.paso=fx; res.noche=true;
    if(ultima){
      if(typeof Estados!=='undefined') Estados.noche(S);
      if(!revisarMuerte()){
        S.dia++; S.m=0; S.noche=0; S.hoy=[]; S.cerrado=hoyISO();
        res.notas.push(...Mundo.amanecer(S), ...amanecerRed());
        if(S.dia===DIA_BUSQUEDA) res.notas.push('Abajo, alguien acaba de denunciar tu desaparición. Desde hoy te buscan, aunque no saben dónde.');
        res.finDia=true;
      }
    } else revisarMuerte();
  } else {
    // varias cartas por momento: el tiempo (y su desgaste) pasa al cerrar el momento, no con cada carta
    S.enM=(S.enM||0)+1;
    if(S.enM<CARTAS_MOMENTO[S.m]) res.paso={};
    else res.paso=pasoDelTiempo(res.notas);
    revisarMuerte();
  }
  if(S.fin) res.fin=S.fin;
  guardar();
  return res;
}
// resultado de una escena táctil: efectos como los de una opción, y luego pasa el tiempo
function resultadoEscena(o){
  const out={ c:[], fx:{}, notas:[] };
  resolver(o,out);
  const res={ c:out.c.join(' '), fx:out.fx, notas:out.notas, antes:{}, salva:o.salva, fuente:o.fuente };
  if(o.aprende) aprender(o.aprende);
  if(out.final){ terminar(out.final); res.fin=S.fin; guardar(); return res; }
  // una escena (buscar, fabricar, encender fuego…) ocupa el momento entero
  if(S.m<4) S.enM=CARTAS_MOMENTO[S.m];
  // una escena larga se come más de un momento (sin saltarse la noche)
  for(let k=1; k<(o.tiempo||1) && S.m<3 && !S.fin; k++){ pasoDelTiempo(res.notas); revisarMuerte(); }
  return cerrarMomento(res);
}

/* ---------------- la red: rumores y deudas que llegan con los días ---------------- */
function amanecerRed(){
  const notas=[];
  S.rumores=S.rumores.filter(r=>{
    if(r.dia>S.dia) return true;
    S.confianza[r.persona]=Math.max(-3,Math.min(3,(S.confianza[r.persona]||0)+r.confianza));
    if(r.texto) notas.push(r.texto);
    return false;
  });
  S.deudas=S.deudas.filter(d=>{ if(d.dia>S.dia) return true; S.forzadas.push(d.carta); return false; });
  return notas;
}
const NOMBRES_NOCHE=['Anochecer','Medianoche','Antes del alba'];
function momentoNombre(){ return S.m>=4 ? NOMBRES_NOCHE[Math.min(2,S.noche||0)] : MOMENTOS[S.m]; }

/* ---------------- muerte y finales ---------------- */
function revisarMuerte(){
  if(S.fin) return true;
  const b=BARRAS.find(k=>S[k]<=0);
  if(b){ morir(((typeof Estados!=='undefined') && Estados.causa(S,b)) || {cuerpo:'agotamiento',agua:'deshidratacion',calor:'hipotermia',mente:'extravio'}[b]); return true; }
  return false;
}
function morir(causa){
  S.fin={ tipo:'muerte', causa, dia:S.dia, m:S.m };
  C.restos={ zona:S.zona, viajero:S.viajero, causa, objetos:S.objetos.filter(o=>o!=='celular'&&o!=='chocolatina') };
  heredar('muerte', causa);
}
function terminar(tipo){
  S.fin={ tipo, dia:S.dia, m:S.m };
  if(tipo!=='quedarse') C.restos=null;
  heredar(tipo);
}
function heredar(tipo,causa){
  C.huella=Math.floor(S.huella*.5);                // el páramo se recupera despacio: una vida cuidadosa lo deja respirar
  C.historia.push({ viajero:S.viajero, fecha:S.llegada, dias:S.dia, final:tipo, causa:causa||null, huella:S.huella });
  guardar(); escribir(CLAVE_PARTIDA,null);
}

/* ---------------- lo que se muestra ---------------- */
function vista(){
  const c=carta(), z=ZONAS[S.zona], w=S.mundo;
  const fuegoAqui = w.fuego>0 && w.fuegoZona===S.zona;
  const cfg=Object.assign({}, z.vista, Mundo.vista(w), { desnudos:S.huella, fuego:fuegoAqui?Math.min(1,.35+w.fuego*.65):0 },
    fuegoAqui?{fogata:true, postura:'sentado'}:{}, c&&c.escena?c.escena:{});
  // con ilustración pintada, el clima del mundo no se pinta encima: solo lo que la carta pida
  if(c&&c.escena&&c.escena.ilustracion) ['lluvia','niebla','viento','rafagas','nubes'].forEach(k=>{ if(!(k in c.escena)) delete cfg[k]; });
  // mientras se decide, el viajero está de pie, vivo, mirando; la acción de la carta (agacharse a beber,
  // reparar, escribir) la hace cuando decides, no antes
  if(c && !S.fin && {agachado:1,reparar:1,escribir:1,soplar:1}[cfg.postura]){ cfg.accion=cfg.postura; cfg.postura=cfg.fogata?'sentado':'pie'; }
  // el cuerpo se ve: de pie con frío tirita; con los pies dañados cojea
  const activo=e=>S.estados[e]&&S.estados[e].activo;
  if(cfg.postura==='pie' && S.calor<=25) cfg.postura='tiritar';
  else if(cfg.postura==='pie' && (activo('pies')||activo('congelamiento'))) cfg.postura='cojear';
  // con ilustración pintada no se agrega: el perro, si está, ya viene en la pintura o no cabe en ella
  if(S.flags.perro && !cfg.ilustracion && !(cfg.personas||[]).some(p=>p.n.startsWith('perro'))){
    const quieto={sentado:1,dormir:1,escribir:1,soplar:1,tendido:1}[cfg.postura];
    cfg.personas=(cfg.personas||[]).concat(quieto?{n:'perro-duerme',x:244,y:408}:{n:'perro-sentado',x:232,y:392,flip:true});
  }
  if(S.fin && S.fin.tipo==='muerte') Object.assign(cfg,{ postura:'tendido', fuego:0, niebla:Math.max(cfg.niebla||0,.35) });
  // cada final tiene su pintura; si aún no existe, se ve la escena normal
  if(S.fin) cfg.ilustracion = S.fin.tipo==='muerte' ? 'momento-fin-cuaderno' : 'momento-fin-'+S.fin.tipo;
  const m = S.cerrado ? 4 : Math.min(S.m,4);
  return { cfg, m, lugar: z.lugar + ' · ' + Mundo.NOMBRE_CLIMA[w.clima] };
}

return { nuevo, cargar, guardar, bloqueado, abrirDia, siguiente, carta, opcion, etiqueta, engañado, elegir,
  momentoNombre, avanceMomento, texto, lucido, fecha, fechaTexto, espacioUsado, cabe, guardarMaterial, conocida, piezasDe, cortarTela, usarMomento, gastar, fabricado,
  resultadoEscena, vista, cumple, rellenar, aprender, morir, terminar,
  get S(){ return S; }, get C(){ return C; }, BARRAS };
})();
