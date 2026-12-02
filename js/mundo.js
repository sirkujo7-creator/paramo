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
  let frio = Math.max(0, 9 - w.temperatura) * .42 * (1 + w.viento*.6);
  if(S.flags.mojado) frio *= 1.6;
  frio *= 1 - ZONAS[zona].refugio*.6;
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
function noche(S, zona){
  const w=S.mundo, fx={cuerpo:0,agua:-6,calor:0,mente:0};
  const fuegoAqui = w.fuego>0 && w.fuegoZona===zona;
  let perdida = 22 + (w.clima==='despejado'?6:0) + (S.flags.mojado?12:0);
  perdida *= 1 - ZONAS[zona].refugio*.55;
  if(fuegoAqui) perdida -= 13*Math.min(1,w.fuego) + Math.min(2,w.leña)*3;
  if(S.flags.aislado) perdida -= 6;                // cama de pajonal: menos frío desde el suelo
  if(S.flags.perro) perdida -= 5;
  if(S.objetos.includes('lona')) perdida -= 5;
  fx.calor = -Math.max(4, Math.round(perdida));
  // dormir aislado del suelo o bajo techo de roca repone algo; en el suelo pelado, se pierde
  fx.cuerpo = (S.flags.aislado || ZONAS[zona].refugio>=.5) ? 6 : -4;
  if(fuegoAqui) fx.cuerpo += 3;
  fx.mente = fuegoAqui ? 4 : -6;
  // el fuego no dura la noche sin leña
  w.fuego = Math.max(0, w.fuego - (w.leña>=2 ? .3 : .8)); w.leña = Math.max(0, w.leña-2);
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
  if(tipo==='turbera'){ w.turbera=Math.max(0,w.turbera-n); w.diferidos.push({dia:S.dia+1, tipo:'arroyo'}); }
}

// lo que el motor necesita del clima
function vista(w){
  const v = {};
  if(w.clima==='niebla') Object.assign(v,{ niebla:.62 });
  if(w.clima==='llovizna') Object.assign(v,{ lluvia:1, niebla:.28 });
  if(w.clima==='granizo') Object.assign(v,{ lluvia:2, niebla:.2, viento:.6, rafagas:.5 });
  if(w.clima==='despejado') Object.assign(v,{ niebla:.03 });
  return v;
}
const NOMBRE_CLIMA = { despejado:'cielo despejado', niebla:'niebla', llovizna:'llovizna', granizo:'granizo' };

return { nuevo, paso, noche, amanecer, dañar, vista, NOMBRE_CLIMA };
})();
