/* =====================================================================
   SONIDO — sintetizado con Web Audio, sin archivos.
   ===================================================================== */
window.Sonido=(()=>{
  let ctx=null, on=false, viento=null, vientoGain=null, fuegoGain=null, crepitar=null, beatActual='normal', master=null;
  function ruido(seg){
    const b=ctx.createBuffer(1,ctx.sampleRate*seg,ctx.sampleRate), d=b.getChannelData(0);
    let last=0; for(let i=0;i<d.length;i++){ const w=Math.random()*2-1; last=(last+.02*w)/1.02; d[i]=last*3.5; } return b; // ruido marrón
  }
  function blanco(seg){
    const b=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*seg),ctx.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b;
  }
  function iniciar(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=.9; master.connect(ctx.destination);
    // viento: ruido marrón filtrado con ráfagas lentas
    viento=ctx.createBufferSource(); viento.buffer=ruido(4); viento.loop=true;
    const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=420; bp.Q.value=.8;
    vientoGain=ctx.createGain(); vientoGain.gain.value=.25;
    const lfoF=ctx.createOscillator(); lfoF.frequency.value=.11; const lfoFg=ctx.createGain(); lfoFg.gain.value=220; lfoF.connect(lfoFg).connect(bp.frequency);
    const lfoA=ctx.createOscillator(); lfoA.frequency.value=.07; const lfoAg=ctx.createGain(); lfoAg.gain.value=.12; lfoA.connect(lfoAg).connect(vientoGain.gain);
    viento.connect(bp).connect(vientoGain).connect(master);
    viento.start(); lfoF.start(); lfoA.start();
    // fuego: rumor grave
    const rum=ctx.createBufferSource(); rum.buffer=ruido(3); rum.loop=true;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=260;
    fuegoGain=ctx.createGain(); fuegoGain.gain.value=0;
    rum.connect(lp).connect(fuegoGain).connect(master); rum.start();
  }
  function chasquido(){
    if(!ctx||!on||beatActual!=='fuego') return;
    const src=ctx.createBufferSource(); src.buffer=blanco(.015+Math.random()*.04);
    const hp=ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=1200+Math.random()*2500;
    const g=ctx.createGain(); g.gain.value=.08+Math.random()*.3;
    src.connect(hp).connect(g).connect(master); src.start();
  }
  // beat: 'fuego' (crepitar), 'niebla' (viento bajo) o 'normal'
  function ambiente(beat){
    beatActual=beat; if(!ctx) return;
    const t=ctx.currentTime;
    const objetivo = beat==='fuego'?.5 : beat==='niebla'?.16 : .26;
    vientoGain.gain.cancelScheduledValues(t); vientoGain.gain.setTargetAtTime(on?objetivo:0,t,1.2);
    fuegoGain.gain.setTargetAtTime(on&&beat.toLowerCase().includes('fuego')?.35:0,t,.8);
    clearInterval(crepitar);
    if(beat.toLowerCase().includes('fuego')) crepitar=setInterval(()=>{ if(Math.random()<.55) chasquido(); },90);
  }
  function deslizar(){
    if(!ctx||!on) return;
    const src=ctx.createBufferSource(); src.buffer=blanco(.3);
    const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.2;
    bp.frequency.setValueAtTime(600,ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(2600,ctx.currentTime+.25);
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.18,ctx.currentTime+.05); g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.28);
    src.connect(bp).connect(g).connect(master); src.start();
  }
  function alternar(){
    try{
      if(!ctx) iniciar();
      on=!on;
      if(on && ctx.state==='suspended') ctx.resume();
      ambiente(beatActual);
    }catch(e){ on=false; }
    return on;
  }
  function setViento(w, fuegoAmt){
    if(!ctx||!on) return; const t=ctx.currentTime;
    vientoGain.gain.cancelScheduledValues(t); vientoGain.gain.setTargetAtTime(.1+w*.55,t,.4);
    fuegoGain.gain.setTargetAtTime(.35*fuegoAmt,t,.5);
  }
  /* ---------- efectos: lo que una decisión le hace al cuerpo, en el oído ---------- */
  // una envolvente: sube rápido, cae exponencial
  function env(g,t,pico,ataque,cae){ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(pico,t+ataque); g.gain.exponentialRampToValueAtTime(.0001,t+ataque+cae); }
  function tono(f,tipo,t,pico,ataque,cae,fFin){ const o=ctx.createOscillator(), g=ctx.createGain(); o.type=tipo; o.frequency.setValueAtTime(f,t);
    if(fFin) o.frequency.exponentialRampToValueAtTime(fFin,t+ataque+cae); env(g,t,pico,ataque,cae); o.connect(g).connect(master); o.start(t); o.stop(t+ataque+cae+.05); }
  function soplo(t,dur,f0,f1,tipo,pico,q){ const src=ctx.createBufferSource(); src.buffer=blanco(dur+.05); const f=ctx.createBiquadFilter(); f.type=tipo; f.Q.value=q||1;
    f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur); const g=ctx.createGain(); env(g,t,pico,dur*.15,dur*.85); src.connect(f).connect(g).connect(master); src.start(t); }
  // golpe sordo en el pecho: más grave y largo cuanto más duele
  function golpe(k){ const t=ctx.currentTime; tono(95,'sine',t,.55*k+.2,.005,.45+.3*k,38); soplo(t,.25,900,120,'lowpass',.25*k+.1); }
  // viento helado que corta: soplo agudo que baja, con un brillo de escarcha
  function helada(k){ const t=ctx.currentTime; soplo(t,1.1,5200,700,'bandpass',.22+.2*k,2.2); for(let i=0;i<4;i++) tono(2400+Math.random()*1600,'sine',t+.08+i*.11,.03+.03*k,.004,.35); }
  // la mente que se nubla: dos tonos graves que baten, disonantes
  function nube(k){ const t=ctx.currentTime; tono(110,'sine',t,.16+.12*k,.25,1.6); tono(116.5,'sine',t,.16+.12*k,.25,1.6); tono(55,'triangle',t,.1,.3,1.4); }
  // sed: un chasquido seco y un golpe corto
  function seco(k){ const t=ctx.currentTime; soplo(t,.18,3000,1200,'highpass',.12+.1*k); tono(70,'sine',t,.3*k+.15,.005,.35,45); }
  // alivio: acorde cálido y suave, como una campana lejana
  function alivio(k){ const t=ctx.currentTime; [392,493.9,587.3].forEach((f,i)=>{ tono(f,'sine',t+i*.06,.07+.05*k,.02,1.4); tono(f*2,'sine',t+i*.06,.015,.02,.8); }); }
  // agua que entra: una gota
  function gota(){ const t=ctx.currentTime; tono(700,'sine',t,.18,.005,.16,1600); tono(1300,'sine',t+.09,.06,.005,.12,2100); }
  // tipo: dano | frio | sed | mente | bien | agua; fuerza 0-1
  function impacto(tipo,fuerza){
    if(!ctx||!on) return; const k=Math.max(.2,Math.min(1,fuerza||.5));
    if(ctx.state==='suspended') ctx.resume();
    ({dano:golpe, frio:helada, mente:nube, sed:seco, bien:alivio, agua:()=>{ gota(); alivio(k*.6); }}[tipo]||golpe)(k);
  }
  // el sello aparece: una nota grave y quieta, de aviso
  function aviso(eco){ if(!ctx||!on) return; const t=ctx.currentTime;
    if(eco){ // lo que vuelve: la misma nota tres veces, cada vez más lejos, sobre un tono grave
      tono(73.4,'sine',t,.08,.3,2.4); [0,.38,.76].forEach((d,i)=>tono(220,'triangle',t+d,.07*Math.pow(.5,i),.02,1.1));
      return; }
    tono(196,'triangle',t,.07,.04,1.2); tono(293.7,'sine',t+.12,.05,.04,1.1); }
  // latido cuando una barra está en peligro (sigue hasta que se apague)
  let latidoT=0;
  function latido(activo){
    clearInterval(latidoT); latidoT=0;
    if(!activo) return;
    const uno=()=>{ if(!ctx||!on) return; const t=ctx.currentTime; tono(62,'sine',t,.32,.008,.16,40); tono(58,'sine',t+.24,.22,.008,.2,38); };
    uno(); latidoT=setInterval(uno,1150);
  }
  // la muerte: un acorde grave que se apaga despacio
  function final(muerte){ if(!ctx||!on) return; const t=ctx.currentTime;
    (muerte?[55,82.4,98]:[196,246.9,293.7,392]).forEach((f,i)=>tono(f,muerte?'triangle':'sine',t+i*.15,muerte?.14:.06,.6,4)); }
  function encender(){ if(!on) alternar(); return on; }
  const activo=()=>on;
  return {alternar, encender, activo, ambiente, deslizar, viento:setViento, impacto, aviso, latido, final};
})();
