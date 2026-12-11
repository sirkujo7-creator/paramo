/* =====================================================================
   SONIDO — sintetizado con Web Audio, sin archivos.
   ===================================================================== */
window.Sonido=(()=>{
  let ctx=null, on=false, musicaOn=false, viento=null, vientoGain=null, fuegoGain=null, crepitar=null, beatActual='normal', master=null;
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
    const objetivo = (beat==='fuego'?.5 : beat==='niebla'?.16 : .26)*(musicaOn?.4:1);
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
      if(!on){ const n=piezaNombre; musica(n,.4); } else if(pendiente) musica(pendiente);
    }catch(e){ on=false; }
    return on;
  }
  function setViento(w, fuegoAmt){
    if(!ctx||!on) return; const t=ctx.currentTime;
    vientoGain.gain.cancelScheduledValues(t); vientoGain.gain.setTargetAtTime((.1+w*.55)*(musicaOn?.4:1),t,.4);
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
  function final(muerte){ musica(muerte?'muerte':'final',1.2); }
  /* =====================================================================
     MÚSICA — solo en los momentos que importan. Instrumentos andinos sintetizados
     (quena, charango, bombo y un bordón grave) sobre la pentatónica de mi menor
     (mi sol la si re), que es también la de sol mayor: la misma escala sirve
     para el duelo y para la esperanza.
     ===================================================================== */
  const NOTA={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const hz=n=>{ const m=/^([A-G])(#?)(\d)$/.exec(n); return 440*Math.pow(2,((+m[3]+1)*12+NOTA[m[1]]+(m[2]?1:0)-69)/12); };
  let sala=null, musIn=null, pieza=null, piezaNombre=null, pendiente=null, tLoop=0;
  function montarSala(){
    if(sala) return;
    // una reverberación hecha a mano: el eco de un valle grande
    const seg=2.8, b=ctx.createBuffer(2,ctx.sampleRate*seg,ctx.sampleRate);
    for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.6); }
    sala=ctx.createConvolver(); sala.buffer=b;
    musIn=ctx.createGain(); musIn.gain.value=1.4;
    const seco=ctx.createGain(), mojado=ctx.createGain(); seco.gain.value=.75; mojado.gain.value=.5;
    musIn.connect(seco).connect(master); musIn.connect(sala).connect(mojado).connect(master);
  }
  // la quena: un tono casi puro, con soplo y un vibrato que llega tarde
  function quena(bus,n,t,d,v){
    const f=hz(n), o=ctx.createOscillator(), o2=ctx.createOscillator(), g=ctx.createGain(), g2=ctx.createGain();
    o.type='sine'; o2.type='triangle'; o.frequency.value=f; o2.frequency.value=f; g2.gain.value=.18;
    const vib=ctx.createOscillator(), vg=ctx.createGain(); vib.frequency.value=5.2; vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.6,d*.6));
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    const fin=t+d; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.09); g.gain.setValueAtTime(v,Math.max(t+.1,fin-.12)); g.gain.exponentialRampToValueAtTime(.0001,fin+.35);
    o.connect(g); o2.connect(g2).connect(g); g.connect(bus);
    // el soplo
    const sp=ctx.createBufferSource(); sp.buffer=blanco(d+.4); const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f*2; bp.Q.value=3;
    const sg=ctx.createGain(); sg.gain.setValueAtTime(.0001,t); sg.gain.exponentialRampToValueAtTime(v*.35,t+.05); sg.gain.exponentialRampToValueAtTime(v*.08,t+.25); sg.gain.exponentialRampToValueAtTime(.0001,fin+.3);
    sp.connect(bp).connect(sg).connect(bus);
    [o,o2,vib].forEach(x=>{ x.start(t); x.stop(fin+.45); }); sp.start(t);
  }
  // el charango: cuerdas dobles pulsadas, brillantes, que se apagan rápido
  function charango(bus,n,t,v,largo){
    const f=hz(n), g=ctx.createGain(); g.gain.value=1; g.connect(bus);
    [1,1.004].forEach(det=>[1,2,3,4,5].forEach(k=>{
      const o=ctx.createOscillator(), a=ctx.createGain(); o.type='sine'; o.frequency.value=f*k*det;
      const dur=(1.6/k+.25)*(largo||1); a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(v*.5/Math.pow(k,1.3),t+.004); a.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(a).connect(g); o.start(t); o.stop(t+dur+.05); }));
  }
  // el trémolo del charango: la misma cuerda pulsada muy rápido, sostenida; en lo andino suena a llanto contenido
  // (un tono con la amplitud batida a 11 Hz: tres nodos por nota en vez de cientos de pulsos)
  function tremolo(bus,notas,t,d,v){
    notas.forEach((n,i)=>{ const f=hz(n), o=ctx.createOscillator(), o2=ctx.createOscillator(), g=ctx.createGain(), am=ctx.createGain(), lfo=ctx.createOscillator(), lg=ctx.createGain();
      o.type='triangle'; o2.type='sine'; o.frequency.value=f; o2.frequency.value=f*2.003;
      lfo.type='sawtooth'; lfo.frequency.value=10.5+i*.7; lg.gain.value=.5; am.gain.value=.5; lfo.connect(lg).connect(am.gain);
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+d*.35); g.gain.setValueAtTime(v,t+d*.6); g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(am); o2.connect(am); am.connect(g).connect(bus); [o,o2,lfo].forEach(x=>{ x.start(t); x.stop(t+d+.05); }); });
  }
  function rasgueo(bus,notas,t,v){ notas.forEach((n,i)=>charango(bus,n,t+i*.018,v*(i?.8:1))); }
  // el bombo: cuero grave y un golpe de madera
  function bombo(bus,t,v){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(92,t); o.frequency.exponentialRampToValueAtTime(42,t+.35);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+.6);
    o.connect(g).connect(bus); o.start(t); o.stop(t+.65);
    const s=ctx.createBufferSource(); s.buffer=blanco(.06); const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=700;
    const sg=ctx.createGain(); sg.gain.setValueAtTime(v*.5,t); sg.gain.exponentialRampToValueAtTime(.0001,t+.06); s.connect(lp).connect(sg).connect(bus); s.start(t);
  }
  // el bordón: la montaña de fondo, dos cuerdas graves que no se callan
  function bordon(bus,notas,t,d,v){
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=380; lp.Q.value=.7;
    const lfo=ctx.createOscillator(), lg=ctx.createGain(); lfo.frequency.value=.08; lg.gain.value=140; lfo.connect(lg).connect(lp.frequency);
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+3); g.gain.setValueAtTime(v,t+d-3); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    notas.forEach(n=>{ [-4,4].forEach(c=>{ const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=hz(n); o.detune.value=c; o.connect(lp); o.start(t); o.stop(t+d+.1); }); });
    lp.connect(g).connect(bus); lfo.start(t); lfo.stop(t+d+.1);
  }
  // melodía escrita como [nota, tiempos] ('-' es silencio)
  function frase(bus,mel,t,b,v){ let x=0; mel.forEach(([n,d])=>{ if(n!=='-') quena(bus,n,t+x*b,d*b*.96,v); x+=d; }); return x; }
  function arpegio(bus,acordes,t,b,v,porCompas,figura,largo){ acordes.forEach((ac,i)=>figura.forEach((k,j)=>charango(bus,ac[k%ac.length],t+(i*porCompas+j*porCompas/figura.length)*b,v*(j?.75:1),largo))); }

  const Em=['E4','G4','B4','E5'], G=['G4','B4','D5','G5'], D=['D4','A4','D5','A4'], Am=['A4','E5','A5','E5'], Bm=['B3','D4','A4','B4'];
  // cada pieza escribe un ciclo desde t y dice cuánto dura (segundos); repite si vuelve es verdad
  const PIEZAS={
    // el tema del páramo: yaraví lento, la quena canta sobre el bordón
    paramo:{ vuelve:true, ciclo(bus,t,vuelta){ const b=1;
      bordon(bus,['E2','B2'],t,48,.05);
      arpegio(bus,[Em,D,G,Em, G,D,Em,Em, Em,G,Am,Am, G,D,Em,Em],t,b,.05,3,[0,1,2]);
      if(vuelta%2===0) frase(bus,[['B4',2],['A4',1],['G4',1.5],['A4',.5],['B4',1],['E4',3],['-',3],
        ['D5',1],['E5',1],['D5',1],['B4',2],['A4',1],['G4',1.5],['E4',1.5],['-',3],
        ['E5',2],['D5',1],['B4',1],['D5',1],['B4',1],['A4',2],['G4',1],['A4',3],
        ['B4',1],['A4',1],['G4',1],['E4',1],['D4',1],['E4',1],['E4',3],['-',3]],t,b,.11);
      return 48; } },
    // peligro: corazón de bombo, bordón que no resuelve, la quena que cae
    tension:{ vuelve:true, ciclo(bus,t){ const b=60/76;
      bordon(bus,['E2','F2'],t,32*b,.045);
      for(let k=0;k<16;k++){ bombo(bus,t+k*2*b,.5); bombo(bus,t+(k*2+.55)*b,.28); }
      [0,8,16,24].forEach((x,i)=>{ const n=['B5','A5','B5','G5'][i]; quena(bus,n,t+(x+1)*b,3.2*b,.06); });
      return 32*b; } },
    // alguien aparece: alivio con tristeza. El charango empieza solo en menor, la música se abre a sol mayor
    // con dos quenas en terceras (como en el yaraví) y vuelve a menor: cada encuentro trae su historia
    encuentro:{ vuelve:false, ciclo(bus,t){ const b=1;
      bordon(bus,['E2','B2'],t,12*b,.03); bordon(bus,['G2','D3'],t+12*b,13*b,.03); bordon(bus,['E2','B2'],t+24*b,18*b,.035);
      arpegio(bus,[Em,Em,D,Em],t,b,.085,3,[0,1,2],2.2);
      arpegio(bus,[G,Em,D,G],t+12*b,b,.06,3,[0,1,2,3,2,1],1.5);
      frase(bus,[['D5',2],['E5',1],['D5',1],['B4',2],['A4',1],['B4',1],['D5',1],['B4',3]],t+12*b,b,.095);
      frase(bus,[['B4',2],['C5',1],['B4',1],['G4',2],['F#4',1],['G4',1],['B4',1],['G4',3]],t+12*b,b,.06);
      arpegio(bus,[['C4','E4','G4','C5'],['A3','C4','E4','A4'],Em,Em],t+24*b,b,.07,3,[0,1,2],2);
      frase(bus,[['G4',1],['A4',1],['B4',1],['A4',2],['G4',1],['E4',2],['D4',1],['E4',4]],t+24*b,b,.09);
      frase(bus,[['E4',1],['F#4',1],['G4',1],['F#4',2],['E4',1]],t+24*b,b,.055);
      charango(bus,'E4',t+36*b,.08,3); charango(bus,'B4',t+36.4*b,.05,3);
      return 42*b; } },
    // las páginas de Aurora: charango solo, despacio
    cuaderno:{ vuelve:true, ciclo(bus,t,vuelta){ const b=60/54;
      arpegio(bus,[Em,G,D,Em, Am,G,Bm,Em],t,b,.12,3,[0,1,2]);
      if(vuelta%2===1) frase(bus,[['-',6],['B4',3],['A4',3],['G4',2],['E4',4],['-',6]],t,b,.08);
      return 24*b; } },
    // despedida: la tristeza más honda. Lenta, con el do (sexta menor, la nota del yaraví) que se apoya y cae al si,
    // trémolo de charango debajo, una quena lejana que responde cada frase y un final que no resuelve
    despedida:{ vuelve:false, ciclo(bus,t){ const b=60/44, lejos=(mel,x)=>frase(bus,mel,t+x*b,b,.035);
      bordon(bus,['E2','G2'],t,44*b,.04);
      tremolo(bus,['E4','B4'],t,9*b,.022); tremolo(bus,['C4','G4'],t+9*b,6*b,.022); tremolo(bus,['A3','E4'],t+15*b,6*b,.02);
      tremolo(bus,['E4','B4'],t+21*b,9*b,.022); tremolo(bus,['C4','G4'],t+30*b,6*b,.024); tremolo(bus,['B3','F#4'],t+36*b,8*b,.026);
      frase(bus,[['-',1],['E5',2],['D5',1],['C5',2],['B4',1],['B4',3]],t,b,.1);            lejos([['C5',1],['B4',2]],10);
      frase(bus,[['A4',1],['B4',1],['C5',1],['B4',2],['A4',1],['G4',1.5],['A4',1.5]],t+13*b,b,.095); lejos([['G4',1.5],['A4',1.5]],22);
      frase(bus,[['E5',1.5],['D5',1.5],['C5',1],['B4',1],['A4',1],['G4',2],['F#4',1],['E4',3]],t+25*b,b,.095); lejos([['F#4',1],['E4',2]],37);
      frase(bus,[['C5',3],['B4',4]],t+38*b,b,.085);
      return 46*b; } },
    // la muerte: el bordón se apaga y la quena dice lo último
    muerte:{ vuelve:false, ciclo(bus,t){ const b=60/50;
      bordon(bus,['E2','B2'],t,16,.05);
      frase(bus,[['-',2],['B4',2],['A4',2],['G4',2],['E4',4],['D4',2],['E4',6]],t,b,.08);
      return 22; } },
    // salir con vida: huayno, el bombo y el charango rasgado
    final:{ vuelve:false, ciclo(bus,t){ const b=60/100, ac=[G,G,D,D,Em,Em,G,G, G,G,D,D,Em,D,G,G];
      ac.forEach((a,i)=>{ const x=t+i*2*b; bombo(bus,x,.4); bombo(bus,x+1.5*b,.22);
        rasgueo(bus,a,x,.045); rasgueo(bus,a,x+b,.03); rasgueo(bus,a,x+1.5*b,.03); });
      frase(bus,[['-',4],['D5',1],['E5',1],['D5',1],['B4',1],['A4',1],['B4',1],['G4',2],['D5',1],['E5',1],['G5',2],['E5',1],['D5',1],['B4',2],
        ['D5',1],['E5',1],['D5',1],['B4',1],['A4',1],['G4',1],['E4',2],['D4',1],['E4',1],['G4',4]],t,b,.09);
      rasgueo(bus,['G3','D4','G4','B4','D5'],t+32*b,.06);
      return 32*b+3; } }
  };
  // nombre: una pieza, o null para apagarla (fundido de «suelta» segundos)
  function parar(suelta){
    clearTimeout(tLoop);
    if(pieza){ const p=pieza, t=ctx.currentTime; p.gain.cancelScheduledValues(t); p.gain.setValueAtTime(p.gain.value,t); p.gain.linearRampToValueAtTime(0,t+(suelta??2.5)); setTimeout(()=>p.disconnect(),(suelta??2.5)*1000+200); }
    pieza=null; piezaNombre=null; musicaOn=false;
  }
  function musica(nombre,suelta){
    // silenciado: se recuerda qué debería sonar, para cuando vuelva el sonido
    if(!ctx||!on){ pendiente=nombre; if(ctx) parar(.4); return; }
    pendiente=null;
    if(nombre===piezaNombre && pieza) return;
    montarSala();
    parar(suelta);
    if(!nombre || !PIEZAS[nombre]){ ambiente(beatActual); return; }
    const P=PIEZAS[nombre], bus=ctx.createGain(); bus.gain.value=1; bus.connect(musIn);
    pieza=bus; piezaNombre=nombre; musicaOn=true; ambiente(beatActual);
    let vuelta=0;
    const sonar=t=>{ if(pieza!==bus) return; const dur=P.ciclo(bus,t,vuelta++);
      if(P.vuelve) tLoop=setTimeout(()=>sonar(t+dur), Math.max(0,(t+dur-ctx.currentTime-1.5)*1000));
      else tLoop=setTimeout(()=>{ if(pieza===bus){ pieza=null; piezaNombre=null; musicaOn=false; ambiente(beatActual); setTimeout(()=>bus.disconnect(),4000); } }, (t+dur-ctx.currentTime)*1000); };
    sonar(ctx.currentTime+.15);
  }
  function encender(){ if(!on) alternar(); return on; }
  const activo=()=>on;
  return {alternar, encender, activo, ambiente, deslizar, viento:setViento, impacto, aviso, latido, final, musica, piezas:()=>Object.keys(PIEZAS)};
})();
