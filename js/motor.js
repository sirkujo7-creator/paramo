/* =====================================================================
   MOTOR PÁRAMO — WebGL2, sin dependencias.
   Capas: cielo/cordilleras/suelo (shader) → niebla lejana → pajonal
   instanciado + sprites con profundidad → niebla cercana → partículas
   → posproceso (bloom, rayos de luz, gradación, grano, viñeta).
   Un solo campo de viento mueve todo.
   ===================================================================== */
const Motor = (() => {
'use strict';
const HZ = 228;
let gl, cv, host, W = {}, progs = {}, buf = {}, tex = {}, fbo = null, fboTex = null, fboDepth = null;
let cw = 0, ch = 0, dpr = 1, cover = [1, 0, 0], quality = 1;
let T = 0, last = 0, running = false, frames = 0, slowAcc = 0, checked = false;
let estado = () => ({ calor: 50, mente: 50, huella: 0 });

/* ---------------- PALETAS POR MOMENTO DEL DÍA ---------------- */
const hx = h => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];
const PAL = [
 { top:'#141c2d', mid:'#4c4f68', hor:'#f39b4c', sun:[262,HZ-10], sunCol:'#ffc276', sunSize:80, m0:'#4a5168', m1:'#323b4a', m2:'#1f272e',
   fog:'#a9a3ad', g0:'#3f4b38', g1:'#1f271b', amb:'#757c94', low:.9, rays:.75, frost:1.0, fogAmt:.6, tint:[1.03,.99,.96] },
 { top:'#34475d', mid:'#8995a0', hor:'#d9c7a0', sun:[300,HZ-96], sunCol:'#fff0c8', sunSize:46, m0:'#6f7d8c', m1:'#4f5e6b', m2:'#36444d',
   fog:'#dfe3e2', g0:'#53624a', g1:'#33402e', amb:'#a4aeb6', low:.55, rays:.35, frost:.25, fogAmt:.55, tint:[.97,1.0,1.04] },
 { top:'#667b8d', mid:'#b0b9bd', hor:'#dfe0d8', sun:[206,44], sunCol:'#ffffff', sunSize:34, m0:'#8794a0', m1:'#6a7a85', m2:'#51606a',
   fog:'#eceee9', g0:'#5c6a50', g1:'#3b4734', amb:'#c2c8c8', low:.2, rays:.2, frost:0, fogAmt:1.2, tint:[1,1,1] },
 { top:'#343b55', mid:'#9c7a69', hor:'#f2954f', sun:[104,HZ-18], sunCol:'#ff9a52', sunSize:70, m0:'#5b5f6f', m1:'#464b59', m2:'#333943',
   fog:'#e3c6b0', g0:'#485240', g1:'#2a3226', amb:'#a08c8a', low:1.0, rays:.95, frost:0, fogAmt:.9, tint:[1.08,.96,.9] }
];
function palVec(p){
  return { top:hx(p.top), mid:hx(p.mid), hor:hx(p.hor), sun:p.sun.slice(), sunCol:hx(p.sunCol), sunSize:p.sunSize,
    m0:hx(p.m0), m1:hx(p.m1), m2:hx(p.m2), fog:hx(p.fog), g0:hx(p.g0), g1:hx(p.g1), amb:hx(p.amb),
    low:p.low, rays:p.rays, frost:p.frost, fogAmt:p.fogAmt, tint:p.tint.slice() };
}
function lerpPal(a,b,k){
  const o = {};
  for (const key in a){
    const va=a[key], vb=b[key];
    o[key] = Array.isArray(va) ? va.map((v,i)=>v+(vb[i]-v)*k) : va+(vb-va)*k;
  }
  return o;
}

/* ---------------- ESCENARIO ---------------- */
const PUD = [[90,300,48,7],[250,343,62,9],[146,412,80,11],[332,268,34,5],[300,462,40,7]];
const FIRE = [182,344];
const POSE_POS = { agua:[236,337], fuego:[150,343], sendero:[212,336] };
const BEAT = {
  agua:   { wind:.2,  gust:.14, thick:.08, fire:0, path:0 },
  fuego:  { wind:.62, gust:.5,  thick:.05, fire:1, path:0 },
  sendero:{ wind:.14, gust:.1,  thick:.92, fire:0, path:1 }
};

/* ---------------- GLSL ---------------- */
const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uCover; uniform vec3 uCam; uniform float uTime; uniform float uWind; uniform float uGust;
uniform vec3 uSunCol; uniform vec2 uSunPos; uniform float uSunSize; uniform vec3 uFogCol; uniform vec3 uAmb; uniform float uSunLow;
uniform vec2 uFirePos; uniform float uFire; uniform float uPath;
const float HZ = ${HZ}.;
const vec2 CC = vec2(200.,300.);
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(17.1,9.3); a*=.5; } return v; }
vec2 toScene(vec2 frag, float par){ vec2 px=vec2(frag.x, uRes.y-frag.y); vec2 sv=(px-uCover.yz)/uCover.x; return (sv-CC-uCam.xy*par)/uCam.z+CC; }
vec4 toClip(vec2 sp, float par, float depth){ vec2 sv=(sp-CC)*uCam.z+CC+uCam.xy*par; vec2 px=sv*uCover.x+uCover.yz;
  return vec4(px.x/uRes.x*2.-1., 1.-px.y/uRes.y*2., depth, 1.); }
float windAt(float x){ return uWind + uGust*(.55+.45*sin(x*.028-uTime*2.1)) + .16*(noise(vec2(x*.02-uTime*.9,3.))-.5); }
float depthOf(float y){ return clamp(.95-(y-150.)/400.*1.9, -.99, .99); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
float pathSD(vec2 p){
  float d = min(seg(p,vec2(216.,530.),vec2(210.,332.)), min(seg(p,vec2(210.,332.),vec2(160.,288.)), seg(p,vec2(160.,288.),vec2(112.,252.))));
  return min(d, min(seg(p,vec2(210.,332.),vec2(268.,282.)), seg(p,vec2(268.,282.),vec2(320.,243.))));
}
vec3 fireLight(vec2 p, float rad){ float d=distance(p,uFirePos); return vec3(1.,.52,.22)*uFire*max(0.,1.-d/rad); }
`;
const VS_QUAD = `#version 300 es
in vec2 aQ; void main(){ gl_Position=vec4(aQ,0.,1.); }`;

const FS_BASE = COMMON + `
uniform vec3 uTop,uMid,uHor,uM0,uM1,uM2,uG0,uG1; uniform float uFrost, uFogAmt; uniform vec4 uPud[5];
out vec4 o;
vec3 sky(vec2 p){
  float t=clamp(p.y/HZ,0.,1.);
  vec3 c=mix(uTop,uMid,smoothstep(0.,.6,t)); c=mix(c,uHor,smoothstep(.38,1.,t));
  float d=distance(p,uSunPos);
  vec3 glow=uSunCol*(exp(-d/uSunSize)*.85+exp(-d/(uSunSize*3.6))*.38);
  c+=glow;
  c=mix(c,uSunCol*1.3,smoothstep(10.5,8.,d));
  vec2 q=vec2(p.x*.0045+uTime*.004, p.y*.016);
  float cl=fbm(q+vec2(fbm(q*2.+uTime*.012)*.7,0.));
  float band=smoothstep(14.,70.,p.y)*(1.-smoothstep(HZ-80.,HZ-30.,p.y));
  float a=smoothstep(.47,.8,cl)*band;
  vec3 cc=mix(uMid*.8,uHor*1.04,smoothstep(0.,HZ,p.y))+glow*1.1;
  cc*= .92+.16*noise(p*.08);
  return mix(c,cc,a*.88);
}
float ridge(float x,int i){
  if(i==0) return HZ-78.+(fbm(vec2(x*.0055,1.7))-.5)*110.+(noise(vec2(x*.05,3.1))-.5)*9.;
  if(i==1) return HZ-50.+(fbm(vec2(x*.0085,5.2))-.5)*74.+(noise(vec2(x*.07,4.2))-.5)*6.;
  float h=HZ-15.+(fbm(vec2(x*.013,8.4))-.5)*30.+(noise(vec2(x*.1,6.))-.5)*4.;
  h-=uPath*60.*pow(max(0.,1.-abs(x-332.)/40.),1.3)*(.78+.45*noise(vec2(x*.35,2.)));
  return h;
}
float ridgeS(float x,int i){
  if(i==0) return HZ-78.+(fbm(vec2(x*.0055,1.7))-.5)*110.;
  if(i==1) return HZ-50.+(fbm(vec2(x*.0085,5.2))-.5)*74.;
  return HZ-15.+(fbm(vec2(x*.013,8.4))-.5)*30.-uPath*60.*pow(max(0.,1.-abs(x-332.)/40.),1.3);
}
void main(){
  vec2 ps=toScene(gl_FragCoord.xy,.12);
  vec3 c=sky(ps);
  vec3 mc[3]=vec3[3](uM0,uM1,uM2); float par[3]=float[3](.3,.5,.7); float hz[3]=float[3](.16,.07,.0);
  float bases[3]=float[3](HZ-78.,HZ-50.,HZ-15.);
  for(int i=0;i<3;i++){
    vec2 p=toScene(gl_FragCoord.xy,par[i]);
    float h=ridge(p.x,i);
    float px=1./uCover.x;
    float cov=smoothstep(h-px*.8,h+px*.8,p.y);
    if(cov>0.){
      float s=(ridgeS(p.x+8.,i)-ridgeS(p.x-8.,i))*.25;
      float dir=clamp((uSunPos.x-p.x)/70.,-1.,1.);
      float lit=clamp(s*dir*.2,-1.,1.);
      vec3 m=mc[i]*(.9+.3*lit*uSunLow);
      m*=.9+.2*fbm(vec2(p.x*.03+float(i)*7.,p.y*.03+p.x*.01));
      m+=uSunCol*exp(-(p.y-h)/2.)*.32*max(lit,.08)*uSunLow;
      m=mix(m,uHor,hz[i]);
      float vf=smoothstep(bases[i]-4.,bases[i]+44.,p.y)*(.42-float(i)*.1);
      vf*=.65+.7*fbm(vec2(p.x*.01+uTime*.012,p.y*.05+float(i)));
      m=mix(m,uFogCol,clamp(vf*uFogAmt*.8,0.,1.));
      c=mix(c,m,cov);
    }
  }
  vec2 p=toScene(gl_FragCoord.xy,.85);
  float gy=HZ+(noise(vec2(p.x*.05,1.))-.5)*1.6;
  if(p.y>gy){
    float z=clamp((p.y-HZ)/(500.-HZ),0.,1.);
    vec3 g=mix(uG0,uG1,pow(z,.8));
    vec2 q=vec2((p.x-200.)/(.18+z*1.1), 26./(z+.06));
    float n=fbm(q*.012), n2=fbm(q*.03+5.);
    g=mix(g,vec3(.31,.24,.16),smoothstep(.5,.72,n)*.6);
    g=mix(g,vec3(.5,.5,.3),smoothstep(.55,.76,n2)*.32);
    g*=.88+.24*noise(q*.15);
    g+=uSunCol*.08*uSunLow*(1.-z);
    if(uPath>.01){
      float w=2.5+13.*z;
      float d=pathSD(p);
      float pm=smoothstep(w,w*.55,d+(noise(p*.3)-.5)*w*.5)*uPath;
      g=mix(g,vec3(.6,.57,.45)*(.82+.28*noise(p*.2))+uSunCol*.06,pm);
      float dl=length((p-vec2(96.,252.))/vec2(50.,7.8));
      if(dl<1.){ vec3 r=sky(vec2(p.x,HZ-(p.y-252.)*6.-10.)); g=mix(g,mix(r*.95,vec3(.25,.3,.32),.2),uPath*smoothstep(1.,.75,dl)); }
    }
    for(int k=0;k<5;k++){
      vec4 pd=uPud[k];
      float d=length((p-pd.xy)/pd.zw);
      if(d<1.1){
        float rip=noise(vec2(p.x*.18+uTime*(.4+uWind*1.6),p.y*.9+uTime*.3));
        vec3 r=sky(vec2(p.x+(rip-.5)*5.*(.3+uWind),HZ-55.-(p.y-pd.y)*9.));
        vec3 w=mix(vec3(.17,.12,.07),r*.62,.5+.25*(rip-.5));
        w+=uSunCol*pow(rip,9.)*.35*uSunLow;
        w=mix(w,vec3(.16,.11,.07),smoothstep(.72,1.1,d)*.75);
        g=mix(g,w,smoothstep(1.1,.97,d));
      }
    }
    float sp=hash(floor(p*vec2(1.3,1.7)));
    g+=vec3(.9,.95,1.)*step(.992,sp)*(.5+.5*sin(uTime*3.+sp*60.))*uFrost*(.3+z);
    g+=fireLight(p,60.)*.65*(1.-smoothstep(0.,1.,abs(p.y-uFirePos.y)/25.));
    g=mix(g,uFogCol,pow(1.-z,3.)*.32);
    c=g;
  }
  o=vec4(c,1.);
}`;

const FS_FOG = COMMON + `
uniform float uLayer, uThick, uOpen, uFogAmt; out vec4 o;
void main(){
  vec2 p=toScene(gl_FragCoord.xy, uLayer<.5?.6:1.);
  float dens;
  float drift=uTime*(.012+uWind*.03);
  if(uLayer<.5){
    dens=exp(-pow((p.y-(HZ+4.))/16.,2.))*.4+exp(-pow((p.y-(HZ-42.))/15.,2.))*.12;
    float n=fbm(vec2(p.x*.006-drift,p.y*.03));
    dens*=(.4+.95*n)*uFogAmt;
  } else {
    float n=fbm(vec2(p.x*.005-drift*1.4,p.y*.012+uTime*.008));
    dens=uThick*(.5+.65*n)*smoothstep(HZ-150.,HZ+10.,p.y);
    float wisp=smoothstep(.6,.82,fbm(vec2(p.x*.011-uTime*(.05+uWind*.25),p.y*.055)));
    dens+=wisp*(.05+uWind*.12)*smoothstep(HZ-10.,HZ+30.,p.y)*(1.-smoothstep(430.,520.,p.y));
    if(uOpen>.001){
      float R=uOpen*250.;
      float dist=length((p-vec2(210.,310.))*vec2(1.,1.25))+(fbm(p*.018)-.5)*90.;
      dens*=mix(1.,smoothstep(R*.15,R*1.15,dist),smoothstep(0.,.05,uOpen));
    }
  }
  float a=clamp(dens,0.,.96);
  vec3 fc=uFogCol*.92+uSunCol*exp(-distance(p,uSunPos)/(uSunSize*3.))*.35*(.4+uSunLow*.6);
  fc+=fireLight(p,90.)*.35;
  o=vec4(fc*a,a);
}`;

const VS_GRASS = COMMON + `
in vec2 aV; in vec4 aI; in vec4 aJ;
uniform vec3 uG1;
out vec3 vC;
void main(){
  float z=clamp((aI.y-HZ)/(500.-HZ),0.,1.);
  float sc=.3+z*1.5;
  float h=aI.z*sc;
  if(uPath>.01){ float w=2.5+13.*z; h*=mix(1.,.1,uPath*smoothstep(w*1.25,w*.5,pathSD(aI.xy))); }
  float w=windAt(aI.x)*(1.-aJ.w*.5);
  float bend=(aI.w+w*1.35+sin(uTime*1.7+aJ.z)*.06)*aV.y*aV.y;
  vec2 pos=aI.xy+vec2(bend*h+aV.x*aJ.x*sc*(1.-aV.y), -h*aV.y*(1.-.22*abs(bend)));
  gl_Position=toClip(pos, mix(.75,1.05,z), depthOf(aI.y));
  vec3 baseC=uG1*.35;
  vec3 tipC=mix(vec3(.66,.62,.34),vec3(.44,.52,.27),aJ.y);
  vec3 c=mix(baseC,tipC,aV.y);
  c*=uAmb*1.12;
  c+=uSunCol*pow(aV.y,3.)*.3*uSunLow;
  c+=fireLight(aI.xy,75.)*(.55+.6*aV.y);
  c=mix(c,uFogCol,pow(1.-z,2.)*.38);
  vC=c;
}`;
const FS_FLAT = `#version 300 es
precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }`;

const VS_SPRITE = COMMON + `
in vec2 aC; in vec4 aP; in vec4 aU; in vec4 aM;
out vec2 vUV; out float vSide; out float vZ; out vec2 vB; out float vEm;
void main(){
  float z=clamp((aP.y-HZ)/(500.-HZ),0.,1.);
  vec2 l=vec2((aC.x-.5)*aP.z,(aC.y-1.)*aP.w);
  float k=pow(1.-aC.y,2.);
  l.x+=k*aM.x*(windAt(aP.x)*1.25+sin(uTime*1.3+aM.y)*.14)*aP.w*.07;
  gl_Position=toClip(aP.xy+l, mix(.75,1.05,z), depthOf(aP.y)-.0008);
  vUV=mix(aU.xy,aU.zw,aC);
  vSide=(uSunPos.x>aP.x)?aC.x:1.-aC.x;
  vZ=z; vB=aP.xy+vec2(0.,-aP.w*.3); vEm=aM.z;
}`;
const FS_SPRITE = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec3 uSunCol,uFogCol,uAmb; uniform float uSunLow,uFire; uniform vec2 uFirePos;
in vec2 vUV; in float vSide; in float vZ; in vec2 vB; in float vEm; out vec4 o;
void main(){
  vec4 t=texture(uTex,vUV); if(t.a<.45) discard;
  vec3 c=t.rgb*uAmb*1.0;
  c+=t.rgb*uSunCol*pow(vSide,3.)*.75*uSunLow;
  float d=distance(vB,uFirePos);
  c+=t.rgb*vec3(1.,.55,.25)*uFire*max(0.,1.-d/80.)*1.8;
  c=mix(c,uFogCol,pow(1.-vZ,2.)*.38*(1.-vEm));
  o=vec4(c,1.);
}`;

const VS_PART = COMMON + `
in vec2 aC; in vec4 aP; in vec4 aQ; in vec4 aK;
out vec2 vUV; out vec4 vK; out float vSoft;
void main(){
  vec2 l=(aC-.5)*aP.zw; float a=aQ.x; l=vec2(l.x*cos(a)-l.y*sin(a), l.x*sin(a)+l.y*cos(a));
  gl_Position=toClip(aP.xy+l,1.,0.);
  vUV=aC; vK=aK; vSoft=aQ.y;
}`;
const FS_PART = `#version 300 es
precision highp float; in vec2 vUV; in vec4 vK; in float vSoft; out vec4 o;
void main(){ float d=length(vUV*2.-1.); float a=(1.-smoothstep(vSoft,1.,d))*vK.a; o=vec4(vK.rgb*a,a); }`;

const FS_POST = COMMON + `
uniform sampler2D uScene; uniform vec3 uTint; uniform float uRays; uniform vec2 uSunUV; out vec4 o;
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  uv+=(vec2(noise(uv*vec2(9.,11.)+uTime*.03),noise(uv*vec2(11.,9.)+7.+uTime*.03))-.5)*.0016;
  vec3 c=texture(uScene,uv).rgb;
  vec3 b=vec3(0.);
  for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a));
    b+=max(texture(uScene,uv+d*7./uRes).rgb-.8,0.); b+=max(texture(uScene,uv+d*17./uRes).rgb-.8,0.)*.6; }
  c+=b/12.*.45;
  if(uRays>.01){
    vec2 st=(uSunUV-uv)/30.; vec2 q=uv; vec3 r=vec3(0.); float w=1.;
    for(int i=0;i<30;i++){ q+=st; vec3 s=texture(uScene,q).rgb; float l=max(dot(s,vec3(.333))-.86,0.); r+=s*l*w; w*=.955; }
    c+=r/30.*uRays*1.6;
  }
  c*=uTint;
  c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.35); c=(c-.5)*1.1+.5;
  float L=dot(c,vec3(.299,.587,.114)); c=mix(vec3(L),c,1.16);
  c+=(hash(gl_FragCoord.xy+fract(uTime)*100.)-.5)*.034;
  vec2 v=uv-.5; c*=1.-dot(v,v)*.65;
  o=vec4(c,1.);
}`;

/* ---------------- UTILIDADES GL ---------------- */
function compile(type, src){
  const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)+'\n'+src.split('\n').map((l,i)=>(i+1)+': '+l).join('\n').slice(0,4000));
  return s;
}
function program(vs, fs){
  const p=gl.createProgram(); gl.attachShader(p,compile(gl.VERTEX_SHADER,vs)); gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u={}; p.loc=n=>(n in p.u)?p.u[n]:(p.u[n]=gl.getUniformLocation(p,n));
  return p;
}
function set(p,n,v){
  const l=p.loc(n); if(l===null) return;
  if(typeof v==='number') gl.uniform1f(l,v);
  else if(v.length===2) gl.uniform2fv(l,v); else if(v.length===3) gl.uniform3fv(l,v); else gl.uniform4fv(l,v);
}
function vao(setup){ const v=gl.createVertexArray(); gl.bindVertexArray(v); setup(); gl.bindVertexArray(null); return v; }
function attr(p, name, buffer, size, stride, offset, divisor){
  const l=gl.getAttribLocation(p,name); if(l<0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.enableVertexAttribArray(l);
  gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,offset*4); gl.vertexAttribDivisor(l,divisor||0);
}
function texFrom(canvas){
  const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return t;
}
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

/* ---------------- ARTE 2D PARA TEXTURAS ---------------- */
// Atlas 1024×1024: frailejones (4 ranuras 256×512), fogata y moto en la fila inferior. 4 px por unidad de escena.
function dibujarFrailejon(c, ox, oy, seed, desnudo){
  const r=rng(seed); c.save(); c.translate(ox,oy); c.scale(4,4);
  const H=52, tw=12;
  if(desnudo){
    const g=c.createLinearGradient(-4,0,4,0); g.addColorStop(0,'#6f5e48'); g.addColorStop(.6,'#9a8566'); g.addColorStop(1,'#6a5a44');
    c.fillStyle=g; c.beginPath(); c.moveTo(-3.4,0); c.lineTo(-2.9,-H); c.lineTo(2.9,-H); c.lineTo(3.4,0); c.fill();
    c.strokeStyle='rgba(60,45,30,.6)'; c.lineWidth=.35;
    for(let k=0;k<16;k++){ const y=-r()*H; c.beginPath(); c.moveTo(-3,y); c.lineTo(3,y+(r()-.5)); c.stroke(); }
  } else {
    // falda de hojas muertas
    for(let k=0;k<240;k++){
      const yy=-r()*H, w=tw*(.42+.2*(-yy/H)), x=(r()-.5)*2*w;
      const L=3+r()*4, col=[ '#3b2e20','#4a3b2a','#5b4a35','#2c2218','#6a573f' ][Math.floor(r()*5)];
      c.strokeStyle=col; c.lineWidth=.9+r()*.8; c.lineCap='round';
      c.beginPath(); c.moveTo(x,yy); c.quadraticCurveTo(x+(r()-.5)*2,yy+L*.6,x+(r()-.5)*1.5,yy+L); c.stroke();
    }
    const g=c.createLinearGradient(-tw*.6,0,tw*.6,0); g.addColorStop(0,'rgba(0,0,0,.35)'); g.addColorStop(.55,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.25)');
    c.fillStyle=g; c.fillRect(-tw*.7,-H,tw*1.4,H);
  }
  // hojas viejas bajo la roseta
  c.save(); c.translate(0,-H);
  for(let k=0;k<12;k++){ const a=Math.PI*(.1+.8*(k/11)), L=9+r()*5;
    c.strokeStyle=['#8a7a5c','#7a6a4e','#9a8a68'][k%3]; c.lineWidth=2+r(); c.lineCap='round';
    c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(Math.cos(a)*L*.7,Math.sin(a)*L*.3,Math.cos(a)*L*1.35,Math.sin(a)*L*.75); c.stroke(); }
  // roseta: hojas lanceoladas, peludas, plateadas
  const hoja=(a,L,wd,col,lum)=>{
    c.save(); c.rotate(a);
    const gg=c.createLinearGradient(0,0,L,0); gg.addColorStop(0,col[0]); gg.addColorStop(1,col[1]);
    c.fillStyle=gg; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(L*.5,-wd,L,0); c.quadraticCurveTo(L*.5,wd,0,0); c.fill();
    c.strokeStyle=`rgba(255,255,245,${lum})`; c.lineWidth=.25;
    for(let h=0;h<10;h++){ const x=L*(.15+.8*h/10); c.beginPath(); c.moveTo(x,-wd*.55*(1-Math.abs(x/L-.5))); c.lineTo(x+1.2,-wd*.9*(1-Math.abs(x/L-.5))); c.stroke(); }
    c.strokeStyle='rgba(120,125,105,.7)'; c.lineWidth=.35; c.beginPath(); c.moveTo(1,0); c.lineTo(L*.92,0); c.stroke();
    c.restore();
  };
  for(let k=0;k<16;k++){ const a=-Math.PI*.98+(k/15)*Math.PI*.96+(r()-.5)*.1; hoja(a,22+r()*6,4.6,['#7c8770','#a9b398'],.22); }
  for(let k=0;k<13;k++){ const a=-Math.PI*.92+(k/12)*Math.PI*.84+(r()-.5)*.12; hoja(a,16+r()*5,4.3,['#a3ad94','#cdd3be'],.35); }
  for(let k=0;k<7;k++){ const a=-Math.PI*.8+(k/6)*Math.PI*.6; hoja(a,9+r()*3,3.4,['#c4cbb4','#e4e8d6'],.45); }
  c.restore(); c.restore();
}
function dibujarFogata(c, ox, oy){
  c.save(); c.translate(ox,oy); c.scale(4,4);
  const piedra=(x,y,rx,ry)=>{ const g=c.createRadialGradient(x-rx*.3,y-ry*.5,1,x,y,rx); g.addColorStop(0,'#8d8b84'); g.addColorStop(1,'#3e3d39');
    c.fillStyle=g; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill(); };
  [[-11,-3,4.5,3],[-6,-1.5,4,2.6],[0,-1,4.2,2.6],[6,-1.5,4,2.6],[11,-3,4.5,3],[-4,-6.5,3.6,2.2],[5,-6.5,3.6,2.2]].forEach(a=>piedra(...a));
  c.lineCap='round';
  c.strokeStyle='#2a211a'; c.lineWidth=2.6; c.beginPath(); c.moveTo(-8,-4); c.lineTo(7,-7); c.stroke(); c.beginPath(); c.moveTo(-6,-7.5); c.lineTo(8,-3.5); c.stroke();
  c.strokeStyle='#e8762f'; c.lineWidth=.8; c.beginPath(); c.moveTo(-3,-5); c.lineTo(2,-6); c.stroke();
  c.fillStyle='#ffb347'; [[-1,-5.2],[2.5,-5],[0,-6.3]].forEach(([x,y])=>{ c.beginPath(); c.arc(x,y,.7,0,7); c.fill(); });
  c.restore();
}
function dibujarMoto(c, ox, oy){
  c.save(); c.translate(ox,oy); c.scale(4,4);
  const t='#1b1f21'; c.strokeStyle=t; c.fillStyle=t; c.lineCap='round'; c.lineJoin='round';
  c.lineWidth=2.4; c.beginPath(); c.arc(-13,-6.5,6.2,0,7); c.stroke(); c.beginPath(); c.arc(14,-6.5,6.2,0,7); c.stroke();
  c.lineWidth=.6; c.strokeStyle='#3a4246'; for(let k=0;k<8;k++){ const a=k*Math.PI/4; [[-13],[14]].forEach(([x])=>{ c.beginPath(); c.moveTo(x,-6.5); c.lineTo(x+Math.cos(a)*5.5,-6.5+Math.sin(a)*5.5); c.stroke(); }); }
  c.fillStyle=t; c.beginPath(); c.moveTo(-4,-8); c.lineTo(5,-8); c.lineTo(6,-15); c.lineTo(-5,-15); c.fill();
  c.beginPath(); c.moveTo(-5,-16); c.quadraticCurveTo(-1,-22,6,-17); c.lineTo(7,-15); c.lineTo(-5,-15); c.fill();
  c.lineWidth=3; c.strokeStyle=t; c.beginPath(); c.moveTo(-17,-16); c.lineTo(-5,-17); c.stroke();
  c.lineWidth=2; c.beginPath(); c.moveTo(6,-17); c.lineTo(14,-6.5); c.moveTo(6,-17); c.lineTo(9,-23); c.lineTo(13,-24); c.moveTo(-13,-6.5); c.lineTo(-3,-12); c.stroke();
  c.fillStyle='#5b6266'; c.beginPath(); c.arc(9.5,-21,1.3,0,7); c.fill();
  c.restore();
}

/* ---------------- PERSONAJE ARTICULADO ---------------- */
const POSES = {
  sendero:{ hip:[0,-17], kL:[-1.5,-9], fL:[-2.2,0], kR:[1.8,-9], fR:[2.6,0], sh:[0,-30], eL:[-4,-24], hL:[-4.6,-18], eR:[4,-24], hR:[4.8,-18], head:[0,-34.6] },
  agua:   { hip:[-3,-9], kL:[3,-12.5], fL:[1,0], kR:[5,-11], fR:[3.6,0], sh:[3.5,-21], eL:[7.5,-15], hL:[11.5,-6.5], eR:[8.5,-16], hR:[12.5,-7.5], head:[6.8,-24.8] },
  fuego:  { hip:[-3,-4], kL:[3,-10.5], fL:[7.5,-1], kR:[4.6,-9.5], fR:[9,-1], sh:[-1,-17.5], eL:[4,-14.5], hL:[9.2,-13.5], eR:[5,-13.5], hR:[10.2,-12.2], head:[.6,-21.6] }
};
let poseCur = JSON.parse(JSON.stringify(POSES.agua)), poseName='agua';
let charCanvas, charCtx;
function poseFrame(t, s){
  const P={}; for(const k in poseCur) P[k]=poseCur[k].slice();
  const br=Math.sin(t*1.65)*.38;
  P.sh[1]+=br; P.head[1]+=br; P.eL[1]+=br*.6; P.eR[1]+=br*.6;
  const frio=Math.max(0,Math.min(1,(36-s.calor)/16)), abat=Math.max(0,Math.min(1,(34-s.mente)/18));
  if(frio>0){ const j=frio*.45; P.sh[0]+=(Math.random()-.5)*j; P.head[0]+=(Math.random()-.5)*j*1.2;
    if(poseName==='sendero'){ P.hL=[-1.5,-24]; P.hR=[1.8,-24.5]; P.eL=[-3.6,-22]; P.eR=[3.6,-22]; } }
  if(abat>0){ P.head[1]+=1.6*abat; P.head[0]+=1.1*abat; P.sh[1]+=1*abat; }
  return {P, frio};
}
function dibujarPersonaje(t, s, wind){
  const c=charCtx, {P,frio}=poseFrame(t,s);
  c.clearRect(0,0,192,192); c.save(); c.translate(96,186); c.scale(4,4); c.lineCap='round'; c.lineJoin='round';
  const limb=(a,b,d,w,col)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b,...d); c.stroke(); };
  const chaqueta='#2f3a44', chaquetaLuz='#4a5864', pantalon='#22272b', bota='#151719';
  // pierna trasera, brazo trasero
  limb(P.hip,P.kL,P.fL,3.3,'#1b1f22'); c.fillStyle=bota; c.beginPath(); c.ellipse(P.fL[0]+.8,P.fL[1]-.6,2,1.1,0,0,7); c.fill();
  limb(P.sh,P.eL,P.hL,2.6,'#252e36');
  // torso con sombreado
  const g=c.createLinearGradient(P.hip[0]-4,0,P.hip[0]+4,0); g.addColorStop(0,chaqueta); g.addColorStop(1,chaquetaLuz);
  c.strokeStyle=g; c.lineWidth=7.4; c.beginPath(); c.moveTo(P.hip[0],P.hip[1]-1); c.lineTo(P.sh[0],P.sh[1]+1.5); c.stroke();
  c.strokeStyle='#262f37'; c.lineWidth=.5; c.beginPath(); c.moveTo((P.hip[0]+P.sh[0])/2-3,(P.hip[1]+P.sh[1])/2); c.lineTo((P.hip[0]+P.sh[0])/2+3,(P.hip[1]+P.sh[1])/2+.4); c.stroke();
  // pierna delantera
  limb(P.hip,P.kR,P.fR,3.4,pantalon); c.fillStyle=bota; c.beginPath(); c.ellipse(P.fR[0]+.9,P.fR[1]-.6,2.1,1.2,0,0,7); c.fill();
  // bufanda (ondea con el viento)
  const nx=P.sh[0], ny=P.sh[1]-1.2;
  c.strokeStyle='#a5452c'; c.lineWidth=2.4; c.beginPath(); c.moveTo(nx-2.4,ny); c.lineTo(nx+2.4,ny); c.stroke();
  const ex=nx+5+wind*7, ey=ny+3+Math.sin(t*7.3)*(1+wind*1.6);
  c.lineWidth=1.8; c.beginPath(); c.moveTo(nx+1.5,ny); c.quadraticCurveTo(nx+3+wind*3,ny+1+Math.sin(t*6)*(.6+wind),ex,ey); c.stroke();
  // cabeza y gorro
  c.fillStyle='#6b5446'; c.beginPath(); c.arc(P.head[0],P.head[1],3.3,0,7); c.fill();
  c.fillStyle='#352a24'; c.beginPath(); c.arc(P.head[0],P.head[1]-.3,3.45,Math.PI*1.02,Math.PI*1.98); c.fill();
  c.beginPath(); c.arc(P.head[0]-.4,P.head[1]-3.9,1.1,0,7); c.fill();
  c.strokeStyle='#4a3a30'; c.lineWidth=1; c.beginPath(); c.moveTo(P.head[0]-3.3,P.head[1]-.4); c.lineTo(P.head[0]+3.3,P.head[1]-.4); c.stroke();
  // brazo delantero
  limb(P.sh,P.eR,P.hR,2.8,chaquetaLuz); c.fillStyle='#6b5446'; c.beginPath(); c.arc(P.hR[0],P.hR[1],1.1,0,7); c.fill();
  c.restore();
  return { head:[P.head[0]/1, P.head[1]], frio };
}

/* ---------------- GEOMETRÍA ---------------- */
let nGrass=0, nSprites=0, frailes=[], strippedIdx=-1;
function crearPajonal(factor){
  const r=rng(11), data=[];
  const enCharco=(x,y)=>PUD.some(([px,py,rx,ry])=>((x-px)/(rx*1.08))**2+((y-py)/(ry*1.6))**2<1);
  const nClump=Math.round(980*factor);
  for(let i=0;i<nClump;i++){
    const cy=HZ+2+300*Math.pow(r(),1.35), cx=r()*440-20;
    if(enCharco(cx,cy)) continue;
    const z=Math.min(1,(cy-HZ)/(500-HZ)), n=5+Math.floor(r()*4), spread=.6+z*2.2;
    for(let k=0;k<n;k++){
      const x=cx+(r()-.5)*spread, y=cy+(r()-.5)*spread*.3;
      const lean=(k/(n-1)-.5)*1.15+(r()-.5)*.22;
      data.push(x,y,9+r()*7,lean, .8+r()*.6, r(), r()*6.28, r()*.6);
    }
  }
  // ordenar de lejos a cerca reduce el sobre-dibujo inverso
  const rows=[]; for(let i=0;i<data.length;i+=8) rows.push(data.slice(i,i+8));
  rows.sort((a,b)=>b[1]-a[1]);
  nGrass=rows.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.grassI); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rows.flat()),gl.STATIC_DRAW);
}
function crearFrailejones(){
  const r=rng(5), out=[];
  const libre=(x,y,rad)=>!PUD.some(([px,py,rx,ry])=>((x-px)/(rx+rad))**2+((y-py)/(ry+rad*.4))**2<1)
    && !Object.values(POSE_POS).some(([px,py])=>Math.hypot(x-px,(y-py)*1.6)<rad+16)
    && Math.hypot(x-FIRE[0],(y-FIRE[1])*1.6)>rad+18;
  const enSendero=(x,y)=>{ const segs=[[216,530,210,332],[210,332,160,288],[160,288,112,252],[210,332,268,282],[268,282,320,243]];
    return segs.some(([ax,ay,bx,by])=>{ const pax=x-ax,pay=y-ay,bax=bx-ax,bay=by-ay; const h=Math.max(0,Math.min(1,(pax*bax+pay*bay)/(bax*bax+bay*bay)));
      return Math.hypot(pax-bax*h,pay-bay*h)<6+16*((y-HZ)/(500-HZ)); }); };
  const intentar=(n,y0,y1,s0,s1)=>{ let k=0, guard=0; while(k<n&&guard++<400){ const y=y0+r()*(y1-y0), x=r()*420-10, s=s0+(s1-s0)*((y-y0)/(y1-y0))+(r()-.5)*.06;
      if(!libre(x,y,22*s)||enSendero(x,y)) continue; if(out.some(f=>Math.hypot(f[0]-x,(f[1]-y)*2)<26*Math.max(s,f[2]))) continue;
      out.push([x,y,s]); k++; } };
  intentar(20,HZ+4,HZ+44,.16,.34);
  intentar(9,HZ+44,HZ+120,.38,.7);
  out.push([28,HZ+152,1.2],[394,HZ+204,1.55],[356,HZ+104,.82]);
  out.push([120,318,.5]); // el frailejón junto a la fogata
  frailes=out;
  strippedIdx=out.length-1;
}
function construirSprites(beat){
  const s=estado(), arr=[];
  const U=(x,y,w,h)=>[x/1024,y/1024,(x+w)/1024,(y+h)/1024];
  frailes.forEach(([x,y,sc],i)=>{
    const desnudo = i===strippedIdx && s.huella>0 && beat!=='agua';
    const slot = desnudo?3:(i%3);
    arr.push(x,y,64*sc,128*sc, ...U(slot*256,0,256,512), 1,i*1.7,0,0);
  });
  if(beat==='fuego') arr.push(FIRE[0],FIRE[1]+3,64*.85,32*.85, ...U(0,512,256,128), 0,0,.4,0);
  if(beat!=='sendero') arr.push(70,HZ+26,48*.62,24*.62, ...U(256,512,192,96), 0,0,0,0);
  nSprites=arr.length/12;
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.spriteI); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
}

/* ---------------- PARTÍCULAS ---------------- */
const MAXP=900; let parts=[], partData=new Float32Array(MAXP*12);
function emit(o){ if(parts.length<MAXP) parts.push(Object.assign({age:0},o)); }
let breathT=0, smokeT=0, streakT=0, sparkT=0, motesInit=false;
function actualizarParticulas(dt, wind, head, frio){
  const pos=POSE_POS[W.beat];
  const frioAmb = W.pal.frost*.7 + (W.beat==='fuego'?.5:0) + frio;
  // vaho al respirar
  breathT+=dt; if(breathT>3.8){ breathT=0; }
  if(frioAmb>.2 && breathT<.5 && Math.random()<.5){
    const hx=pos[0]+head[0]*1.15+2.4, hy=pos[1]+head[1]*1.15;
    emit({x:hx,y:hy,vx:4+wind*14,vy:-3-Math.random()*2,life:2+Math.random(),s0:1.4,s1:7,rgb:[.96,.96,.93],a:.32*Math.min(1,frioAmb),soft:.15,add:0});
  }
  // fuego
  if(W.fire>.05){
    const fx=FIRE[0], fy=FIRE[1]-1;
    for(let k=0;k<4;k++) emit({x:fx+(Math.random()-.5)*7,y:fy-2,vx:(Math.random()-.5)*6+wind*12,vy:-20-Math.random()*18,life:.4+Math.random()*.4,s0:6,s1:.8,
      rgb:[1,.62+Math.random()*.25,.22],a:.75*W.fire,soft:.1,add:1,fire:1});
    sparkT+=dt; if(sparkT>.12){ sparkT=0; if(Math.random()<.6) emit({x:fx+(Math.random()-.5)*4,y:fy-4,vx:(Math.random()-.5)*10+wind*28,vy:-22-Math.random()*18,life:1+Math.random()*1.3,s0:.9,s1:.4,rgb:[1,.75,.35],a:.95,soft:.0,add:1,spark:1}); }
    smokeT+=dt; if(smokeT>.28){ smokeT=0; emit({x:fx,y:fy-10,vx:wind*22+(Math.random()-.5)*3,vy:-9-Math.random()*4,life:3.5+Math.random()*1.5,s0:3,s1:22,rgb:[.55,.55,.53],a:.22,soft:.05,add:0}); }
  }
  // rachas de viento visibles
  if(W.beat==='fuego'){ streakT+=dt; if(streakT>.18){ streakT=0; const y=HZ-140+Math.random()*300;
    emit({x:-30,y,vx:220+Math.random()*120,vy:(Math.random()-.5)*6,life:2.2,s0:40+Math.random()*60,s1:40,h:.9,rgb:[.95,.96,.94],a:.16,soft:.0,add:0,streak:1}); } }
  // motas doradas en la luz del amanecer / atardecer
  if(!motesInit){ motesInit=true; for(let k=0;k<60;k++) emit({x:Math.random()*400,y:HZ-120+Math.random()*260,vx:0,vy:0,life:1e9,s0:1,s1:1,rgb:[1,.88,.6],a:0,soft:.0,add:1,mote:1,ph:Math.random()*6.28}); }
  let n=0;
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i]; p.age+=dt;
    if(p.age>p.life){ parts.splice(i,1); continue; }
    if(p.mote){ p.x+=(wind*8+Math.sin(T*.3+p.ph)*2)*dt; p.y+=Math.cos(T*.4+p.ph)*2*dt; if(p.x>410) p.x=-10;
      p.aNow=W.pal.rays*.55*(.5+.5*Math.sin(T*1.3+p.ph))*Math.max(0,1-Math.abs(p.y-HZ+40)/160); }
    else { const k=p.age/p.life; if(p.spark){ p.vy+=30*dt; } p.x+=(p.vx+(p.fire?0:wind*6))*dt; p.y+=p.vy*dt;
      p.aNow = p.a*(p.streak? Math.sin(Math.PI*k): (1-k)*(p.fire?1:Math.min(1,p.age*4))); }
    if(n>=MAXP) continue;
    const k=Math.min(1,p.age/p.life), s=p.s0+(p.s1-p.s0)*k;
    let rgb=p.rgb; if(p.fire) rgb=[1,.85-k*.55,.4-k*.3];
    const o=n*12;
    partData[o]=p.x; partData[o+1]=p.y; partData[o+2]=s; partData[o+3]=p.streak?p.h:s;
    partData[o+4]=0; partData[o+5]=p.soft; partData[o+6]=p.add; partData[o+7]=0;
    partData[o+8]=rgb[0]; partData[o+9]=rgb[1]; partData[o+10]=rgb[2]; partData[o+11]=p.aNow||0;
    n++;
  }
  return n;
}

/* ---------------- INICIO ---------------- */
function init(contenedor, fnEstado){
  host=contenedor; estado=fnEstado;
  cv=document.createElement('canvas'); cv.className='motor'; host.prepend(cv);
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,powerPreference:'high-performance'});
  if(!gl) return false;
  progs.base=program(VS_QUAD,FS_BASE); progs.fog=program(VS_QUAD,FS_FOG); progs.post=program(VS_QUAD,FS_POST);
  progs.grass=program(VS_GRASS,FS_FLAT); progs.sprite=program(VS_SPRITE,FS_SPRITE); progs.part=program(VS_PART,FS_PART);
  buf.quad=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf.quad); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  buf.corner=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf.corner); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const blade=[]; for(let s=0;s<=4;s++){ const t=s/4; blade.push(-1,t,1,t); }
  buf.blade=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf.blade); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(blade),gl.STATIC_DRAW);
  buf.grassI=gl.createBuffer(); buf.spriteI=gl.createBuffer(); buf.part=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.part); gl.bufferData(gl.ARRAY_BUFFER,partData.byteLength,gl.DYNAMIC_DRAW);
  progs.quadVAO={};
  ['base','fog','post'].forEach(k=>{ progs.quadVAO[k]=vao(()=>attr(progs[k],'aQ',buf.quad,2,2,0,0)); });
  progs.grassVAO=vao(()=>{ const p=progs.grass; attr(p,'aV',buf.blade,2,2,0,0); attr(p,'aI',buf.grassI,4,8,0,1); attr(p,'aJ',buf.grassI,4,8,4,1); });
  progs.spriteVAO=vao(()=>{ const p=progs.sprite; attr(p,'aC',buf.corner,2,2,0,0); attr(p,'aP',buf.spriteI,4,12,0,1); attr(p,'aU',buf.spriteI,4,12,4,1); attr(p,'aM',buf.spriteI,4,12,8,1); });
  progs.partVAO=vao(()=>{ const p=progs.part; attr(p,'aC',buf.corner,2,2,0,0); attr(p,'aP',buf.part,4,12,0,1); attr(p,'aQ',buf.part,4,12,4,1); attr(p,'aK',buf.part,4,12,8,1); });
  // texturas
  const at=document.createElement('canvas'); at.width=1024; at.height=1024; const ac=at.getContext('2d');
  for(let k=0;k<3;k++) dibujarFrailejon(ac,128+k*256,504,31+k*17,false);
  dibujarFrailejon(ac,128+3*256,504,31,true);
  dibujarFogata(ac,128,632); dibujarMoto(ac,256+96,512+92);
  tex.atlas=texFrom(at);
  charCanvas=document.createElement('canvas'); charCanvas.width=192; charCanvas.height=192; charCtx=charCanvas.getContext('2d');
  tex.char=texFrom(charCanvas);
  crearPajonal(1); crearFrailejones();
  W={ beat:'agua', m:0, palFrom:palVec(PAL[0]), palTo:palVec(PAL[0]), palK:1, pal:palVec(PAL[0]), flash:1, flashDir:-1, pending:null,
      fire:0, path:0, open:0, thick:.08, windBase:.2, gustAmp:.14, punch:0, intro:1 };
  construirSprites('agua');
  new ResizeObserver(resize).observe(host); resize();
  return true;
}
function resize(){
  dpr=Math.min(window.devicePixelRatio||1, quality>.7?2:1.3);
  const w=Math.max(1,Math.round(host.clientWidth*dpr)), h=Math.max(1,Math.round(host.clientHeight*dpr));
  if(w===cw&&h===ch) return; cw=w; ch=h; cv.width=w; cv.height=h;
  const s=Math.max(w/400,h/500); cover=[s,(w-400*s)/2,(h-500*s)/2];
  if(fbo){ gl.deleteFramebuffer(fbo); gl.deleteTexture(fboTex); gl.deleteRenderbuffer(fboDepth); }
  fboTex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,fboTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  fboDepth=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,fboDepth); gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  fbo=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fboTex,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fboDepth);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}

/* ---------------- TRANSICIONES ---------------- */
function aplicarBeat(beat,m){
  W.beat=beat; W.m=m; const b=BEAT[beat];
  W.windBase=b.wind; W.gustAmp=b.gust; W.thickBase=b.thick; W.fireTarget=b.fire; W.fire=b.fire; W.path=b.path;
  W.open = beat==='sendero'?0:0; W.openT = beat==='sendero'?0:-1;
  if(m===3){ W.thickBase=.1; W.open=1; W.openT=99; }
  poseName=beat; poseCur=JSON.parse(JSON.stringify(POSES[beat]));
  construirSprites(beat);
}
function escena(beat, m, inmediato){
  const target=palVec(PAL[m]);
  if(inmediato){ aplicarBeat(beat,m); W.palFrom=target; W.palTo=target; W.palK=1; W.fire=BEAT[beat].fire; return; }
  W.palFrom=W.pal; W.palTo=target; W.palK=0;
  W.flashDir=1; W.pending=[beat,m];
}
function reaccion(){ W.punch=1; }
function refrescar(){ construirSprites(W.beat); }

/* ---------------- BUCLE ---------------- */
function frame(now){
  if(!running) return;
  const dt=Math.min(.05,(now-last)/1000||0.016); last=now; T+=dt;
  // calidad automática
  if(!checked && T>1.5){ frames++; slowAcc+=dt; if(frames>=90){ checked=true;
    if(slowAcc/frames>1/38){ quality=.6; crearPajonal(.55); cw=0; resize(); } } }
  actualizar(dt); dibujar(dt);
  requestAnimationFrame(frame);
}
let lastWind=0;
function actualizar(dt){
  // paleta
  if(W.palK<1){ W.palK=Math.min(1,W.palK+dt/4.2); }
  const e=W.palK<.5?2*W.palK*W.palK:1-Math.pow(-2*W.palK+2,2)/2;
  W.pal=lerpPal(W.palFrom,W.palTo,e);
  // niebla de transición
  if(W.flashDir>0){ W.flash=Math.min(1,W.flash+dt/.9); if(W.flash>=1){ if(W.pending){ aplicarBeat(...W.pending); W.pending=null; } W.flashDir=-1; } }
  else W.flash=Math.max(0,W.flash-dt/(W.intro?3.2:1.7));
  if(W.flash<=0) W.intro=0;
  if(W.beat==='sendero' && W.m!==3 && W.flashDir<0 && W.flash<.4){ W.openT+=dt; W.open=Math.min(1,1-Math.pow(1-Math.min(1,W.openT/7),3)); }
  W.fire+=((W.fireTarget||0)-W.fire)*Math.min(1,dt*1.5);
  W.punch=Math.max(0,W.punch-dt*1.4);
}
function dibujar(dt){
  const s=estado(), P=W.pal;
  const gust=Math.max(0,Math.sin(T*.33)+.6*Math.sin(T*.91+1.)-.45);
  const wind=W.windBase+W.gustAmp*gust;
  if(Math.abs(wind-lastWind)>.02){ lastWind=wind; if(window.Sonido&&Sonido.viento) Sonido.viento(wind, W.fire); }
  const flicker=W.fire*(.82+.18*Math.sin(T*23.)*Math.sin(T*7.3)+.08*Math.random());
  const frioCam=Math.max(0,Math.min(1,(36-s.calor)/16));
  const zoom=1+.012*Math.sin(T*.21)+W.punch*.025+W.intro*W.flash*.12;
  const cam=[Math.sin(T*.07)*5+(Math.random()-.5)*frioCam*.9, Math.sin(T*.05)*2+(Math.random()-.5)*frioCam*.6, zoom];
  const thick=Math.max(W.thickBase*(1-W.open*.9), W.flash*.97);
  // personaje
  const ch_=dibujarPersonaje(T,s,wind);
  gl.bindTexture(gl.TEXTURE_2D,tex.char); gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,charCanvas);
  const nP=actualizarParticulas(dt,wind,ch_.head,ch_.frio);
  const commonU=p=>{ set(p,'uRes',[cw,ch]); set(p,'uCover',cover); set(p,'uCam',cam); set(p,'uTime',T); set(p,'uWind',wind); set(p,'uGust',W.gustAmp*.5);
    set(p,'uSunCol',P.sunCol); set(p,'uSunPos',P.sun); set(p,'uSunSize',P.sunSize); set(p,'uFogCol',P.fog); set(p,'uAmb',P.amb); set(p,'uSunLow',P.low);
    set(p,'uFirePos',FIRE); set(p,'uFire',flicker); set(p,'uPath',W.path); };
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.viewport(0,0,cw,ch);
  gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  // base
  let p=progs.base; gl.useProgram(p); commonU(p);
  ['top','mid','hor'].forEach(k=>set(p,'u'+k[0].toUpperCase()+k.slice(1),P[k]));
  set(p,'uM0',P.m0); set(p,'uM1',P.m1); set(p,'uM2',P.m2); set(p,'uG0',P.g0); set(p,'uG1',P.g1); set(p,'uFrost',P.frost); set(p,'uFogAmt',P.fogAmt);
  gl.uniform4fv(p.loc('uPud'),new Float32Array(PUD.flat()));
  gl.bindVertexArray(progs.quadVAO.base); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  // niebla lejana
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  p=progs.fog; gl.useProgram(p); commonU(p); set(p,'uLayer',0); set(p,'uThick',0); set(p,'uOpen',0); set(p,'uFogAmt',P.fogAmt);
  gl.bindVertexArray(progs.quadVAO.fog); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  // pajonal + sprites con profundidad
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true);
  p=progs.grass; gl.useProgram(p); commonU(p); set(p,'uG1',P.g1);
  gl.bindVertexArray(progs.grassVAO); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,10,nGrass);
  p=progs.sprite; gl.useProgram(p); commonU(p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.loc('uTex'),0);
  gl.bindTexture(gl.TEXTURE_2D,tex.atlas); gl.bindVertexArray(progs.spriteVAO); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nSprites);
  // personaje como sprite (instancia única)
  const pp=POSE_POS[W.beat];
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.spriteI);
  if(!buf.charI){ buf.charI=gl.createBuffer(); progs.charVAO=vao(()=>{ const q=progs.sprite; attr(q,'aC',buf.corner,2,2,0,0); attr(q,'aP',buf.charI,4,12,0,1); attr(q,'aU',buf.charI,4,12,4,1); attr(q,'aM',buf.charI,4,12,8,1); }); }
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.charI); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([pp[0],pp[1]+1.4,55,55, 0,0,1,1, 0,0,.15,0]),gl.DYNAMIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,tex.char); gl.bindVertexArray(progs.charVAO); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1);
  // niebla cercana
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  p=progs.fog; gl.useProgram(p); commonU(p); set(p,'uLayer',1); set(p,'uThick',thick); set(p,'uOpen',W.beat==='sendero'?W.open:0); set(p,'uFogAmt',P.fogAmt);
  gl.bindVertexArray(progs.quadVAO.fog); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  // partículas: normales y luego aditivas
  if(nP>0){
    p=progs.part; gl.useProgram(p); commonU(p); gl.bindVertexArray(progs.partVAO);
    const norm=[], add=[];
    for(let i=0;i<nP;i++){ (partData[i*12+6]>.5?add:norm).push(i); }
    const subir=idx=>{ const a=new Float32Array(idx.length*12); idx.forEach((i,j)=>a.set(partData.subarray(i*12,i*12+12),j*12));
      gl.bindBuffer(gl.ARRAY_BUFFER,buf.part); gl.bufferSubData(gl.ARRAY_BUFFER,0,a); };
    if(norm.length){ subir(norm); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,norm.length); }
    if(add.length){ subir(add); gl.blendFunc(gl.ONE,gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,add.length); }
  }
  // posproceso a pantalla
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,cw,ch);
  p=progs.post; gl.useProgram(p); commonU(p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,fboTex); gl.uniform1i(p.loc('uScene'),0);
  set(p,'uTint',P.tint); set(p,'uRays',P.rays*(1-thick*.6));
  const sv=[(P.sun[0]-200)*cam[2]+200+cam[0]*.12,(P.sun[1]-300)*cam[2]+300+cam[1]*.12];
  set(p,'uSunUV',[(sv[0]*cover[0]+cover[1])/cw, 1-(sv[1]*cover[0]+cover[2])/ch]);
  gl.bindVertexArray(progs.quadVAO.post); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
function start(){ if(running) return; running=true; last=performance.now(); requestAnimationFrame(frame); }

return { init, start, escena, reaccion, refrescar };
})();
