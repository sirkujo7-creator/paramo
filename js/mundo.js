/* =====================================================================
   MUNDO — simulación del páramo. No sabe de cartas ni de pantalla.
   Variables: temporada, clima, temperatura, viento, fuego, leña,
   frailejones, turbera, caudal del arroyo, humo, huella diferida.
   Los números son de juego (escala 0-100 de las barras), no mediciones;
   las cifras reales solo aparecen en los «salva», con su fuente.
   ===================================================================== */
const Mundo = (() => {
'use strict';
const azar = a => a[Math.floor(Math.random()*a.length)];

// temperatura de juego por momento (madrugada, mañana, mediodía, tarde, noche)
const TEMP = [-1, 5, 10, 6, -2];
const AJUSTE_CLIMA = { despejado:[ -3, 2, 3, 1, -4 ], niebla:[0,-1,-2,-1,0], llovizna:[0,-2,-3,-2,-1], granizo:[-2,-4,-4,-4,-3] };
// probabilidades de clima siguiente según temporada (se ajustan por momento)
const CLIMA = {
  seca:    { despejado:.55, niebla:.3,  llovizna:.12, granizo:.03 },
  lluvias: { despejado:.2,  niebla:.35, llovizna:.35, granizo:.1 }
};

function nuevo(temporada){
  temporada = temporada || azar(['seca','lluvias']);
  const w = { temporada, clima: temporada==='seca'?'despejado':'niebla', temperatura:0, viento:.3,
    fuego:0, fuegoZona:null, leña:0, frailejones:14, turbera:3, arroyo:3, humo:0,
    diferidos:[] };       // efectos que llegan días después: {dia, tipo}
  w.temperatura = temperatura(w,0);
  return w;
}
function temperatura(w,m){ return TEMP[m]+AJUSTE_CLIMA[w.clima][m]; }

function nuevoClima(w,m){
  const base = Object.assign({}, CLIMA[w.temporada]);
  if(m===0||m===4) base.niebla += .15;            // la niebla prefiere los extremos del día
  if(m===2) base.despejado += .1;
  base[w.clima] += .45;                           // el clima tiende a quedarse
  let r = Math.random()*Object.values(base).reduce((a,b)=>a+b,0);
  for(const k in base){ r-=base[k]; if(r<=0) return k; }
  return w.clima;
}

/* Un momento pasa. Devuelve cambios de barras y notas para la consecuencia. */
function paso(S, zona){
  const w=S.mundo, m=S.m, fx={cuerpo:0,agua:0,calor:0,mente:0}, notas=[];
  w.clima = nuevoClima(w, Math.min(4,m+1));
  w.temperatura = temperatura(w, Math.min(4,m+1));
  w.viento = {despejado:.35, niebla:.15, llovizna:.4, granizo:.6}[w.clima] + (ZONAS[zona].vista.viento||0)*.5;
  const fuegoAqui = w.fuego>0 && w.fuegoZona===zona;
  // frío: más con viento, mojado o sin abrigo; menos con refugio o fuego
  let frio = Math.max(0, 9 - w.temperatura) * .38 * (1 + w.viento*.6);
  if(S.flags.mojado) frio *= 1.6;
  frio *= 1 - ZONAS[zona].refugio*.6;
  frio *= 1 - .35*((w.cortaviento||{})[zona]||0);           // corta-viento de esta zona
  if(fuegoAqui) frio -= 7*w.fuego;
  fx.calor -= Math.max(0, Math.round(frio));
  if(fuegoAqui && frio<0) fx.calor += Math.min(6, Math.round(-frio));
  fx.agua -= 4;
  if(w.clima==='despejado' && (m===1||m===2)) fx.agua -= 2;
  if(S.calor<30) fx.cuerpo -= 1;                  // tiritar gasta
  if(S.agua<15) fx.cuerpo -= 4;
  if(S.calor<20) fx.mente -= 3;
  fx.mente += S.flags.perro ? 2 : -1;
  if(w.clima==='llovizna' && !S.objetos.includes('poncho') && !ZONAS[zona].refugio) S.flags.mojado = true;
  // fuego: se consume; humo visible de día
  if(w.fuego>0){
    if(w.leña>0){ w.leña--; } else w.fuego = Math.max(0, w.fuego-.4);
    if(w.fuego<=0){ w.fuegoZona=null; notas.push('El fuego se apagó.'); }
  }
  w.humo = (w.fuego>.3 && m<3) ? w.humo+1 : 0;
  return { fx, notas };
}

/* La noche: el golpe más fuerte del día. */
// f: parte de la noche que pasa (la noche tiene tres partes: anochecer, medianoche, antes del alba)
function noche(S, zona, f=1, ultima=true){
  const w=S.mundo, fx={cuerpo:0,agua:-6,calor:0,mente:0};
  const fuegoAqui = w.fuego>0 && w.fuegoZona===zona;
  let perdida = 16 + (w.clima==='despejado'?6:0) + (S.flags.mojado?12:0);
  perdida *= 1 - ZONAS[zona].refugio*.55;
  if(fuegoAqui) perdida -= 16*Math.min(1,w.fuego) + Math.min(2,w.leña)*3;
  // cama aislante: menos frío desde el suelo (se aplasta y dura unas noches)
  const cama = S.flags.aislado || (S.objetos.includes('cama') && (S.usos.cama||0)>0);
  if(cama) perdida -= 6;
  if(ultima && S.objetos.includes('cama') && !S.flags.aislado){ S.usos.cama=(S.usos.cama||1)-1; if(S.usos.cama<=0) S.objetos=S.objetos.filter(o=>o!=='cama'); }
  // corta-viento hecho en esta zona
  const cv=(w.cortaviento||{})[zona]||0; perdida -= 7*cv;
  if(S.flags.perro) perdida -= 5;
  if(S.objetos.includes('lona')) perdida -= 5;
  if(S.objetos.includes('ruana')) perdida -= 4;      // lana: abriga aunque esté húmeda
  if(S.objetos.includes('cobija')) perdida -= 4;
  // fuego vivo bajo roca y con leña: la noche, por fin, devuelve calor; sin fuego, siempre roba
  fx.calor = -Math.max(fuegoAqui ? -8 : 4, Math.round(perdida));
  // dormir repone el cansancio: aislado del suelo o bajo roca se duerme de verdad; en el suelo pelado,
  // solo si el frío deja dormir (tiritando no se descansa)
  fx.cuerpo = (cama || ZONAS[zona].refugio>=.5) ? 14 : (S.calor>30 ? 5 : -3);
  if(fuegoAqui) fx.cuerpo += 4;
  fx.mente = fuegoAqui ? 4 : -6;
  // la hora más fría llega cerca del alba (NWS): la última parte pesa más
  const peso = f>=1 ? 1 : (ultima ? .42 : .29);
  for(const k in fx) fx[k]=Math.round(fx[k]*peso);
  // el fuego no dura la noche sin leña
  const gasto = f>=1 ? 2 : (ultima ? 1 : (S.noche===1 ? 1 : 0));
  w.fuego = Math.max(0, w.fuego - (w.leña>=1 ? .12 : .3)*(f>=1?2.5:1)); w.leña = Math.max(0, w.leña-gasto);
  if(w.fuego<=0) w.fuegoZona=null;
  w.humo = 0;
  return fx;
}

/* Efectos diferidos de la huella: lo que se rompe hoy se nota días después. */
function amanecer(S){
  const w=S.mundo, notas=[];
  w.diferidos = w.diferidos.filter(d=>{
    if(d.dia>S.dia) return true;
    if(d.tipo==='arroyo'){ w.arroyo=Math.max(0,w.arroyo-1); notas.push('El arroyo de la turbera baja más delgado que ayer.'); }
    return false;
  });
  S.flags.mojado = S.flags.mojado && w.clima==='llovizna';
  return notas;
}
function dañar(S, tipo, n){
  const w=S.mundo;
  if(tipo==='frailejones'){ w.frailejones=Math.max(0,w.frailejones-n); w.diferidos.push({dia:S.dia+2, tipo:'arroyo'}); }
  if(tipo==='turbera'){ w.turbera=Math.min(3,Math.max(0,w.turbera-n)); if(n>0) w.diferidos.push({dia:S.dia+1, tipo:'arroyo'}); }   // taponar una zanja repara, no daña
}

// lo que el motor necesita del clima
function vista(w){
  const v = {};
  if(w.clima==='niebla') Object.assign(v,{ niebla:.62, nubes:.7 });
  if(w.clima==='llovizna') Object.assign(v,{ lluvia:1, niebla:.28, nubes:.95 });
  if(w.clima==='granizo') Object.assign(v,{ lluvia:2, niebla:.2, viento:.6, rafagas:.5, nubes:.95 });
  if(w.clima==='despejado') Object.assign(v,{ niebla:.03 });
  return v;
}
const NOMBRE_CLIMA = { despejado:'cielo despejado', niebla:'niebla', llovizna:'llovizna', granizo:'granizo' };

return { nuevo, paso, noche, amanecer, dañar, vista, NOMBRE_CLIMA };
})();

/* =====================================================================
   ESTADOS OCULTOS — cuentan en silencio y aparecen como cartas
   forzadas cuando vencen. Los tiempos están en momentos (5 por día) y
   siguen los datos de docs/FUENTES.md:
   - diarrea: Campylobacter da síntomas de 2 a 5 días después (CDC) → 10-20 momentos
   - altura: el mal de altura aparece horas después de subir (CDC) → 2 momentos
   - ojos: la fotoqueratitis da síntomas horas después (AAO) → 2 momentos
   - pies: pies mojados durante horas, aun sin helar (NIOSH) → tras una noche
   - infeccion: herida sucia y cerrada → 1 a 2 días
   - congelamiento: noche bajo cero sin abrigo con el cuerpo frío
   - hipotermia: según la barra de Calor
   ===================================================================== */
const Estados = (() => {
'use strict';
const entre = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const DEF = {
  diarrea:   { espera:()=>entre(10,20), carta:'estado-diarrea' },
  altura:    { espera:()=>2,            carta:'estado-altura' },
  ojos:      { espera:()=>2,            carta:'estado-ojos' },
  pies:      { espera:null,             carta:'estado-pies' },       // lo decide la noche
  infeccion: { espera:()=>entre(5,9),   carta:'estado-infeccion' },
  congelamiento: { espera:null,         carta:'estado-congelamiento' },
  torcedura: { espera:()=>0,           carta:'estado-torcedura' }
};
function iniciar(S,tipo){
  if(S.estados[tipo]) return;                       // ya cuenta: beber dos veces del charco no adelanta nada
  S.estados[tipo]={ t: DEF[tipo]&&DEF[tipo].espera ? DEF[tipo].espera() : 99, activo:false, grave:false };
}
function curar(S,tipo){ delete S.estados[tipo]; if(tipo==='pies') delete S.flags['botas-mojadas']; }
function forzar(S,id){ if(!S.forzadas.includes(id)) S.forzadas.push(id); }
// las cartas con que un estado se hace sentir (para recordar qué decisión lo causó)
const SEGUIDAS={ altura:['estado-edema'], infeccion:['estado-infeccion-grave'] };
function cartasDe(tipo){ return DEF[tipo] ? [DEF[tipo].carta].concat(SEGUIDAS[tipo]||[]) : []; }

// cada momento que pasa
function paso(S){
  for(const tipo in S.estados){
    const e=S.estados[tipo];
    if(!e.activo){
      if(--e.t<=0){
        if(tipo==='altura' && S.zona!=='risco'){ delete S.estados.altura; continue; }   // ya bajó: el dolor se fue
        e.activo=true; e.edad=0; forzar(S, DEF[tipo].carta);
      }
      continue;
    }
    e.edad=(e.edad||0)+1;
    // lo que hace un estado activo sin tratar
    if(tipo==='diarrea'){ S.agua=Math.max(0,S.agua-6); S.cuerpo=Math.max(0,S.cuerpo-2); if(e.edad>=8) curar(S,'diarrea'); }
    if(tipo==='altura'){
      if(S.zona!=='risco') curar(S,'altura');
      else if(e.edad>=2 && !e.grave){ e.grave=true; forzar(S,'estado-edema'); }
    }
    if(tipo==='ojos' && e.edad>=5) curar(S,'ojos');
    if(tipo==='pies'){ S.cuerpo=Math.max(0,S.cuerpo-(e.grave?6:3)); }
    if(tipo==='infeccion'){ S.cuerpo=Math.max(0,S.cuerpo-(e.grave?7:2)); if(e.edad>=5 && !e.grave){ e.grave=true; forzar(S,'estado-infeccion-grave'); } }
    if(tipo==='congelamiento'){ S.cuerpo=Math.max(0,S.cuerpo-2); }
    if(tipo==='torcedura'){ S.cuerpo=Math.max(0,S.cuerpo-(e.grave?4:2)); if(e.edad>=6 && !e.grave) e.grave=true; }
  }
  // hipotermia: la barra de Calor manda
  if(S.calor<=25 && !S.flags['aviso-hipotermia']){ S.flags['aviso-hipotermia']=true; forzar(S,'estado-hipotermia'); }
  if(S.calor<=12 && !S.flags['aviso-hipotermia-grave']){ S.flags['aviso-hipotermia-grave']=true; forzar(S,'estado-hipotermia-grave'); }
  if(S.calor>40){ delete S.flags['aviso-hipotermia']; delete S.flags['aviso-hipotermia-grave']; }
}

// lo que la noche hace con el cuerpo
function noche(S){
  const w=S.mundo, fuego=w.fuego>0 && w.fuegoZona===S.zona, abrigo=fuego || ZONAS[S.zona].refugio>=.5;
  if(S.flags['botas-mojadas'] && !fuego){
    if(!S.estados.pies) S.estados.pies={t:0, activo:true, grave:false, edad:0};
    else S.estados.pies.grave=true;
    forzar(S,'estado-pies');
  }
  if(S.flags['botas-mojadas'] && fuego) delete S.flags['botas-mojadas'];     // las botas se secan junto al fuego
  if(w.clima==='despejado' && !abrigo && S.calor<32 && !S.estados.congelamiento){
    S.estados.congelamiento={t:0, activo:true, grave:false, edad:0};
    forzar(S,'estado-congelamiento');
  }
}

// no se usa: las cartas forzadas ya quedan en la cola desde paso() y noche()
function vencer(S){}

// la causa de muerte cuando una barra llega a cero con un estado activo
function causa(S,barra){
  const a=t=>S.estados[t]&&S.estados[t].activo;
  if(barra==='agua' && a('diarrea')) return 'diarrea';
  if(barra==='cuerpo' && a('infeccion')) return 'infeccion';
  if(barra==='cuerpo' && a('pies')) return 'pies';
  return null;
}
return { iniciar, curar, paso, noche, vencer, causa, cartasDe };
})();
