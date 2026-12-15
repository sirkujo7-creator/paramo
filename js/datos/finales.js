/* =====================================================================
   FINALES Y CAUSAS DE MUERTE — solo datos.
   Cada muerte se explica con «Lo que mató y lo que salva», con fuente.
   ===================================================================== */
const CAUSAS = {
  hipotermia: { corta:'el frío', titulo:'Hipotermia',
    mato:'Primero tiritabas tanto que no podías abrir la cremallera. Después el temblor paró y sentiste algo parecido al alivio. Ya no pensabas bien. Te sentaste a descansar un momento.',
    salva:'Cuando la temperatura central baja de unos 32 °C, el temblor se debilita y se detiene, y la confusión crece: el cuerpo deja de defenderse justo cuando más lo necesita. Lo que protege es aislarse del suelo, cortar el viento, mantenerse seco y no quitarse capas.',
    fuente:'Wilderness Medical Society, guías de hipotermia accidental (2019), resumidas en American Family Physician (2020)' },
  deshidratacion: { corta:'la sed', titulo:'Deshidratación',
    mato:'Tenías agua a cada paso y no te atreviste a tomarla, o la que tomaste te vació. La lengua se volvió de cartón. El último día no pudiste levantarte.',
    salva:'El agua del páramo casi nunca falta: lo que falta es tratarla. Dejarla reposar o filtrarla con tela y luego hervirla, 3 minutos por encima de 2.000 m, permite beber toda la que el cuerpo pide.',
    fuente:'CDC, Making Water Safe in an Emergency' },
  agotamiento: { corta:'el agotamiento', titulo:'Agotamiento',
    mato:'Cada noche en el suelo te quitó un poco más. Ya no te alcanzaba la fuerza para buscar leña, ni para caminar hasta el agua. Te quedaste quieto entre el pajonal.',
    salva:'El suelo helado roba calor por conducción, mucho más rápido que el aire. Una capa gruesa de pajonal o de ramas, con aire atrapado entre ellas, entre el cuerpo y el suelo es parte central de cualquier protección contra el frío.',
    fuente:'Wilderness Medical Society, guías de hipotermia accidental (2019)' },
  extravio: { corta:'la propia cabeza', titulo:'Perdido',
    mato:'Dejaste de distinguir lo que veías de lo que pensabas. Caminaste detrás de una voz que sabía el camino. El páramo no tiene caminos.',
    salva:'Montañistas, navegantes solitarios y sobrevivientes de naufragios han descrito la sensación de una presencia que acompaña y aconseja en situaciones extremas. Puede dar ánimo, pero no ve el terreno: las decisiones se toman con lo que se ve, no con lo que se siente.',
    fuente:'Suedfeld, P. (1987). «The “sensed presence” in unusual environments». Environment and Behavior, 19, 33–52' },
  caida: { corta:'el risco', titulo:'La caída',
    mato:'El borde estaba más cerca de lo que parecía. Las piernas no obedecían como antes. Una piedra suelta bastó.',
    salva:'A esta altura, si alguien con dolor de cabeza y náuseas ya no puede caminar en línea recta, poniendo el talón delante de la punta del otro pie, tiene edema cerebral de altura: bajar es obligatorio y urgente.',
    fuente:'CDC, Yellow Book: High-Altitude Travel and Altitude Illness' },
  diarrea: { corta:'el agua sin hervir', titulo:'El agua cobró',
    mato:'Los retorcijones empezaron días después del charco. Cada hora te vaciabas un poco más. No pudiste reponer lo que perdías.',
    salva:'Las bacterias del agua sin tratar, como Campylobacter, suelen dar síntomas entre 2 y 5 días después de beberla; parásitos como Giardia, entre 1 y 2 semanas. Por eso el agua «que no hizo nada» no es prueba de nada. Hervirla rompe la cadena.',
    fuente:'CDC, Campylobacter: Clinical Overview; CDC, About Giardia Infection' },
  edema: { corta:'la altura', titulo:'Mal de altura',
    mato:'El dolor de cabeza no se fue con el descanso. Después vino el vómito, y luego no podías caminar derecho. Seguiste arriba.',
    salva:'El mal agudo de montaña empieza con dolor de cabeza y suele acompañarse de náuseas, mareo o cansancio. Si los síntomas empeoran en reposo, hay que bajar. Si aparece la marcha torpe, es edema cerebral: bajar de inmediato.',
    fuente:'CDC, Yellow Book: High-Altitude Travel and Altitude Illness' },
  pies: { corta:'los pies', titulo:'Pie de inmersión',
    mato:'Dormiste con las botas empapadas. A la mañana los pies estaban blancos, hinchados, y no los sentías. Al segundo día ya no podías apoyarlos.',
    salva:'El pie de inmersión puede aparecer incluso a unos 16 °C si los pies pasan mucho tiempo mojados: el pie mojado pierde calor unas 25 veces más rápido que el seco y los vasos se cierran. Hay que quitarse las medias mojadas y secar los pies.',
    fuente:'NIOSH (CDC), Cold Stress: Cold-related Illnesses in Workers; NIOSH Fast Facts' },
  infeccion: { corta:'una herida', titulo:'La herida',
    mato:'Era un corte pequeño. Lo envolviste con un trapo sucio y seguiste. Al tercer día la mano ardía y el brazo tenía una línea roja que subía.',
    salva:'Una herida se lava a fondo con agua limpia y jabón, sin tocarla con los dedos. Si quedó sucia, se deja abierta: cerrada atrapa las bacterias. Dolor, hinchazón, enrojecimiento, supuración o fiebre son señales de infección.',
    fuente:'CDC, Emergency Wound Care After a Natural Disaster' }
};

const FINALES = {
  rescate: { titulo:'El rescate',
    texto:'El ruido llega antes que la forma: un helicóptero de rescate, bajo, siguiendo tu columna de humo. Alguien en el valle la vio. Te suben envuelto en una manta térmica y el páramo se encoge debajo hasta volverse una mancha dorada entre la niebla.' },
  pie: { titulo:'De regreso a pie',
    texto:'Bajas por la canaleta del risco agarrado a las macollas, con las rodillas temblando. Al anochecer oyes un motor: la carretera. Un camión de leche frena. El conductor no pregunta nada; te da su chaqueta.' },
  moto: { titulo:'La moto',
    texto:'El motor tose, se ahoga, y vuelve. Esta vez se queda. Bajas por la trocha en primera, con el freno de atrás apretado y el páramo cerrándose a tu espalda.' },
  mineros: { titulo:'Con los mineros',
    texto:'Te dan comida caliente, una carpa y un turno en la motobomba. La laguna se vuelve café un poco más cada día. En un mes bajas con ellos en un camión, con plata en el bolsillo y el olor del mercurio en la ropa.' },
  quedarse: { titulo:'Quedarse',
    texto:'Dejas abajo la vida que tenías. Terminas lo que Aurora empezó: medir, contar, cuidar. El próximo viajero te encontrará vivo.' }
};

// epílogo de la huella: el valle años después, sin juicio, con un dato real
const EPILOGO = {
  dato:'Los páramos de Colombia dan agua a cerca de 17 millones de personas, más o menos un tercio del país.',
  fuente:'Instituto Humboldt, Biodiversidad 2015 (ficha 407)',
  baja:'Años después, el río que baja del páramo de la Niebla sigue llegando limpio al valle. Los frailejones que dejaste en pie miden apenas unos centímetros más.',
  media:'Años después, el río baja al valle más delgado en verano. En la turbera quedan cicatrices que todavía no se cierran.',
  alta:'Años después, el cauce que baja del páramo llega turbio en invierno y casi seco en verano. Donde estaban los frailejones crece pasto de potrero.'
};

// epílogo por hilo: qué fue de cada persona. Se muestran las líneas cuyas condiciones se cumplen.
// si: flags que deben estar · no: flags que no deben estar · vivo: solo si el viajero salió con vida
const EPILOGO_HILOS = [
  { si:['wilson-muerto'], texto:'Wilson quedó bajo la canaleta. Su mamá recibió el celular que nunca alcanzó a usar.' },
  { si:['wilson-viene'], vivo:true, texto:'Wilson bajó contigo por el camino de las mulas. En el pueblo, un médico le dijo la palabra mercurio. El temblor no se le quitó del todo.' },
  { si:['wilson-salvado'], no:['wilson-viene'], texto:'Wilson siguió en la mina. Cada año le tiemblan más las manos.' },
  { si:['denunciar'], vivo:true, texto:'Contaste lo de la mina. Meses después, una brigada desmontó el campamento. La laguna tardó años en dejar de ser café. Rubén no volvió a conseguir trabajo en la vereda.' },
  { si:['callar'], vivo:true, texto:'No dijiste nada. El campamento siguió ahí otros dos inviernos, hasta que el oro se acabó.' },
  { si:['ruben-perdon'], texto:'Rubén volvió a subir con Abelardo, como su papá. Arreando, no cavando.' },
  { si:['ruben-culpa'], texto:'Rubén sigue en la laguna. Dicen que habla solo de noche.' },
  { si:['matilde-sabe'], texto:'Matilde bajó con la verdad entera. No denunció a nadie con nombre propio: escribió una carta al periódico del pueblo que empezaba «Nadie mató a mi hermana».' },
  { si:['matilde-media'], texto:'Matilde denunció al guardaparques. A él lo trasladaron. Del campamento nadie habló, y la laguna siguió café.' },
  { si:['cruz-vista'], texto:'Ahora la cruz tiene dos nombres de visitantes en la lata: el de Matilde y el tuyo.' },
  { secreto:'abelardo-tarde', texto:'Don Abelardo sigue pasando cada quince días. Nunca más se queda en una finca si sabe que hay alguien arriba.' },
  { si:['perro'], vivo:true, figura:'perro-viejo', texto:'El perro bajó contigo. Vivió once años más, con el hocico cada vez más blanco. Nunca dejó de dormir contra la puerta.' },
  { si:['perro'], muerto:true, figura:'perro-duerme', texto:'Cuando te encontraron, el perro seguía ahí, echado contra tu espalda. No dejó que nadie se acercara hasta el segundo día.' },
  { si:['perro-piedras'], texto:'El montón de piedras sigue en el páramo. Un arriero que pasó años después le puso una más encima, sin saber por qué.' },
  { si:['collar-cabuya'], vivo:true, texto:'El collar de cabuya bajó contigo. Cuelga de un clavo junto a la puerta, y no has dejado que nadie lo cambie de sitio.' },
  { si:['collar-cabuya'], muerto:true, texto:'Cuando te encontraron, tenías amarrado a la mochila un collar de cabuya. Nadie supo de quién era.' },
  { si:['osa-cuaderno'], texto:'Tu dibujo de la osa quedó en el cuaderno. Años después, otro viajero vio en la misma ladera a una osa grande, sola, con una media luna rota en el pecho.' },
  { si:['perro-perdido'], texto:'Nadie volvió a ver al perro del collar de cabuya. Don Abelardo dice que una noche lo oyó ladrar en el risco.' },
  { si:['guzman-bajar'], vivo:true, texto:'Bajaste al pueblo en el zaino viejo de los Guzmán, envuelto en su cobija. Efraín no quiso que le devolvieras nada.' },
  { si:['guzman-callar'], texto:'Los Guzmán siguieron quemando, cada verano un poco más arriba. La papa llegó hasta donde antes estaba el frailejonal.' },
  { si:['guzman-contar'], texto:'Contaste lo de la quema. A los Guzmán les pusieron una multa que no pudieron pagar; Efraín vendió las mulas. El frailejonal quemado tarda más que una vida en volver.' },
  { si:['wilson-daniela'], texto:'Wilson y Daniela bajaron juntos al valle. Ella estudia enfermería en Ibagué. Él todavía no puede llevar una taza llena sin derramarla.' },
  { si:['hernan-corrige'], texto:'Hernán corrigió el informe de Aurora. A los tres meses lo trasladaron lejos. Matilde le escribió una carta que él guarda en la billetera.' },
  { si:['hernan-calla'], texto:'Hernán no corrigió el informe. Cada año, cuando Matilde sube, él está de vacaciones.' },
  { si:['osa-muerta'], texto:'La piel de la osa terminó en el piso de una finca del valle. Leonel cobró lo prometido.' },
  { si:['cria-sola'], texto:'Nadie volvió a ver al osezno.' },
  { si:['osa-espantada'], no:['osa-muerta'], texto:'La osa cruzó al otro lado de la cordillera esa noche y no volvió a bajar a los potreros.' },
  { si:['leonel-salvado'], texto:'Leonel no volvió a cazar. Ahora sube turistas a la laguna y les pide que no toquen los frailejones.' },
  { si:['leonel-dejado'], texto:'A Leonel lo encontraron dos semanas después, en su propio lazo. En la vereda nadie preguntó mucho.' },
  { si:['lucia-muerta'], texto:'Lucía quedó en el hueco entre las rocas, abrazada a la urna de su papá. Su cuaderno pasó a la cadena, junto al de Aurora.' },
  { si:['lucia-bajo'], texto:'Lucía llegó al pueblo con tu nombre escrito en la palma de la mano.' },
  { si:['lucia-ojo-agua'], texto:'La ceniza del papá de Lucía bajó con el arroyo hasta el valle. Ella dice que ahora, cuando abre la llave, lo saluda.' },
  { si:['lucia-abandonada'], no:['lucia-muerta'], texto:'Nadie supo si Lucía bajó. En la vereda cuentan que, días después, una muchacha con una urna en los brazos pidió agua en una finca y siguió de largo.' },
  { si:['osa-protegida'], no:['osa-muerta'], texto:'Leonel nunca encontró a la osa. Siguió buscándola por el lado del viento.' },
  { si:['minga'], texto:'En la vereda todavía cuentan del forastero que cargó piedras en la minga, como uno más.' },
  { secreto:'yesenia-paginas', texto:'Las hojas que guardaba Yesenia, con las cifras de mercurio de Aurora, quedaron en el cuaderno para el que venga.' }
];
