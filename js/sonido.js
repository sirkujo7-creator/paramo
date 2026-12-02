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
  return {alternar, ambiente, deslizar, viento:setViento};
})();
