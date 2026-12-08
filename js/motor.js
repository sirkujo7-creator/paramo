/* =====================================================================
   MOTOR PÁRAMO v2 — WebGL2, sin dependencias.
   Compone el arte pintado (arte/capas, las páginas de arte/atlas*.webp) por capas:
   cielo día/noche → cordilleras con parallax y niebla entre ellas →
   suelo → frailejones, pajonal, personaje y objetos ordenados por
   profundidad → niebla cercana → partículas → posproceso.
   Un solo campo de viento mueve todo. La hora del día se obtiene
   recoloreando (luz ambiente, bruma, resplandor del horizonte, noche).
   Coordenadas de escena: 400 × 500 unidades, y hacia abajo.
   ===================================================================== */
const Motor = (() => {
'use strict';
const HZ = 330;                       // horizonte aproximado del suelo pintado
const RUTA = 'arte/';
let gl, cv, host, prog = {}, buf = {}, tex = {}, fbo, fboTex, fotoFbo, fotoTex, cw = 0, ch = 0, cover = [1, 0, 0], quality = 1;
let T = 0, last = 0, running = false, nMed = 0, accMed = 0, medido = false;
let estado = () => ({ calor: 50, mente: 50, huella: 0 });
const W = {};

/* ---------------- LUZ POR MOMENTO DEL DÍA ---------------- */
// amb: luz ambiente sobre todo lo pintado · fog: color de la niebla · glow: resplandor del horizonte
// sun: posición del sol (o la luna) · night: mezcla con el cielo nocturno · haze: bruma de distancia
const LUZ = [
  { nombre:'madrugada', amb:[.8,.81,.88], fog:[.78,.79,.84], glowCol:[1,.78,.6],  glow:.32, sun:[300,250], night:.2,  sky:[.86,.87,.93], haze:.3,  sat:.96, exp:1.0 },
  { nombre:'mañana',    amb:[1,1,1],       fog:[.88,.9,.9],   glowCol:[1,.95,.86], glow:.22, sun:[318,95],  night:0,   sky:[1,1,1],       haze:.24, sat:1.0, exp:1.02 },
  { nombre:'mediodía',  amb:[1.05,1.05,1.04], fog:[.93,.94,.93], glowCol:[1,1,1],  glow:.14, sun:[200,50],  night:0,   sky:[1.04,1.04,1.04], haze:.3, sat:.95, exp:1.03 },
  { nombre:'tarde',     amb:[1,.9,.8],     fog:[.9,.84,.79],  glowCol:[1,.78,.55], glow:.38, sun:[92,255],  night:.08, sky:[1,.92,.86],   haze:.3,  sat:1.0, exp:1.0 },
  { nombre:'noche',     amb:[.34,.38,.54], fog:[.26,.3,.42],  glowCol:[.55,.65,.95], glow:.16, sun:[318,52], night:1,  sky:[1,1,1],       haze:.26, sat:.88, exp:1.08 }   // luz de luna: se ve el suelo y la figura
];
const lerp=(a,b,k)=>a+(b-a)*k;
// acercamiento de la cámara al viajero cuando se ve el mundo (no las pinturas)
const CERCA=1.75;
function mezclarLuz(a,b,k){ const o={}; for(const key in a){ const va=a[key], vb=b[key];
  o[key]=Array.isArray(va)?va.map((v,i)=>lerp(v,vb[i],k)):(typeof va==='number'?lerp(va,vb,k):vb); } return o; }

/* ---------------- ESCENARIO ---------------- */
// escala de profundidad: 0 en el horizonte, 1 en el borde inferior
const prof = y => Math.max(0, Math.min(1.2, (y - 318) / 182));
const escala = y => .28 + 1.45 * Math.pow(prof(y), 1.1);
// unidades de escena por píxel del atlas, a escala 1
const UPX = { frailejon:.17, pajonal:.066, persona:.119, moto:.075, fogata:.07, jarro:.05 };
// dónde se pone el personaje según su postura (el juego elige la postura)
const POSTURAS = {
  pie:      { pose:'pie',      x:196, y:378 },
  agachado: { pose:'agachado', x:182, y:414 },
  sentado:  { pose:'sentado',  x:214, y:390 },
  // posturas completas (arte/sprites/personaje-posturas-*.png)
  dormir:   { pose:'dormir',   x:206, y:396 },
  soplar:   { pose:'soplar',   x:228, y:398 },
  reparar:  { pose:'reparar',  x:280, y:384 },
  tiritar:  { pose:'tiritar',  x:196, y:378 },
  escribir: { pose:'escribir', x:214, y:392 },
  cojear:   { pose:'cojear',   x:196, y:380 },
  visera:   { pose:'visera',   x:196, y:378 },
  tendido:  { pose:'tendido',  x:200, y:404 },
  // figura completa animada por deformación (js/esqueleto.js): de perfil caminando, o quieta
  // caminata por cuadros dibujados (arte/sprites/personaje-camina*.png)
  camina:   { cuadros:'caminaP', n:6, fps:7.5, avance:.95, x:196, y:382 },
  alejarse: { cuadros:'caminaE', n:6, fps:7.5, avance:0,   x:196, y:382 },
  // figura deformable (respaldo y pruebas)
  caminaMalla: { malla:'neutroP', anim:'caminar', x:196, y:382 },
  perfil:   { malla:'neutroP', anim:'quieto',  x:196, y:382 }
};
const FOGATA = [262,394];                 // se mueve según el suelo (SUELOS)
// lo que cada suelo pintado trae: dónde está su fogata y qué partes son agua (ahí no nace pajonal)
const SUELOS = {
  suelo:            { fogata:[262,394], agua:[{x:272,y:433,rx:132,ry:44}] },
  'suelo-laguna':   { fogata:[262,394], agua:[{x:200,y:338,rx:240,ry:22}], posturas:{ agachado:[204,364] } },
  'suelo-refugio':  { fogata:[221,421], agua:[] },
  // ilustraciones: su fuego pintado ilumina a las figuras que se ponen encima
  'campamento-noche': { fogata:[214,272], agua:[] },
};
// frailejones: [x, y, sprite, grupo]; el grupo decide en qué densidades aparece
// grupo 0 = siempre, 1 = normal y denso, 2 = solo denso
const FRAILES = [
  [30,338,'frailejon2',0],[72,342,'frailejon3',1],[118,336,'frailejon1',0],[160,346,'frailejon3',1],[250,347,'frailejon2',1],
  [292,340,'frailejon2',0],[342,337,'frailejon3',1],[384,344,'frailejon1',0],
  [46,372,'frailejon1',1],[132,360,'frailejon2',1],[338,364,'frailejon2',1],[374,392,'frailejon1',1],
  [-4,512,'frailejon1',1],[404,488,'frailejon2',1],
  [94,352,'frailejon1',2],[204,342,'frailejon2',2],[228,354,'frailejon3',2],[312,352,'frailejon1',2],[16,420,'frailejon2',2],
  [392,430,'frailejon1',2],[150,372,'frailejon3',2],[60,470,'frailejon1',2]
];
const DENSIDAD = { ninguno:-1, pocos:0, normal:1, denso:2 };
// configuración por defecto de una escena; el juego manda solo lo que cambia
const CFG_BASE = { nubes:0, postura:'pie', fuego:0, fogata:false, moto:true, frailejones:'normal', pajonal:1, desnudos:0,
  viento:.3, rafagas:.2, niebla:.06, abrir:false, lluvia:0, rachas:false, roca:false };

/* ---------------- GLSL ---------------- */
const COMUN = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uCover; uniform vec3 uCam; uniform float uTime, uWind, uGust;
uniform vec2 uFirePos; uniform float uFire, uFireRad;
const vec2 CC=vec2(200.,300.);
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(17.1,9.3); a*=.5; } return v; }
vec2 toScene(vec2 frag,float par){ vec2 px=vec2(frag.x,uRes.y-frag.y); vec2 sv=(px-uCover.yz)/uCover.x; return (sv-CC-uCam.xy*par)/uCam.z+CC; }
vec4 toClip(vec2 sp,float par){ vec2 sv=(sp-CC)*uCam.z+CC+uCam.xy*par; vec2 px=sv*uCover.x+uCover.yz; return vec4(px.x/uRes.x*2.-1.,1.-px.y/uRes.y*2.,0.,1.); }
float windAt(float x){ return uWind+uGust*(.55+.45*sin(x*.028-uTime*2.1))+.16*(noise(vec2(x*.02-uTime*.9,3.))-.5); }
vec3 fireLight(vec2 p){ float d=distance(p,uFirePos); return vec3(1.,.55,.24)*uFire*pow(max(0.,1.-d/uFireRad),1.6); }
`;
const VS_QUAD = `#version 300 es
in vec2 aQ; void main(){ gl_Position=vec4(aQ,0.,1.); }`;

// Cielo: mezcla día/noche, tinte y resplandor del horizonte
const FS_CIELO = COMUN + `
uniform sampler2D uDia, uNoche; uniform float uNight, uGlow, uNubes; uniform vec3 uSky, uGlowCol; uniform vec2 uSun; out vec4 o;
void main(){
  vec2 p=toScene(gl_FragCoord.xy,.1);
  vec2 uv=(p-vec2(200.,250.))/vec2(432.,540.)+.5; uv.x+=uTime*.0012;
  vec3 d=texture(uDia,uv).rgb*uSky, n=texture(uNoche,uv+vec2(-uTime*.0012,0.)).rgb;
  n*=1.+.35*smoothstep(.75,1.,dot(n,vec3(.33)))*sin(uTime*2.+hash(floor(uv*400.))*30.);
  // cielo cubierto: las nubes tapan estrellas y luna, de día y de noche
  float nb=fbm(vec2(p.x*.006-uTime*.004,p.y*.012));
  n=mix(n,vec3(.07,.08,.11)+nb*.05,uNubes*.92);
  d=mix(d,vec3(dot(d,vec3(.33)))*.92,uNubes*.5);
  vec3 c=mix(d,n,uNight);
  float dist=distance(p,uSun);
  c+=uGlowCol*uGlow*(exp(-dist/90.)*.9+exp(-dist/260.)*.35);
  c+=uGlowCol*uGlow*.45*smoothstep(120.,320.,p.y);
  o=vec4(c,1.);
}`;

// Capas y sprites pintados (premultiplicados)
const VS_CAPA = COMUN + `
in vec2 aC; in vec4 aR; in vec4 aU; in vec4 aP; in vec4 aF;
out vec2 vUV; out vec2 vW; out float vHaze; out float vFire; out float vSide;
uniform vec2 uSun;
void main(){
  // aR.xy es la posición del pivote; aF.zw, el pivote dentro de la pieza (0-1); aF.y, el giro
  vec2 l=vec2((aC.x-aF.z)*aR.z,(aC.y-aF.w)*aR.w);
  float k=pow(1.-aC.y,2.);
  l.x+=k*aP.x*(windAt(aR.x)*1.2+sin(uTime*1.3+aP.w)*.12)*aR.w*.06;
  float cg=cos(aF.y), sg=sin(aF.y); l=vec2(l.x*cg-l.y*sg, l.x*sg+l.y*cg);
  vec2 w=aR.xy+l;
  gl_Position=toClip(w,aP.y);
  vUV=mix(aU.xy,aU.zw,aC); vW=w; vHaze=aP.z; vFire=aF.x;
  vSide=(uSun.x>aR.x)?aC.x:1.-aC.x;
}`;
// Malla con esqueleto: cada vértice lo mueven dos huesos (rotación + traslación en px de la hoja)
const VS_MALLA = COMUN + `
in vec2 aPos; in vec2 aUV; in vec3 aHP;
uniform vec4 uHueso[24]; uniform vec4 uFig; uniform vec2 uPies; uniform vec3 uFig2;
out vec2 vUV; out vec2 vW; out float vHaze; out float vFire; out float vSide;
vec2 mover(vec4 b, vec2 p){ return vec2(b.x*p.x-b.y*p.y+b.z, b.y*p.x+b.x*p.y+b.w); }
void main(){
  vec4 A=uHueso[int(aHP.x+.5)], B=uHueso[int(aHP.y+.5)];
  vec2 p=mover(A,aPos)*aHP.z+mover(B,aPos)*(1.-aHP.z);
  vec2 w=uFig.xy+vec2((p.x-uPies.x)*uFig.w, p.y-uPies.y)*uFig.z;
  gl_Position=toClip(w,uFig2.x);
  vUV=aUV; vW=w; vHaze=uFig2.y; vFire=uFig2.z; vSide=.5;
}`;
const FS_CAPA = COMUN + `
uniform sampler2D uTex; uniform vec3 uAmb, uHazeCol, uGlowCol; uniform float uHazeAmt, uGlow, uRim;
in vec2 vUV; in vec2 vW; in float vHaze; in float vFire; in float vSide; out vec4 o;
void main(){
  vec4 t=texture(uTex,vUV); if(t.a<.004) discard;
  vec3 c=t.rgb*uAmb;
  c+=t.rgb*uGlowCol*pow(vSide,3.)*uRim*uGlow*.5;
  c+=t.rgb*fireLight(vW)*1.7*vFire;
  c=mix(c,uHazeCol*t.a,clamp(vHaze*uHazeAmt,0.,1.));
  o=vec4(c,t.a);
}`;

// Niebla: bandas entre cordilleras y niebla cercana
const FS_NIEBLA = COMUN + `
uniform float uY, uAncho, uDens, uPar, uThick, uOpen; uniform vec3 uFogCol, uGlowCol; uniform float uGlow; uniform vec2 uSun; out vec4 o;
void main(){
  vec2 p=toScene(gl_FragCoord.xy,uPar);
  float drift=uTime*(.01+uWind*.03);
  float d;
  if(uThick<0.){
    d=exp(-pow((p.y-uY)/uAncho,2.))*uDens*(.35+.95*fbm(vec2(p.x*.006-drift,p.y*.03)));
  } else {
    float n=fbm(vec2(p.x*.005-drift*1.4,p.y*.012+uTime*.008));
    d=uThick*(.5+.65*n)*smoothstep(150.,330.,p.y);
    float wisp=smoothstep(.6,.82,fbm(vec2(p.x*.011-uTime*(.05+uWind*.25),p.y*.055)));
    d+=wisp*(.05+uWind*.12)*smoothstep(320.,350.,p.y)*(1.-smoothstep(440.,520.,p.y));
    if(uOpen>.001){
      float R=uOpen*260.;
      float dist=length((p-vec2(205.,340.))*vec2(1.,1.25))+(fbm(p*.018)-.5)*90.;
      d*=mix(1.,smoothstep(R*.15,R*1.15,dist),smoothstep(0.,.05,uOpen));
    }
  }
  float a=clamp(d,0.,.96);
  vec3 c=uFogCol+uGlowCol*uGlow*exp(-distance(p,uSun)/220.)*.35+fireLight(p)*.25;
  o=vec4(c*a,a);
}`;

const VS_PART = COMUN + `
in vec2 aC; in vec4 aP; in vec4 aQ; in vec4 aK; out vec2 vUV; out vec4 vK; out float vSoft;
void main(){ vec2 l=(aC-.5)*aP.zw; float a=aQ.x; l=vec2(l.x*cos(a)-l.y*sin(a),l.x*sin(a)+l.y*cos(a));
  gl_Position=toClip(aP.xy+l,1.); vUV=aC; vK=aK; vSoft=aQ.y; }`;
const FS_PART = `#version 300 es
precision highp float; in vec2 vUV; in vec4 vK; in float vSoft; out vec4 o;
void main(){ float d=length(vUV*2.-1.); float a=(1.-smoothstep(vSoft,1.,d))*vK.a; o=vec4(vK.rgb*a,a); }`;

const FS_POST = COMUN + `
uniform sampler2D uScene, uFoto; uniform float uSat, uExp, uFundido; out vec4 o;
// durante un cambio de escena, la imagen anterior se disuelve sobre la nueva
vec3 S(vec2 uv){ vec3 c=texture(uScene,uv).rgb; return uFundido>.001 ? mix(c,texture(uFoto,uv).rgb,uFundido) : c; }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=S(uv);
  vec3 b=vec3(0.);
  for(int i=0;i<10;i++){ float a=float(i)*.6283; vec2 d=vec2(cos(a),sin(a));
    b+=max(S(uv+d*8./uRes)-.78,0.)+max(S(uv+d*18./uRes)-.78,0.)*.6; }
  c+=b/10.*.25;
  c*=uExp;
  float L=dot(c,vec3(.299,.587,.114)); c=mix(vec3(L),c,uSat);
  c+=(hash(gl_FragCoord.xy+fract(uTime)*100.)-.5)*.012;
  vec2 v=uv-.5; c*=1.-dot(v,v)*.4;
  o=vec4(c,1.);
}`;

/* ---------------- UTILIDADES GL ---------------- */
function compilar(tipo,src){ const s=gl.createShader(tipo); gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function programa(vs,fs){ const p=gl.createProgram(); gl.attachShader(p,compilar(gl.VERTEX_SHADER,vs)); gl.attachShader(p,compilar(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u={}; p.loc=n=>(n in p.u)?p.u[n]:(p.u[n]=gl.getUniformLocation(p,n)); return p; }
function set(p,n,v){ const l=p.loc(n); if(l===null) return;
  if(typeof v==='number') gl.uniform1f(l,v); else if(v.length===2) gl.uniform2fv(l,v); else if(v.length===3) gl.uniform3fv(l,v); else gl.uniform4fv(l,v); }
function vao(f){ const v=gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; }
function attr(p,nombre,b,tam,paso,desp,div){ const l=gl.getAttribLocation(p,nombre); if(l<0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,tam,gl.FLOAT,false,paso*4,desp*4); gl.vertexAttribDivisor(l,div||0); }
function cargarImagen(ruta){ return new Promise((ok,mal)=>{ const im=new Image(); im.onload=()=>{ (im.decode?im.decode():Promise.resolve()).then(()=>ok(im),()=>ok(im)); }; im.onerror=()=>mal(new Error('No se pudo cargar '+ruta)); im.src=ruta; }); }
// capas que pueden no existir todavía (suelos por zona, ilustraciones): se piden la primera vez
// que una escena las nombra; mientras no carguen, o si faltan, se usa el respaldo.
const OPCIONALES={};
// las ilustraciones de momentos (sin transparencia) van en WebP: ~250 KB en vez de ~2,2 MB en PNG
function opcional(nombre){
  if(!nombre) return null;
  if(!(nombre in OPCIONALES)){ OPCIONALES[nombre]=undefined;
    cargarImagen(RUTA+'capas/'+nombre+(nombre.startsWith('momento-')?'.webp':'.png')).then(im=>{ OPCIONALES[nombre]=textura(im);
      if(W.cfg&&W.cfg.ilustracion===nombre&&!W.pendiente){ tomarFoto(1.4); W.cam0=false; }
      if(W.cfg) construirMundo(); }, ()=>OPCIONALES[nombre]=null); }
  return OPCIONALES[nombre]||null;
}
function textura(img){
  const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  t.w=img.width; t.h=img.height; return t;
}
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

/* ---------------- INSTANCIAS ---------------- */
// por instancia: aR (x, y base, ancho, alto) · aU (uv) · aP (viento, parallax, bruma, fase) · aF (recibe fuego, -, -, -)
const STRIDE=16;
function uvAtlas(n){ const [x,y,w,h,pg]=ATLAS[n], [W0,H0]=ATLAS_TAMS[pg||0]; return [x/W0,y/H0,(x+w)/W0,(y+h)/H0]; }
// páginas del atlas: la base se carga al inicio; las demás, la primera vez que una escena las usa
const PAGINAS_TEX=[];
function paginaTex(i){
  if(!i) return tex.atlas;
  if(!(i in PAGINAS_TEX)){ PAGINAS_TEX[i]=null;
    cargarImagen(RUTA+ATLAS_PAGINAS[i]).then(im=>{ PAGINAS_TEX[i]=textura(im); }, ()=>{}); }
  return PAGINAS_TEX[i];
}
function sprite(n,x,y,upx,opt={}){
  const [, , w,h]=ATLAS[n]; const s=(opt.s||escala(y))*(opt.mult||1);
  const sx=(opt.flip?-1:1);
  const uv=uvAtlas(n); const u=sx<0?[uv[2],uv[1],uv[0],uv[3]]:uv;
  return { y, pg:ATLAS[n][4]||0, d:[x, y, w*upx*s*(opt.esX||1), h*upx*s*(opt.esY||1), ...u, opt.viento||0, opt.par||.85, opt.bruma!=null?opt.bruma:Math.pow(1-Math.min(1,prof(y)),3)*.8, opt.fase||0, opt.fuego!=null?opt.fuego:1, 0,.5,1] };
}
let PAJONAL=[];
function generarPajonal(factor){
  const r=rng(23), out=[];
  const agua=(SUELOS[W.cfg.suelo||'suelo']||{}).agua||[];
  const libre=(x,y)=>{ if(agua.some(e=>((x-e.x)/e.rx)**2+((y-e.y)/e.ry)**2<1.05)) return false;
    const aj=Object.values((SUELOS[W.cfg.suelo||'suelo']||{}).posturas||{}).map(([x,y])=>({x,y}));
    return ![...Object.values(POSTURAS),...aj].some(p=>Math.hypot(x-p.x,(y-p.y)*1.6)<22) && Math.hypot(x-FOGATA[0],(y-FOGATA[1])*1.6)>20; };
  let i=0; const n=Math.round(46*factor);
  while(out.length<n && i++<900){
    const y=336+164*Math.pow(r(),.8), x=r()*430-15;
    if(!libre(x,y)) continue;
    out.push([x,y,'pajonal'+(1+Math.floor(r()*6)),r()<.5,r()*6.28,.85+r()*.4]);
  }
  PAJONAL=out;
}
// orden en que se desnudan los frailejones según la huella (los más visibles primero)
const ORDEN_DESNUDOS=[9,11,8,10,1,3,4,15,0,6,12];
// las hojas de otras personas vienen a otra resolución: alto en el atlas de su figura de pie,
// para que una persona de pie mida lo mismo que el viajero (pie: 712 px). Prefijo más largo gana.
// alto en el atlas de la figura de pie de cada hoja, dividido por la estatura relativa de la persona
// (viajero = 1): así una persona de pie mide lo que debe junto al viajero (pie: 712 px). Prefijo más largo gana.
const ALTO_DE_PIE = { 'calla-':314/1.04, 'calla-camina':362/1.04, 'habla-':353/1.02, 'habla-camina':344/1.02,
  'ruben-':365/.98, 'ruben-camina':386/.98, 'wilson-':363/1.02, 'wilson-camina':401/1.02, 'yesenia-':346/.94, 'yesenia-camina':396/.94,
  'matilde-':354/.95, 'abelardo-':349/.96, 'abelardo-camina':384/.96,
  'mula-':315/1.02, 'mula-camina':193/1.0, 'perro-':214/.5, 'perro-camina':157/.5, 'perro-trota':148/.48,   // perro criollo: la cabeza a la altura de la cadera; mula cargada: tan alta como una persona
  'aurora-':292, 'oso-':179/.5, 'oso-camina':135/.5, 'jauria-':162/.36 };   // osa andina: a cuatro patas ~85 cm hasta la cabeza; de pie ~1,4 m 
function upxPersona(n){
  let ref=0, largo=-1;
  for(const k in ALTO_DE_PIE) if(n.startsWith(k)&&k.length>largo){ largo=k.length; ref=ALTO_DE_PIE[k]; }
  return ref?UPX.persona*712/ref:UPX.persona;
}
function construirMundo(){
  const c=W.cfg, lista=[], nivel=DENSIDAD[c.frailejones]??1;
  const desnudos=new Set(ORDEN_DESNUDOS.slice(0,Math.max(0,c.desnudos|0)));
  const pintada=c.ilustracion&&opcional(c.ilustracion); // la ilustración ya trae su paisaje
  if(!pintada) FRAILES.forEach(([x,y,n,g],i)=>{
    if(g>nivel) return;
    lista.push(sprite(desnudos.has(i)?'frailejonDesnudo':n,x,y,UPX.frailejon,{viento:.55,fase:i*1.7,flip:i%2===1}));
  });
  if(!pintada) PAJONAL.forEach(([x,y,n,flip,fase,m])=>lista.push(sprite(n,x,y,UPX.pajonal,{viento:2.2,fase,flip,mult:m})));
  if(c.moto&&!pintada) lista.push(sprite('moto',318,370,UPX.moto,{flip:true}));
  if(!pintada&&(c.fogata||c.fuego>0)){ lista.push(sprite('fogata',FOGATA[0],FOGATA[1]+4,UPX.fogata)); lista.push(sprite('jarro',FOGATA[0]+22,FOGATA[1]+7,UPX.jarro)); }
  // otras personas (mineros, hombres del patrón…): solo si su recorte ya está en el atlas
  W.andan=[];
  (c.personas||[]).forEach(p=>{ if(!ATLAS[p.n]||(p.sinIlustracion&&pintada)) return;
    if(p.anda&&ATLAS[p.anda.cuadros+'1']) W.andan.push({ p, t0:T });          // entra caminando: se dibuja cuadro a cuadro
    else lista.push(sprite(p.n,p.x,p.y,p.upx||upxPersona(p.n),{flip:p.flip,viento:0,s:p.s})); });
  // cosas: alto = su altura real en estaturas de persona (1 = 1,70 m); si no, upx (antiguo)
  (c.cosas||[]).forEach(p=>{ if(!ATLAS[p.n]||(p.sinIlustracion&&pintada)) return;
    const upx=p.alto ? p.alto*712*UPX.persona/ATLAS[p.n][3] : (p.upx||.1)*.5;
    lista.push(sprite(p.n,p.x,p.y,upx,{flip:p.flip,viento:0,esY:p.aplasta})); });   // aplasta: lo que está tendido en el suelo (huellas), visto en perspectiva
  W.mundo=lista;
  lista.forEach(o=>paginaTex(o.pg)); W.andan.forEach(({p})=>paginaTex(ATLAS[p.n][4]||0));   // pide ya las páginas que la escena usa
}
// personas que entran caminando: anda:{ desde, cuadros, avance, fps, espera }
// van de «desde» hasta su x con los cuadros de su hoja de caminata y ahí quedan en su postura (n).
// avance: cuánto se desplaza por ciclo de pasos, en alturas de la figura (gente ~.9; perro y mula, más)
function andantes(){
  return (W.andan||[]).map(({p,t0})=>{
    const A=p.anda, n=6, fps=A.fps||7, c=A.cuadros, desde=A.desde??(p.x<200?-40:440);
    const dir=Math.sign(p.x-desde)||1, alto=ATLAS[c+'1'][3]*upxPersona(c+'1')*(p.s||escala(p.y));
    const vel=(A.avance||.9)*alto/(n/fps), t=Math.max(0,T-t0-(A.espera||0));
    const recorrido=vel*t, falta=Math.abs(p.x-desde);
    if(recorrido>=falta) return sprite(p.n,p.x,p.y,p.upx||upxPersona(p.n),{flip:p.flip,viento:0,s:p.s});
    const nombre=c+(Math.floor(t*fps)%n+1);
    return sprite(nombre,desde+dir*recorrido,p.y,upxPersona(nombre),{flip:dir<0,viento:0,s:p.s});
  });
}
// la postura con el lugar que le da el suelo de la zona (p. ej. agacharse a beber en la orilla)
function posturaAqui(nombre){
  const ps=POSTURAS[nombre]||POSTURAS.pie, aj=((SUELOS[W.cfg&&W.cfg.suelo||'suelo']||{}).posturas||{})[nombre];
  return aj?Object.assign({},ps,{x:aj[0],y:aj[1]}):ps;
}
function personaje(t,s,wind){
  if(W.paseo) return caminaCuadros(POSTURAS.camina,t,s,W.paseo.x);
  // en una ilustración pintada el viajero no se dibuja (la pintura es el plano general)
  if(W.cfg.ilustracion&&opcional(W.cfg.ilustracion)) return { sps:[], cabeza:[-500,-500], frio:0 };
  const ps=posturaAqui(W.cfg.postura);
  if(ps.malla) return figuraMalla(ps,t,s,wind);
  if(ps.cuadros) return caminaCuadros(ps,t,s);
  const frio=Math.max(0,Math.min(1,(36-s.calor)/16)), abat=Math.max(0,Math.min(1,(34-s.mente)/18));
  const resp=1+Math.sin(t*1.65)*.012;
  const temblor=frio>0?(Math.random()-.5)*frio*.8:0;
  const sp=sprite(ps.pose,ps.x+temblor,ps.y,UPX.persona,{esY:resp*(1-abat*.05),esX:1+abat*.03,viento:0});
  const w=sp.d[2], h=sp.d[3];
  const cab = ps.pose==='pie'?[0,-h*.9]: ps.pose==='agachado'?[w*.2,-h*.78]:[w*.12,-h*.86];
  return { sps:[sp], cabeza:[ps.x+cab[0], ps.y+cab[1]], frio };
}

/* ---------------- FIGURA CON ESQUELETO (deformación) ----------------
   js/esqueleto.js trae una malla sobre la figura completa y dos huesos por vértice.
   Aquí se mueven los huesos (cinemática directa desde la cadera) y la tarjeta
   gráfica dobla la imagen: sin cortes, las uniones se estiran como la tela. */
const MALLAS={};
function prepararMalla(nombre){
  const E=ESQUELETO[nombre], capas=[];
  E.capas.forEach(C=>{
    const r=ATLAS[C.atlas]; if(!r) return;
    const [x0,y0,x1]=C.caja, esc=(r[2]-12)/(x1-x0), n=C.v.length/2, d=new Float32Array(n*7);
    for(let i=0;i<n;i++){ const x=C.v[2*i], y=C.v[2*i+1];
      d.set([x,y,(r[0]+6+(x-x0)*esc)/ATLAS_TAM[0],(r[1]+6+(y-y0)*esc)/ATLAS_TAM[1],C.h[2*i],C.h[2*i+1],C.p[i]],i*7); }
    const vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);
    const ib=gl.createBuffer();
    const v=vao(()=>{ const p=prog.malla; attr(p,'aPos',vb,2,7,0,0); attr(p,'aUV',vb,2,7,2,0); attr(p,'aHP',vb,3,7,4,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(C.i),gl.STATIC_DRAW); });
    capas.push({ vao:v, nIdx:C.i.length });
  });
  const idx={}; E.huesos.forEach((h,i)=>idx[h.nombre]=i);
  const arriba=Math.min(...E.capas.map(C=>C.caja[1]));
  MALLAS[nombre]={ E, capas, idx, alto:E.pies[1]-arriba, huesos:new Float32Array(24*4) };
}
// ang: ángulo local de cada hueso (radianes, + = sentido del reloj); mov: traslación de la cadera en px de la hoja
function posar(M,ang,mov){
  const H=M.E.huesos, A=new Float32Array(H.length), J=new Float32Array(H.length*2);
  H.forEach((h,i)=>{
    const a=(ang[h.nombre]||0)+(h.padre>=0?A[h.padre]:0); A[i]=a;
    if(h.padre<0){ J[2*i]=h.reposo[0]+mov[0]; J[2*i+1]=h.reposo[1]+mov[1]; }
    else { const p=h.padre, ap=A[p], c=Math.cos(ap), sn=Math.sin(ap), dx=h.reposo[0]-H[p].reposo[0], dy=h.reposo[1]-H[p].reposo[1];
      J[2*i]=J[2*p]+dx*c-dy*sn; J[2*i+1]=J[2*p+1]+dx*sn+dy*c; }
    const c=Math.cos(a), sn=Math.sin(a), rx=h.reposo[0], ry=h.reposo[1];
    M.huesos.set([c,sn,J[2*i]-(c*rx-sn*ry),J[2*i+1]-(sn*rx+c*ry)],i*4);
  });
  return J;
}
// animaciones: devuelven los ángulos de los huesos y el movimiento de la cadera
const ANIM = {
  caminar(t,frio,abat,wind){
    const f=t*Math.PI*2*.85, s=Math.sin(f), c=Math.cos(f), ida=(1-c)/2;
    return { mov:[0,-Math.abs(s)*14], ang:{
      torso:.035+abat*.1+Math.sin(2*f)*.012, cabeza:-.02+Math.sin(2*f+.6)*.012-abat*.04,
      musloC:.38*ida, piernaC:.6*Math.max(0,-s), pieC:-(.38*ida+.6*Math.max(0,-s))*.8,
      musloL:-.38*ida, piernaL:.6*Math.max(0,s), pieL:(.38*ida-.6*Math.max(0,s))*.8,
      brazoC:.08-.3*ida, antebrazoC:-.12*ida, manoC:-.05*ida,
      brazoL:-.04+.1*ida, antebrazoL:-.06*(1-ida), manoL:0,   // el brazo lejano apenas se mueve: va detrás del cuerpo
      bufanda:-.12-wind*.25+Math.sin(2*f+1)*.08, mochila:Math.sin(2*f)*.03 } };
  },
  quieto(t,frio,abat,wind){
    const r=Math.sin(t*1.65), sh=()=>frio>0?(Math.random()-.5)*frio*.03:0;
    return { mov:[0,r*1.5], ang:{
      torso:.01+abat*.12+r*.006+sh(), cabeza:Math.sin(t*.37)*.035-abat*.06+sh(),
      brazoC:Math.sin(t*.8)*.012+sh(), brazoL:-Math.sin(t*.8)*.012+sh(), antebrazoC:sh(), antebrazoL:sh(),
      bufanda:-wind*.3+Math.sin(t*2.1)*.05+Math.sin(t*5.3)*.02*wind, mochila:0 } };
  }
};
function figuraMalla(ps,t,s,wind){
  const M=MALLAS[ps.malla]; if(!M) return { sps:[], cabeza:[ps.x,ps.y-50], frio:0 };
  const frio=Math.max(0,Math.min(1,(36-s.calor)/16)), abat=Math.max(0,Math.min(1,(34-s.mente)/18));
  const a=ANIM[ps.anim](t,frio,abat,wind);
  const J=posar(M,a.ang,a.mov);
  const k=714*UPX.persona*escala(ps.y)/M.alto;
  const tramo=150, x=(ps.anim!=='caminar'||W.cfg.enSitio) ? ps.x : ps.x-tramo/2+((t*7)%tramo);   // enSitio: sin avanzar
  const ci=M.idx.cabeza, pies=M.E.pies;
  const cabeza=[x+(J[2*ci]+60-pies[0])*k, ps.y+(J[2*ci+1]-20-pies[1])*k];
  return { sps:[], cabeza, frio, malla:{ M, x, y:ps.y, k, flip:1, bruma:Math.pow(1-Math.min(1,prof(ps.y)),3)*.8 } };
}
function dibujarMalla(m,comun,L){
  const p=prog.malla; gl.useProgram(p); comun(p);
  set(p,'uAmb',L.amb); set(p,'uHazeCol',L.fog); set(p,'uGlowCol',L.glowCol); set(p,'uHazeAmt',L.haze); set(p,'uGlow',L.glow); set(p,'uSun',L.sun); set(p,'uRim',1);
  gl.uniform1i(p.loc('uTex'),0); gl.bindTexture(gl.TEXTURE_2D,tex.atlas);
  gl.uniform4fv(gl.getUniformLocation(p,'uHueso[0]'),m.M.huesos);
  set(p,'uFig',[m.x,m.y,m.k,m.flip]); set(p,'uPies',m.M.E.pies); set(p,'uFig2',[.85,m.bruma,1]);
  m.M.capas.forEach(c=>{ gl.bindVertexArray(c.vao); gl.drawElements(gl.TRIANGLES,c.nIdx,gl.UNSIGNED_SHORT,0); });   // en orden: pierna trasera … brazo cercano
}

// caminata por cuadros: avanza a la velocidad del paso para que los pies no patinen
// avance = cuánto se desplaza por ciclo, en alturas de la figura
// velocidad de la caminata por cuadros: avanza lo que dan los pies en cada ciclo
const velCamina=ps=>ps.avance*714*UPX.persona*escala(ps.y)/(ps.n/ps.fps);
function caminaCuadros(ps,t,s,xFija){
  const i=Math.floor(t*ps.fps)%ps.n, nombre=ps.cuadros+(i+1);
  const vel=velCamina(ps);
  const tramo=150, x=xFija!=null ? xFija : (W.cfg.enSitio||!vel) ? ps.x : ps.x-tramo/2+((t*vel)%tramo);
  const frio=Math.max(0,Math.min(1,(36-s.calor)/16));
  const sp=sprite(nombre,x+(frio>0?(Math.random()-.5)*frio*.6:0),ps.y,UPX.persona,{viento:0});
  return { sps:[sp], cabeza:[x+sp.d[2]*.12, ps.y-sp.d[3]*.9], frio };
}

/* ---------------- PARTÍCULAS ---------------- */
const MAXP=900; let parts=[]; const pdata=new Float32Array(MAXP*12);
const emitir=o=>{ if(parts.length<MAXP) parts.push(Object.assign({age:0},o)); };
let tVaho=0,tHumo=0,tRacha=0,tChispa=0,motas=false;
function particulas(dt,wind,cab,frio,luz){
  const c=W.cfg;
  const frioAmb=(luz.night*.8+(W.m===0?.7:0)+(c.viento>.5?.4:0)+frio);
  tVaho+=dt; if(tVaho>3.8) tVaho=0;
  if(frioAmb>.2 && tVaho<.5 && Math.random()<.5 && !(c.ilustracion&&opcional(c.ilustracion)))
    emitir({x:cab[0]+2,y:cab[1]+2,vx:4+wind*14,vy:-3-Math.random()*2,life:2+Math.random(),s0:1.6,s1:8,rgb:[.95,.95,.93],a:.3*Math.min(1,frioAmb),soft:.15,add:0});
  if(W.fuego>.05&&!(W.cfg.ilustracion&&opcional(W.cfg.ilustracion))){
    const fx=FOGATA[0], fy=FOGATA[1]-2;
    for(let k=0;k<4;k++) emitir({x:fx+(Math.random()-.5)*7,y:fy,vx:(Math.random()-.5)*6+wind*12,vy:-20-Math.random()*18,life:.4+Math.random()*.4,s0:6.5,s1:.8,rgb:[1,.7,.3],a:.8*W.fuego,soft:.1,add:1,fire:1});
    tChispa+=dt; if(tChispa>.12){ tChispa=0; if(Math.random()<.6) emitir({x:fx+(Math.random()-.5)*4,y:fy-4,vx:(Math.random()-.5)*10+wind*28,vy:-22-Math.random()*18,life:1+Math.random()*1.3,s0:1,s1:.4,rgb:[1,.75,.35],a:.95,soft:0,add:1,spark:1}); }
    tHumo+=dt; if(tHumo>.3){ tHumo=0; emitir({x:fx,y:fy-10,vx:wind*22+(Math.random()-.5)*3,vy:-9-Math.random()*4,life:3.5+Math.random()*1.5,s0:3,s1:22,rgb:luz.night>.5?[.25,.26,.3]:[.55,.55,.53],a:.22,soft:.05,add:0}); }
  }
  if(c.lluvia>0){ const n=Math.round((c.lluvia===2?6:5)*dt*60*quality);
    for(let k=0;k<n;k++){ const x=Math.random()*460-30;
      if(c.lluvia===2) emitir({x,y:-10,vx:wind*40,vy:300+Math.random()*120,life:1.8,s0:2.6,s1:2.6,rgb:[.97,.98,1],a:.9,soft:.45,add:0,grav:1});
      else emitir({x,y:-10,vx:wind*60,vy:330+Math.random()*80,life:1.6,s0:.45,s1:.45,h:9,rgb:[.82,.86,.92],a:.36,soft:0,add:0,streak:1,lluvia:1}); } }
  if(c.rachas){ tRacha+=dt; if(tRacha>.18){ tRacha=0; const y=120+Math.random()*320;
    emitir({x:-30,y,vx:220+Math.random()*120,vy:(Math.random()-.5)*6,life:2.2,s0:40+Math.random()*60,s1:40,h:.9,rgb:[.95,.96,.94],a:.13*(1-luz.night*.6),soft:0,add:0,streak:1}); } }
  if(!motas){ motas=true; for(let k=0;k<60;k++) emitir({x:Math.random()*400,y:180+Math.random()*260,vx:0,vy:0,life:1e9,s0:1,s1:1,rgb:[1,.88,.6],a:0,soft:0,add:1,mote:1,ph:Math.random()*6.28}); }
  let n=0;
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i]; p.age+=dt;
    if(p.age>p.life){ parts.splice(i,1); continue; }
    if(p.mote){ p.x+=(wind*8+Math.sin(T*.3+p.ph)*2)*dt; p.y+=Math.cos(T*.4+p.ph)*2*dt; if(p.x>410) p.x=-10;
      p.aNow=luz.glow*.45*(1-luz.night)*(.5+.5*Math.sin(T*1.3+p.ph))*Math.max(0,1-Math.abs(p.y-300)/150); }
    else if(p.lluvia||p.grav){ p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.y>470+((p.x*7)%30)){ parts.splice(i,1); continue; } p.aNow=p.a*(1-luz.night*.25); }
    else { const k=p.age/p.life; if(p.spark) p.vy+=30*dt; p.x+=(p.vx+(p.fire?0:wind*6))*dt; p.y+=p.vy*dt;
      p.aNow=p.a*(p.streak?Math.sin(Math.PI*k):(1-k)*(p.fire?1:Math.min(1,p.age*4))); }
    if(n>=MAXP) continue;
    const k=Math.min(1,p.age/p.life), s=p.s0+(p.s1-p.s0)*k;
    const rgb=p.fire?[1,.85-k*.55,.4-k*.3]:p.rgb, o=n*12;
    pdata[o]=p.x; pdata[o+1]=p.y; pdata[o+2]=s; pdata[o+3]=p.h||s;
    pdata[o+4]=p.lluvia?Math.atan2(-p.vx,p.vy):0; pdata[o+5]=p.soft; pdata[o+6]=p.add; pdata[o+7]=0;
    pdata[o+8]=rgb[0]; pdata[o+9]=rgb[1]; pdata[o+10]=rgb[2]; pdata[o+11]=p.aNow||0; n++;
  }
  return n;
}

/* ---------------- INICIO ---------------- */
async function init(contenedor, fnEstado, alCargar){
  host=contenedor; estado=fnEstado;
  cv=document.createElement('canvas'); cv.className='motor'; host.prepend(cv);
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,powerPreference:'high-performance'});
  if(!gl) throw new Error('Este navegador no soporta WebGL2.');
  prog.cielo=programa(VS_QUAD,FS_CIELO); prog.niebla=programa(VS_QUAD,FS_NIEBLA); prog.post=programa(VS_QUAD,FS_POST);
  prog.capa=programa(VS_CAPA,FS_CAPA); prog.part=programa(VS_PART,FS_PART); prog.malla=programa(VS_MALLA,FS_CAPA);
  const nuevo=(d,u)=>{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW); return b; };
  buf.quad=nuevo(new Float32Array([-1,-1,1,-1,-1,1,1,1])); buf.esq=nuevo(new Float32Array([0,0,1,0,0,1,1,1]));
  buf.inst=nuevo(new Float32Array(STRIDE*256),gl.DYNAMIC_DRAW); buf.part=nuevo(pdata.byteLength,gl.DYNAMIC_DRAW);
  prog.vq={}; ['cielo','niebla','post'].forEach(k=>prog.vq[k]=vao(()=>attr(prog[k],'aQ',buf.quad,2,2,0,0)));
  prog.vcapa=vao(()=>{ const p=prog.capa; attr(p,'aC',buf.esq,2,2,0,0); attr(p,'aR',buf.inst,4,STRIDE,0,1); attr(p,'aU',buf.inst,4,STRIDE,4,1); attr(p,'aP',buf.inst,4,STRIDE,8,1); attr(p,'aF',buf.inst,4,STRIDE,12,1); });
  prog.vpart=vao(()=>{ const p=prog.part; attr(p,'aC',buf.esq,2,2,0,0); attr(p,'aP',buf.part,4,12,0,1); attr(p,'aQ',buf.part,4,12,4,1); attr(p,'aK',buf.part,4,12,8,1); });
  const rutas={ dia:'capas/cielo-dia.png', noche:'capas/cielo-noche.png', lejana:'capas/cordillera-lejana.png', media:'capas/cordillera-media.png',
    cercana:'capas/cordillera-cercana.png', suelo:'capas/suelo.png', atlas:ATLAS_PAGINAS[0] };
  const claves=Object.keys(rutas); let listas=0;
  const imgs=await Promise.all(claves.map(k=>cargarImagen(RUTA+rutas[k]).then(im=>{ listas++; alCargar&&alCargar(listas/claves.length); return im; })));
  claves.forEach((k,i)=>tex[k]=textura(imgs[i]));
  if(typeof ESQUELETO!=='undefined') Object.keys(ESQUELETO).forEach(prepararMalla);
  Object.assign(W,{ cfg:null, m:0, luzDe:LUZ[0], luzA:LUZ[0], luzK:1, luz:LUZ[0], flash:1, flashDir:-1, pendiente:null, intro:1,
    fuego:0, fuegoObj:0, open:0, openT:-1, punch:0, foco:null, focoK:0, focoZ:1, focoP:[200,300] });
  aplicar({postura:'agachado'},0);
  new ResizeObserver(redimensionar).observe(host); redimensionar();
}
function redimensionar(){
  const dpr=Math.min(window.devicePixelRatio||1, quality>.7?2:1.25);
  const w=Math.max(1,Math.round(host.clientWidth*dpr)), h=Math.max(1,Math.round(host.clientHeight*dpr));
  if(w===cw&&h===ch) return; cw=w; ch=h; cv.width=w; cv.height=h;
  const s=Math.max(w/400,h/500); cover=[s,(w-400*s)/2,(h-500*s)/2];
  if(fbo){ gl.deleteFramebuffer(fbo); gl.deleteTexture(fboTex); }
  fboTex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,fboTex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  fbo=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fboTex,0);
  // la foto del último cuadro, para disolver una escena en la siguiente
  if(fotoFbo){ gl.deleteFramebuffer(fotoFbo); gl.deleteTexture(fotoTex); }
  fotoTex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,fotoTex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  fotoFbo=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fotoFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fotoTex,0);
  W.fundido=0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}

/* ---------------- ESCENAS Y TRANSICIONES ---------------- */
function aplicar(cfg,m){
  const antes=W.cfg;
  W.cfg=Object.assign({},CFG_BASE,cfg); W.m=m; const c=W.cfg;
  W.windBase=c.viento; W.gustAmp=c.rafagas; W.thickBase=c.niebla;
  W.fuegoObj=c.fuego; W.fuego=c.fuego;
  const fg=((SUELOS[c.ilustracion]||SUELOS[c.suelo||'suelo']||{}).fogata)||SUELOS.suelo.fogata; FOGATA[0]=fg[0]; FOGATA[1]=fg[1];
  W.open=0; W.openT=c.abrir?0:-1;
  // foco: [x, y, zoom] acerca la cámara a un detalle de la carta (una huella, un objeto pequeño)
  if(c.foco){ enfocar(c.foco); W.focoCarta=true; } else if(W.focoCarta){ W.focoCarta=false; enfocar(null); }
  if(!antes||antes.pajonal!==c.pajonal||antes.suelo!==c.suelo) generarPajonal(c.pajonal*(quality<1?.6:1));
  construirMundo();
}
// cfg: { postura, foco, fuego (0-1), fogata, moto, frailejones, pajonal, desnudos, viento, rafagas, niebla, abrir, lluvia, rachas }
// m: momento del día (0 madrugada … 4 noche)
function escena(cfg,m,inmediato){
  if(!W.luz) return;
  W.paseo=null;
  if(inmediato){ W.clave=JSON.stringify(cfg); aplicar(cfg,m); W.luzDe=W.luzA=LUZ[m]; W.luzK=1; return; }
  W.luzDe=W.luz; W.luzA=LUZ[m]; W.luzK=W.m===m?1:0;
  // la misma escena: solo la luz pasa despacio al nuevo momento
  const clave=JSON.stringify(cfg);
  if(W.cfg && clave===W.clave){ W.m=m; return; }
  W.clave=clave;
  // otra pintura: se espera a que esté cargada y se disuelve la anterior sobre la nueva, sin golpe de niebla
  if(cfg.ilustracion) opcional(cfg.ilustracion);
  W.luzK=0; W.pendiente=[cfg,m]; W.espera=0;
}
// copia el último cuadro y lo deja disolverse en «dura» segundos
function tomarFoto(dura){
  if(!fotoFbo||!cw) return;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fotoFbo);
  gl.blitFramebuffer(0,0,cw,ch,0,0,cw,ch,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
  W.fundido=1; W.fundidoVel=dura||1.8;
}
// ¿ya llegó la pintura que pide la escena pendiente? (o falló, o se esperó demasiado)
function lista(cfg){ const n=cfg.ilustracion; return !n || OPCIONALES[n]!==undefined || W.espera>4; }
function cambiar(){ const misma=W.cfg&&(W.cfg.ilustracion||null)===(W.pendiente[0].ilustracion||null); tomarFoto(misma?1.1:1.8); aplicar(...W.pendiente); W.pendiente=null; W.cam0=false; }
// cambio de zona: el viajero sale caminando hacia la derecha mientras sube la niebla
// y, ya en la zona nueva, entra caminando desde la izquierda hasta su lugar
function viajar(cfg,m){
  if(!W.luz||!W.cfg) return escena(cfg,m,true);
  const ps=POSTURAS[W.cfg.postura]||POSTURAS.pie, fin=POSTURAS[cfg.postura]||POSTURAS.pie;
  escena(cfg,m,false);
  W.flashDir=1; W.flashVel=1.5;
  W.paseo={ fase:0, x:ps.x, hasta:fin.x };
}
// cambia el fuego sin transición (lo usa la escena táctil del fuego)
function fuego(v){ if(W.cfg){ W.fuegoObj=v; if(v>0&&!W.cfg.fogata){ W.cfg.fogata=true; construirMundo(); } } }
// la cámara acusa el golpe de una decisión (k: 0 a ~1.4)
function reaccion(k){ W.punch=Math.max(W.punch,k==null?1:k); }
// cambia la postura del personaje sin transición (escenas táctiles)
function postura(p){ if(W.cfg) W.cfg.postura=p; }
// el viajero hace lo que decidiste: pasa a la postura de la acción con un fundido corto
function accion(p){ if(!W.cfg||!p||W.cfg.postura===p||W.pendiente) return; tomarFoto(.7); W.cfg.postura=p; construirMundo(); W.cam0=false; }
// pide una pintura antes de que haga falta (se decodifica y se sube mientras se lee)
function precargar(n){ if(n) opcional(n); }
// solo para pruebas: fija el reloj del motor (null = tiempo real)
function fijarTiempo(t){ W.tiempoFijo=t; }
// acerca la cámara a la fogata o a la moto mientras se juega una escena táctil (null = soltar)
function enfocar(que){
  W.foco=que;
  if(Array.isArray(que)){ W.focoP=[que[0],que[1]]; W.focoZ=que[2]||2; }   // un punto cualquiera: [x, y, zoom]
  if(que==='fogata'){ W.focoP=[FOGATA[0],FOGATA[1]-30]; W.focoZ=2.1; if(W.cfg&&!W.cfg.fogata){ W.cfg.fogata=true; construirMundo(); } }
  if(que==='moto'){ W.focoP=[318,330]; W.focoZ=2.2; if(W.cfg&&!W.cfg.moto){ W.cfg.moto=true; construirMundo(); } }
}
function refrescar(){ if(W.cfg) construirMundo(); }

/* ---------------- BUCLE ---------------- */
function cuadro(now){
  if(!running) return;
  let dt=Math.min(.05,(now-last)/1000||.016); last=now;
  if(W.tiempoFijo!=null){ dt=Math.max(0,W.tiempoFijo-T); T=W.tiempoFijo; } else T+=dt;   // pruebas: tiempo controlado
  if(!medido && T>1.5){ nMed++; accMed+=dt; if(nMed>=90){ medido=true; if(accMed/nMed>1/38){ quality=.6; generarPajonal(.6*W.cfg.pajonal); construirMundo(); cw=0; redimensionar(); } } }
  actualizar(dt); dibujar(dt);
  requestAnimationFrame(cuadro);
}
function actualizar(dt){
  if(W.luzK<1) W.luzK=Math.min(1,W.luzK+dt/4.2);
  const e=W.luzK<.5?2*W.luzK*W.luzK:1-Math.pow(-2*W.luzK+2,2)/2;
  W.luz=mezclarLuz(W.luzDe,W.luzA,e);
  W.espera=(W.espera||0)+dt;
  if(W.fundido>0) W.fundido=Math.max(0,W.fundido-dt/(W.fundidoVel||1.8));
  if(W.flashDir<=0 && W.pendiente && lista(W.pendiente[0])) cambiar();
  if(W.flashDir>0){ W.flash=Math.min(1,W.flash+dt/(W.flashVel||.9)); if(W.flash>=1 && (!W.pendiente||lista(W.pendiente[0]))){ if(W.pendiente) cambiar();
    W.flashDir=-1; W.flashVel=0; if(W.paseo){ W.paseo.fase=1; W.paseo.hasta=posturaAqui(W.cfg.postura).x; W.paseo.x=W.paseo.hasta-130; } } }
  if(W.paseo){ const v=velCamina(POSTURAS.camina);
    if(W.paseo.fase===0) W.paseo.x+=v*dt;
    else { W.paseo.x+=v*dt; if(W.paseo.x>=W.paseo.hasta) W.paseo=null; } }
  else W.flash=Math.max(0,W.flash-dt/(W.intro?3:1.7));
  if(W.flash<=0) W.intro=0;
  if(W.openT>=0 && W.flashDir<0 && W.flash<.4){ W.openT+=dt; W.open=Math.min(1,1-Math.pow(1-Math.min(1,W.openT/7),3)); }
  W.punch=Math.max(0,W.punch-dt*1.4);
  W.fuego+=(W.fuegoObj-W.fuego)*Math.min(1,dt*1.5);
}
let ultViento=0;
function dibujar(dt){
  const s=estado(), L=W.luz;
  const gust=Math.max(0,Math.sin(T*.33)+.6*Math.sin(T*.91+1)-.45), wind=W.windBase+W.gustAmp*gust;
  if(Math.abs(wind-ultViento)>.02){ ultViento=wind; if(window.Sonido&&Sonido.viento) Sonido.viento(wind,W.fuego); }
  const fuegoNoche=1+L.night*1.2;
  const flicker=W.fuego*(.82+.18*Math.sin(T*23)*Math.sin(T*7.3)+.08*Math.random())*fuegoNoche;
  const frioCam=Math.max(0,Math.min(1,(36-s.calor)/16));
  const focoVale=W.foco&&!(W.focoCarta&&W.cfg.ilustracion&&opcional(W.cfg.ilustracion));   // si la ilustración pintada llegó, manda ella: sin acercamiento
  const iluOn=!!(W.cfg.ilustracion&&opcional(W.cfg.ilustracion));
  // a dónde mira la cámara: el detalle de la carta, o el viajero de cerca; en una pintura, el cuadro entero
  let tP=[200,300], tZ=1;
  if(focoVale){ tP=W.focoP; tZ=W.focoZ; }
  else if(!iluOn){ const ps=W.paseo?{x:W.paseo.x,y:POSTURAS.camina.y}:posturaAqui(W.cfg.postura); tZ=CERCA; tP=[ps.x, ps.y-38]; }
  tP=[Math.max(200/tZ,Math.min(400-200/tZ,tP[0])), Math.max(300/tZ,Math.min(500-200/tZ,tP[1]))];
  const kc=Math.min(1,dt*(W.cam0?1.6:99)); W.cam0=true;
  W.camP=W.camP||[200,300]; W.camZ=W.camZ||1;
  W.camP=[lerp(W.camP[0],tP[0],kc),lerp(W.camP[1],tP[1],kc)]; W.camZ=lerp(W.camZ,tZ,kc);
  const zoom=(1+.01*Math.sin(T*.21)+W.punch*.055+W.intro*W.flash*.1)*W.camZ;
  // el punto enfocado se lleva hacia el centro de la escena
  const fx=-(W.camP[0]-200)*zoom, fy=-(W.camP[1]-300)*zoom;
  const cam=[Math.sin(T*.07)*5+(Math.random()-.5)*frioCam*.8+fx, Math.sin(T*.05)*2+(Math.random()-.5)*frioCam*.5+fy, zoom];
  const espesor=Math.max(W.thickBase*(1-W.open*.9), W.flash*.97);
  const fpos=W.fuego>.01?FOGATA:[-999,-999];
  const comun=p=>{ set(p,'uRes',[cw,ch]); set(p,'uCover',cover); set(p,'uCam',cam); set(p,'uTime',T); set(p,'uWind',wind); set(p,'uGust',W.gustAmp*.5);
    set(p,'uFirePos',fpos); set(p,'uFire',flicker); set(p,'uFireRad',70+L.night*60); };

  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.viewport(0,0,cw,ch); gl.disable(gl.DEPTH_TEST);
  // cielo
  gl.disable(gl.BLEND);
  let p=prog.cielo; gl.useProgram(p); comun(p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex.dia); gl.uniform1i(p.loc('uDia'),0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tex.noche); gl.uniform1i(p.loc('uNoche'),1);
  set(p,'uNight',L.night); set(p,'uNubes',W.cfg.nubes||0); set(p,'uGlow',L.glow); set(p,'uSky',L.sky); set(p,'uGlowCol',L.glowCol); set(p,'uSun',L.sun);
  gl.bindVertexArray(prog.vq.cielo); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // capas de fondo con niebla entre ellas
  const capa=(t,datos)=>{ const pc=prog.capa; gl.useProgram(pc); comun(pc);
    set(pc,'uAmb',L.amb); set(pc,'uHazeCol',L.fog); set(pc,'uGlowCol',L.glowCol); set(pc,'uHazeAmt',L.haze); set(pc,'uGlow',L.glow); set(pc,'uSun',L.sun); set(pc,'uRim',1);
    gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(pc.loc('uTex'),0);
    gl.bindBuffer(gl.ARRAY_BUFFER,buf.inst); gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(datos));
    gl.bindVertexArray(prog.vcapa); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,datos.length/STRIDE); };
  const banda=(y,ancho,dens,par)=>{ const pn=prog.niebla; gl.useProgram(pn); comun(pn);
    set(pn,'uY',y); set(pn,'uAncho',ancho); set(pn,'uDens',dens); set(pn,'uPar',par); set(pn,'uThick',-1); set(pn,'uOpen',0);
    set(pn,'uFogCol',L.fog); set(pn,'uGlowCol',L.glowCol); set(pn,'uGlow',L.glow); set(pn,'uSun',L.sun);
    gl.bindVertexArray(prog.vq.niebla); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); };
  const cord=(t,top,par,bruma)=>{ const w=560, h=w*t.h/t.w; return [200, top+h, w, h, 0,0,1,1, 0,par,bruma,0, 0,0,.5,1]; };
  // sprites en orden de profundidad, en tandas seguidas de la misma página (una página aún sin cargar se salta)
  const sprites=lista=>{ let i=0; while(i<lista.length){ const pg=lista[i].pg||0, datos=[];
      while(i<lista.length&&(lista[i].pg||0)===pg){ datos.push(...lista[i].d); i++; }
      const t=paginaTex(pg); if(t) capa(t,datos); } };
  capa(tex.lejana, cord(tex.lejana,135,.3,.75)); banda(262,13,.5,.35);
  capa(tex.media,  cord(tex.media,170,.45,.45)); banda(304,15,.45,.5);
  capa(tex.cercana,cord(tex.cercana,206,.6,.22)); banda(338,16,.85,.65);
  capa(opcional(W.cfg.suelo)||tex.suelo, [200,500,400,500, 0,0,1,1, 0,.85,0,0, 1,0,.5,1]);
  // ilustración pintada de fondo (trae su propia luz y tapa cielo, cordilleras y suelo); las figuras van encima
  const ilu=opcional(W.cfg.ilustracion);
  if(ilu){ const pc=prog.capa; gl.useProgram(pc); comun(pc);
    set(pc,'uAmb',[1,1,1]); set(pc,'uHazeAmt',0); set(pc,'uGlow',0); set(pc,'uRim',0);
    const wi=416, h=wi*ilu.h/ilu.w; gl.bindTexture(gl.TEXTURE_2D,ilu); gl.uniform1i(pc.loc('uTex'),0);   // 4 % de margen: el vaivén de la cámara no destapa el fondo
    gl.bindBuffer(gl.ARRAY_BUFFER,buf.inst); gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array([200,250+h/2,wi,h, 0,0,1,1, 0,1,0,0, 0,0,.5,1]));
    gl.bindVertexArray(prog.vcapa); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1); }
  // mundo ordenado por profundidad
  const pj=personaje(T,s,wind);
  // al viajar, el viajero cruza la niebla: se dibuja encima de ella, velado (abajo)
  const todos=[...W.mundo, ...andantes(), ...(W.paseo?[]:pj.sps)].sort((a,b)=>a.y-b.y);
  if(pj.malla){ // la figura con esqueleto se dibuja aparte, en su lugar de profundidad
    const corte=todos.findIndex(o=>o.y>pj.malla.y), n=corte<0?todos.length:corte;
    sprites(todos.slice(0,n));
    dibujarMalla(pj.malla, comun, L);
    sprites(todos.slice(n));
  } else sprites(todos);
  // niebla cercana (no sobre una ilustración pintada: ya trae su propia niebla)
  if(!ilu){ const pn=prog.niebla; gl.useProgram(pn); comun(pn);
    set(pn,'uY',0); set(pn,'uAncho',1); set(pn,'uDens',0); set(pn,'uPar',1); set(pn,'uThick',espesor); set(pn,'uOpen',W.cfg.abrir?W.open:0);
    set(pn,'uFogCol',L.fog); set(pn,'uGlowCol',L.glowCol); set(pn,'uGlow',L.glow); set(pn,'uSun',L.sun);
    gl.bindVertexArray(prog.vq.niebla); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
  if(W.paseo){ const d=pj.sps[0].d.slice(); d[10]=.25+.55*W.flash; capa(paginaTex(pj.sps[0].pg),d); }
  // partículas
  const nP=particulas(dt,wind,pj.cabeza,pj.frio,L);
  if(nP){ const pp=prog.part; gl.useProgram(pp); comun(pp); gl.bindVertexArray(prog.vpart);
    const norm=[],add=[]; for(let i=0;i<nP;i++) (pdata[i*12+6]>.5?add:norm).push(i);
    const subir=idx=>{ const a=new Float32Array(idx.length*12); idx.forEach((i,j)=>a.set(pdata.subarray(i*12,i*12+12),j*12)); gl.bindBuffer(gl.ARRAY_BUFFER,buf.part); gl.bufferSubData(gl.ARRAY_BUFFER,0,a); };
    if(norm.length){ subir(norm); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,norm.length); }
    if(add.length){ subir(add); gl.blendFunc(gl.ONE,gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,add.length); } }
  // posproceso
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,cw,ch);
  p=prog.post; gl.useProgram(p); comun(p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,fboTex); gl.uniform1i(p.loc('uScene'),0);
  set(p,'uSat',ilu?1:L.sat); set(p,'uExp',ilu?1:L.exp);   // la pintura trae su color: sin corrección por hora
  const f=W.fundido||0; set(p,'uFundido',f*f*(3-2*f));
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,fotoTex); gl.uniform1i(p.loc('uFoto'),1); gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(prog.vq.post); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
function start(){ if(running) return; running=true; last=performance.now(); requestAnimationFrame(cuadro); }
return { init, start, escena, viajar, fuego, enfocar, postura, accion, precargar, fijarTiempo, reaccion, refrescar };
})();
