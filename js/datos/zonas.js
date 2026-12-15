/* =====================================================================
   ZONAS DEL PÁRAMO DE LA NIEBLA — solo datos.
   conecta: a qué zonas se llega desde aquí (las encrucijadas lo usan).
   vista:   lo que el motor dibuja. suelo nombra arte/capas/<suelo>.png; si
            esa imagen todavía no existe, el motor usa arte/capas/suelo.png.
   refugio: protege del viento y de la noche (baja menos el Calor).
   ===================================================================== */
const ZONAS = {
  turbera: {
    nombre: 'La turbera', altura: 3800,
    lugar: 'La turbera, 3.800 m',
    conecta: ['frailejonal', 'laguna', 'risco'],
    refugio: 0,
    vista: { moto: true, frailejones: 'normal', pajonal: 1, viento: .3, rafagas: .2, niebla: .06 }
  },
  frailejonal: {
    nombre: 'El frailejonal', altura: 3850,
    lugar: 'El frailejonal, 3.850 m',
    conecta: ['turbera', 'refugio', 'laguna'],
    refugio: .3,
    vista: { suelo: 'suelo-frailejonal', moto: false, frailejones: 'denso', pajonal: .7, viento: .16, rafagas: .1, niebla: .12 }
  },
  laguna: {
    nombre: 'La laguna', altura: 3750,
    lugar: 'La laguna, 3.750 m',
    conecta: ['turbera', 'frailejonal', 'refugio'],
    refugio: 0,
    vista: { suelo: 'suelo-laguna', moto: false, frailejones: 'pocos', pajonal: 1.2, viento: .6, rafagas: .5, niebla: .1, rachas: true }
  },
  risco: {
    nombre: 'El risco', altura: 4100,
    lugar: 'El risco, 4.100 m',
    conecta: ['turbera', 'refugio'],
    refugio: 0,
    vista: { suelo: 'suelo-risco', moto: false, frailejones: 'ninguno', pajonal: .45, viento: .7, rafagas: .55, niebla: .03, rachas: true }
  },
  refugio: {
    nombre: 'El alero de roca', altura: 3900,
    lugar: 'El alero de roca, 3.900 m',
    conecta: ['frailejonal', 'laguna', 'risco'],
    refugio: .7,
    vista: { suelo: 'suelo-refugio', moto: false, frailejones: 'ninguno', pajonal: .8, viento: .12, rafagas: .08, niebla: .05, fogata: true }
  }
};
const MOMENTOS = ['Madrugada', 'Mañana', 'Mediodía', 'Tarde', 'Noche'];

// nombres de los objetos de la mochila, para mostrarlos
const OBJETOS = {
  jarro:'jarro de lata', celular:'celular sin señal', navaja:'navaja', chocolatina:'chocolatina',
  poncho:'poncho de plástico', linterna:'linterna', gafas:'gafas oscuras', 'llave-bujia':'llave de bujía',
  cuerda:'cuerda', lona:'lona de la carpa', pieza:'bujía nueva', ruana:'ruana de lana', cobija:'cobija de lana'
};
