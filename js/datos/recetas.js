/* =====================================================================
   FABRICAR Y EXPLORAR — solo datos. Diseño en docs/MINIJUEGOS.md.
   MATERIALES: dónde se encuentran (zona → probabilidad por toque),
               cuánto espacio ocupan en la mochila y si dejan huella.
   RECETAS:    qué piden, cómo se aprenden, qué minijuego usan y qué hacen.
   Cada «salva» cita su fuente en docs/FUENTES.md.
   ===================================================================== */
const ESPACIO_MOCHILA = 12;

const MATERIALES = {
  pajonal:   { nombre:'pajonal seco',  espacio:1, zonas:{ turbera:.5, laguna:.45, frailejonal:.35, risco:.15, refugio:.25 } },
  piedra:    { nombre:'piedra',        espacio:2, zonas:{ risco:.55, laguna:.35, turbera:.2, refugio:.35, frailejonal:.15 } },
  palo:      { nombre:'palo',          espacio:1, zonas:{ frailejonal:.3, refugio:.25, turbera:.1, laguna:.1 } },
  hojarasca: { nombre:'hojarasca de frailejón', espacio:1, zonas:{ frailejonal:.4 }, huella:1 },
  arena:     { nombre:'arena',         espacio:1, zonas:{ laguna:.4 } },
  carbon:    { nombre:'carbón de la fogata', espacio:1, zonas:{}, fogata:.6 },   // solo donde hubo fuego
  botella:   { nombre:'botella plástica', espacio:1, zonas:{ laguna:.12 } },      // basura que baja del campamento
  alambre:   { nombre:'alambre',       espacio:1, zonas:{ laguna:.08, frailejonal:.05 } },
  tela:      { nombre:'tira de tela',  espacio:1, zonas:{} }                      // se corta de la camiseta o de la lona
};

const RECETAS = [
  { id:'cama', nombre:'Cama aislante', pide:{ pajonal:4 }, juego:'capas', da:'cama', usos:3,
    sabe:['aislar-suelo'], deInicio:false,
    texto:'Una capa gruesa de pajonal seco entre el cuerpo y el suelo.',
    salva:'El suelo helado roba calor por conducción, mucho más rápido que el aire. Una capa gruesa con aire atrapado entre el cuerpo y el suelo es parte central de cualquier protección contra el frío.',
    fuente:'Wilderness Medical Society, guías de hipotermia accidental (2019)' },
  { id:'cortaviento', nombre:'Corta-viento', pide:{ piedra:3 }, juego:'muro', da:null,
    sabe:[], deInicio:true,
    texto:'Un muro bajo de piedras del lado de donde llega el viento.',
    salva:'El viento se lleva la capa de aire tibio que rodea la piel y acelera la pérdida de calor. Resguardarse del viento protege, aunque la temperatura sea la misma.',
    fuente:'Servicio Meteorológico de EE. UU. (NWS) y NOAA, Wind Chill' },
  { id:'filtro', nombre:'Filtro de agua', pide:{ botella:1, tela:1, carbon:1, arena:1 }, juego:'orden', da:'filtro', usos:8,
    sabe:['filtro-agua'], deInicio:false,
    texto:'Una botella cortada con capas de tela, carbón y arena.',
    salva:'Filtrar con tela, arena o carbón aclara el agua y le quita el sedimento, pero no quita los virus ni todas las bacterias. Después hay que hervirla.',
    fuente:'CDC, How to Make Water Safe in an Emergency; CDC, Water Treatment Options When Hiking, Camping or Traveling' },
  { id:'lazo', nombre:'Lazo', pide:{ alambre:1, palo:1 }, alterna:{ cuerda:1, palo:1 }, juego:'nudo', da:'lazo', usos:1,
    sabe:['lazo'], deInicio:false,
    texto:'Un nudo corredizo atado a una estaca, para un sendero de conejo.',
    salva:'Un lazo simple es un nudo corredizo sobre un sendero o la entrada de una madriguera, atado a una estaca firme. Muchos animales escapan si no hay algo que lo tense.',
    fuente:'Fuentes secundarias sobre lazos de supervivencia (pendiente de verificar contra el manual FM 3-05.70)' },
  { id:'tablillas', nombre:'Entablillado', pide:{ palo:2, tela:1 }, juego:'entablillar', da:null,
    sabe:['entablillar'], deInicio:false,
    texto:'Dos palos y tiras de tela para inmovilizar una torcedura.',
    salva:'Se entablilla desde la articulación de arriba hasta la de abajo de la lesión, firme pero sin apretar: entumecimiento, hormigueo, piel pálida o fría debajo son señal de que está muy apretado.',
    fuente:'MedlinePlus, Splints; Alberta Health, Arm splint and sling; Cruz Roja Canadiense' }
];
