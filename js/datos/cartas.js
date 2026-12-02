/* =====================================================================
   CARTAS — solo datos, sin lógica. Formato en docs/NUCLEO.md.
   zonas:    dónde puede salir ('*' = cualquiera)
   momentos: 0 madrugada, 1 mañana, 2 mediodía, 3 tarde, 4 noche
   requiere: condiciones declarativas (ver Juego.cumple)
   escena:   lo que el motor muestra (postura, fuego, niebla, abrir…)
   opción:   { t, fx, estado, mundo, flag, huella, ir, c }
   salva + fuente: solo con dato verificado. Sin fuente, no hay salva.
   ===================================================================== */
const CARTAS = [

/* ---------------- Escena de muestra, pasada al nuevo formato ---------------- */
{ id:'turbera-agua-turbia', zonas:['turbera'], momentos:[0,1], peso:3, unaVez:true,
  escena:{ postura:'agachado' },
  texto:'Pasaste la noche junto a la moto varada. Tienes la boca seca. El único agua cerca es un charco de la turbera, marrón como café cargado.',
  izq:{ t:'Beber ya', fx:{agua:25, mente:5}, flag:'estomago',
        c:'El agua helada te devuelve el aliento. Por ahora no pasa nada. El agua del páramo cobra días después.' },
  der:{ t:'Filtrar y hervir', fx:{agua:20, calor:-10, cuerpo:-5},
        c:'Pasas el agua por la camiseta y la hierves en el jarro de lata. Tarda. La camiseta queda empapada y el viento te la pega fría a la piel.' },
  salva:'El color marrón viene de la materia orgánica de la turbera. Lo peligroso no se ve: bacterias y parásitos. Deja reposar o filtra con tela, y luego hierve. Por encima de 2.000 m, hierve 3 minutos.',
  fuente:'CDC, Making Water Safe in an Emergency', aprende:'agua-hervir' },

{ id:'turbera-frailejon-hojas', zonas:['turbera','frailejonal'], momentos:[1], peso:2, unaVez:true,
  escena:{ postura:'sentado', fogata:true, fuego:.25, viento:.6, rafagas:.5, rachas:true },
  texto:'El viento sube por la ladera. Las brasas de anoche apenas humean. Al lado, un frailejón conserva su falda de hojas secas.',
  izq:{ t:'Arrancar sus hojas secas', fx:{calor:25}, huella:1, mundo:{frailejones:-1},
        c:'Las hojas prenden rápido y el calor te vuelve a las manos. El frailejón queda con el tronco desnudo. El páramo lo recordará.' },
  der:{ t:'Caminar para calentarte', fx:{cuerpo:-10, calor:10, agua:-5},
        c:'Das vueltas hasta que el cuerpo responde. Gastas fuerza y agua, pero el frailejón sigue entero.' },
  salva:'Las hojas muertas del frailejón no caen: se quedan pegadas al tronco y lo protegen del frío nocturno. Sin ellas, la planta queda expuesta. Y crece muy despacio, de 1 a 4 cm por año: lo que quemas en minutos tardó décadas.',
  fuente:'Espeletia: descripción botánica; estudio de lesiones en frailejones de Cundinamarca (tasa de crecimiento)', aprende:'frailejon-falda' },

{ id:'encrucijada-niebla', zonas:['turbera'], momentos:[2], peso:3, unaVez:true,
  escena:{ postura:'pie', niebla:.9, abrir:true, moto:false },
  texto:'La niebla se abre unos minutos. Hacia abajo brilla una laguna. Hacia arriba, un risco desde donde se vería el valle.',
  izq:{ t:'Bajar a la laguna', fx:{agua:15, calor:-10}, ir:'laguna',
        c:'Junto a la laguna hay agua de sobra, pero el aire húmedo te cala hasta los huesos.' },
  der:{ t:'Subir al risco', fx:{cuerpo:-15, agua:-10, mente:15}, ir:'risco',
        c:'Arriba te falta el aire y el corazón golpea. Pero ves la carretera a lo lejos. Ya sabes hacia dónde caminar.' } },

{ id:'tarde-fuego-o-caminar', zonas:['*'], momentos:[3], peso:2, unaVez:true,
  escena:{ postura:'pie' },
  texto:'El sol se hunde detrás de la cordillera. En una hora el frío será otro. Puedes armar fuego aquí, o seguir con la última luz.',
  izq:{ t:'Armar fuego aquí', fx:{calor:20, mente:10, cuerpo:-5}, flag:'fuego',
        c:'Juntas lo que encuentras y prendes el fuego de espaldas al viento. Cuando cae la noche, ya tienes brasas.' },
  der:{ t:'Seguir caminando', fx:{cuerpo:-15, calor:-20, mente:-5},
        c:'Avanzas mientras queda luz. Al oscurecer, el pajonal esconde los huecos y la turbera se traga las botas.' },
  salva:'Por encima de unos 3.500 m, el páramo queda expuesto a temperaturas bajo cero de noche; en el páramo de Berlín se han registrado heladas de hasta −7 °C.',
  fuente:'«Freezing Risk in Tropical High-Elevation Anurans», South American Journal of Herpetology; Agronegocios, heladas en el páramo de Berlín' }

];
