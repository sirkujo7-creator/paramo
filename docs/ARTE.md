# Páramo — reglas de arte y prompts para ChatGPT

Todas las imágenes se generan con ChatGPT **en una sola conversación**, adjuntando `arte/referencia/estilo-maestro.png` en el primer mensaje junto con el bloque de reglas.

- Si una imagen se desvía: "No cumple la regla 3 (paleta) y la 7 (personaje). Repítela cumpliendo todas las reglas."
- Si la conversación se alarga y ChatGPT olvida las reglas, volver a pegar el bloque.
- Los colores de la paleta son aproximados; el motor ajusta el color al montar las capas.

## Bloque de reglas (pegar en el primer mensaje)

```
REGLAS DE ARTE — PROYECTO "PÁRAMO" (aplícalas a TODAS las imágenes de esta conversación)

1. REFERENCIA MAESTRA
- La imagen adjunta es la referencia de estilo. Toda imagen nueva debe parecer hecha por el mismo artista, el mismo día, para el mismo juego.
- Ante cualquier duda, imita la referencia antes que mi descripción.

2. ESTILO
- Ilustración plana por capas, con textura sutil de gouache y papel. Pinceladas visibles pero contenidas.
- Siluetas limpias y legibles. Pocas formas grandes, nada de detalle fino innecesario.
- Sin contornos de línea negra. Las formas se separan por valor y color, no por línea.
- Sin realismo fotográfico, sin 3D, sin anime, sin estilo cómic.

3. PALETA (aproximada, no salirse de ella)
- Cielo y niebla: grises azulados claros (#C9CFD3, #9FADB8, #E4E6E3).
- Cordilleras: azules grisáceos que se aclaran con la distancia (#34495A cercana, #4F6577 media, #6F8597 lejana).
- Pajonal y suelo: dorados y ocres (#C9962F, #A87A22), musgo oliva (#8A7A2A), turba oscura (#3A3128).
- Rocas: gris carbón (#3B3D40). Agua: gris azulado oscuro con reflejos del cielo (#5B6B78).
- Frailejones: hojas plata verdosa (#C9CBB8, #A9B09A), falda de hojas secas marrón oscuro (#2F2A24, #4A3B2A), flores amarillo ocre (#D6A83A).
- Único acento saturado: el rojo de la bufanda (#B8322A). Ningún otro rojo fuerte en el juego.

4. LUZ
- Todas las capas y sprites se dibujan con luz neutra de día nublado: difusa, desde arriba, sin sol visible, sin sombras duras.
- El juego tiene amanecer, día, atardecer y noche, pero esas horas las agrega el motor del juego recoloreando las imágenes. Por eso no dibujes amaneceres, atardeceres, noche ni luces de colores, salvo que el prompt diga "excepción".
- Única excepción prevista: el cielo nocturno, que se pedirá aparte.

5. PERSPECTIVA Y ESCALA
- Vista frontal a la altura de los ojos, ligeramente desde arriba, como en la referencia.
- Horizonte a la misma altura que en la referencia.
- Escala coherente: un frailejón adulto mide entre 1,5 y 3 veces la altura de la persona. La moto, algo más baja que la persona.

6. BOTÁNICA Y LUGAR (páramo andino colombiano, 3.800 m)
- Frailejón (Espeletia): roseta densa de hojas estrechas, alargadas y gruesas, cubiertas de pelos blancos plateados de aspecto aterciopelado. Tronco cubierto de hojas secas que cuelgan como una falda. Flores amarillas en tallos largos. Nunca hojas anchas y lisas tipo agave.
- Pajonal en macollas (manojos), no césped uniforme.
- Sin árboles altos en primer plano, sin palmeras, sin cactus, sin animales salvo que se pidan.

7. PERSONAJE (idéntico en cada aparición)
- Adulto de complexión media. Gorro de lana oscuro sin pelo visible, chaqueta gruesa gris oscuro, bufanda roja, pantalón oscuro, botas oscuras, mochila pequeña marrón.
- Rostro muy simple o no visible. Sin rasgos de anime.
- Mismas proporciones y colores en todas las posturas.

8. REGLAS TÉCNICAS PARA CAPAS Y SPRITES
- Fondo transparente siempre que se pida una capa o un sprite. Si no es posible, fondo de un solo color plano (#00FF00) sin degradado ni sombra.
- Elementos de una hoja de sprites: bien separados, sin tocarse ni recortarse en el borde.
- Cada elemento completo, sin cortar por el marco.
- Sin sombra proyectada en el fondo transparente, solo una sombra de contacto muy leve en la base cuando se indique.
- Sin texto, sin letras, sin marcas de agua, sin marcos, sin bordes, sin firmas.
- La mayor resolución posible.

10. LUZ DE LOS OBJETOS SUELTOS (agregada el 3 de diciembre de 2026)
- Todo objeto o sprite que vaya sobre un fondo pintado lleva la misma luz que el fondo: difusa, desde arriba, de día nublado. Sin brillos ni reflejos fuertes, sin sombra propia proyectada.
- La perspectiva del objeto debe coincidir con la del fondo donde se usará (por ejemplo, vista desde arriba a 45 grados en los primeros planos).

9. CONSISTENCIA
- No inventes elementos que no pedí.
- Si una regla choca con el prompt, gana la regla, salvo que el prompt diga "excepción".
- Antes de cada imagen, revisa mentalmente las reglas 2, 3, 4 y 7.
```

## Prompts de capas y sprites

Guardar cada resultado en `arte/capas/` o `arte/sprites/` con el nombre indicado.

| Archivo | Prompt |
| --- | --- |
| `capas/cielo-dia.png` | Usando exactamente el estilo de la imagen adjunta, genera solo el cielo: nubes en capas, gris azulado, luz neutra de día nublado. Sin montañas, sin suelo, sin personajes. Formato vertical 4:5. |
| `capas/cielo-noche.png` | Excepción a la regla 4. Mismo estilo de la imagen adjunta. Genera solo un cielo nocturno de páramo andino a 3.800 m: cielo muy despejado, azul profundo casi negro, muchas estrellas, la Vía Láctea visible, luna creciente, algunas nubes bajas oscuras cerca del horizonte. Sin montañas, sin suelo. Formato vertical 4:5. |
| `capas/cordillera-lejana.png` | Mismo estilo de la imagen adjunta. Genera solo la cordillera más lejana como una franja de silueta horizontal ancha, con su degradado y algo de niebla en la base, sobre fondo transparente. Sin cielo ni suelo. Formato horizontal amplio. |
| `capas/cordillera-media.png` | Igual al anterior, pero la cordillera media. |
| `capas/cordillera-cercana.png` | Igual al anterior, pero la cordillera cercana con bosque bajo. |
| `capas/suelo.png` | Mismo estilo de la imagen adjunta. Genera solo el suelo en primer y medio plano: turbera ondulada con pasto dorado, musgo, rocas oscuras y dos o tres charcos de agua oscura, vista ligeramente desde arriba. Todo lo que está por encima del horizonte, transparente. Sin plantas altas, sin personajes, sin moto. Formato vertical 4:5. |
| `sprites/frailejones.png` | Mismo estilo de la imagen adjunta. Una hoja de sprites con 4 frailejones (Espeletia) separados en fila, de distintas alturas, sobre fondo transparente. Botánicamente fieles: roseta densa de hojas estrechas, alargadas y gruesas, cubiertas de pelos blancos plateados de aspecto aterciopelado; tronco cubierto de hojas secas marrones que cuelgan como una falda; algunos con tallos largos de flores amarillas. Uno de ellos con el tronco desnudo, sin la falda de hojas secas. Luz neutra. |
| `sprites/pajonal.png` | Mismo estilo de la imagen adjunta. Una hoja de sprites con 6 macollas de pajonal del páramo (pasto alto en manojos, dorado y ocre), de distintos tamaños, separadas sobre fondo transparente. Luz neutra. |
| `sprites/personaje.png` | Mismo estilo de la imagen adjunta. Una hoja de personaje con la misma persona en 3 posturas separadas sobre fondo transparente: de pie de espaldas; agachado de perfil recogiendo agua con las manos; sentado de perfil con las manos extendidas hacia un fuego (sin dibujar el fuego). Ropa idéntica en las tres: gorro de lana oscuro, chaqueta oscura gruesa, bufanda roja, pantalón oscuro, botas, mochila marrón pequeña. Sin pelo visible bajo el gorro. Luz neutra. |
| `sprites/objetos.png` | Mismo estilo de la imagen adjunta. Una hoja de sprites sobre fondo transparente con: una moto de trocha vieja de perfil con un bulto amarrado atrás; una fogata pequeña de piedras con leños carbonizados, apagada (sin llamas); un jarro de lata. Luz neutra. |

## Correcciones respecto a la referencia

La referencia se eligió por su composición en capas, paleta corta y acento rojo. Dos cosas **no** se copian de ella:

1. Sus frailejones parecen agaves (hojas anchas y lisas). Deben seguir la regla 6.
2. Su personaje tiene pelo de anime y no lleva gorro. Debe seguir la regla 7.

## Cómo usará el motor estas imágenes

- Cielo, cordilleras y suelo: capas con parallax y niebla animada entre ellas.
- Frailejones y pajonal: sprites que se mecen con el mismo campo de viento.
- Personaje: posturas como sprites, con respiración, temblor y vaho animados por el motor.
- Hora del día: recoloreo continuo (amanecer, día, atardecer, noche). El fuego ilumina la escena, sobre todo de noche.

## Zonas y caminata (segunda tanda)

Misma conversación de ChatGPT y mismas reglas. Cada suelo de zona va en formato vertical 4:5, con todo lo que está por encima del horizonte transparente y el horizonte a la misma altura que en `capas/suelo.png`, para que encaje con las cordilleras.

| Archivo | Prompt |
| --- | --- |
| `capas/suelo-laguna.png` | Mismo estilo de la imagen de referencia. Genera solo el suelo de una zona de laguna de páramo: una laguna de aguas oscuras y quietas que ocupa buena parte del plano medio, orillas de musgo y pajonal dorado, algunas rocas, vista ligeramente desde arriba. Todo lo que está por encima del horizonte, transparente, y el horizonte a la misma altura que en el suelo anterior. Sin plantas altas, sin personajes. Formato vertical 4:5. |
| `capas/suelo-frailejonal.png` | Mismo estilo de la imagen de referencia. Genera solo el suelo de un frailejonal denso: terreno ondulado con musgo, pajonal bajo y hojarasca seca de frailejón en el piso, algunas piedras. Sin frailejones dibujados (se agregan aparte). Todo lo que está por encima del horizonte, transparente, con el horizonte a la misma altura que en el suelo anterior. Formato vertical 4:5. |
| `capas/suelo-risco.png` | Mismo estilo de la imagen de referencia. Genera solo el suelo de un risco rocoso: una plataforma de roca gris carbón con grietas, líquenes y pajonal ralo, que termina en un borde de precipicio en el plano medio. Todo lo que está por encima del horizonte, transparente, con el horizonte a la misma altura que en el suelo anterior. Formato vertical 4:5. |
| `capas/suelo-refugio.png` | Mismo estilo de la imagen de referencia. Genera solo el suelo de un refugio natural: un alero de roca grande y bajo que forma una cueva poco profunda en el plano medio, piso de tierra seca y piedras, pajonal alrededor. Todo lo que está por encima del horizonte y fuera de la roca, transparente, con el horizonte a la misma altura que en el suelo anterior. Formato vertical 4:5. |
| `sprites/personaje-camina.png` | Mismo estilo de la imagen de referencia. Hoja de animación con la misma persona caminando de perfil hacia la derecha, en 6 cuadros separados y alineados en una fila sobre fondo transparente, con el mismo tamaño en todos: un ciclo de paso completo. Ropa idéntica a la hoja de personaje: gorro de lana oscuro, chaqueta oscura gruesa, bufanda roja, pantalón oscuro, botas, mochila marrón pequeña. Sin suelo debajo. Luz neutra. |
| `sprites/personaje-espalda-camina.png` | Igual al anterior, pero caminando de espaldas, alejándose hacia el fondo, en 6 cuadros. |

## Tercera tanda: personaje, primeros planos, personas y animales

Misma conversación de ChatGPT y mismas reglas. Orden de prioridad: **A → B → C → D → E → F**. Guardar cada archivo con su nombre exacto. Si ChatGPT no da transparencia, fondo verde plano #00FF00 (el motor lo recorta).

### A. El personaje por piezas y posturas completas

**Caminata (3 de diciembre de 2026):** se anima con cuadros dibujados (`sprites/personaje-camina.png` y `sprites/personaje-camina-espalda.png`, 6 cuadros cada una); salieron consistentes y se ven mejor que la deformación. `herramientas/atlas.py` centra cada cuadro en el torso para que no tiemble de lado.

**Decisión del 3 de diciembre de 2026:** se descartó el títere de piezas sueltas (ChatGPT las dibuja sin proporciones comunes y se ve ordinario). El movimiento sale de **figuras completas animadas por deformación**: `herramientas/esqueleto.py` separa la figura en capas, rellena lo tapado y le pone una malla con esqueleto que el motor dobla (como Spine). Lo quieto usa posturas completas. **Todas las piezas y posturas a la misma escala que `sprites/personaje.png`.**

| Archivo | Prompt |
| --- | --- |
| `sprites/personaje-neutro-perfil.png` | Usando exactamente el estilo de la imagen de referencia y la misma persona de las posturas que ya hiciste, dibuja la figura completa de perfil mirando a la derecha, de pie, en postura neutra para animar: piernas un poco separadas (una adelante y otra atrás), brazos colgando ligeramente separados del cuerpo y algo adelante, de modo que ningún brazo ni pierna tape el torso. Ropa idéntica. Una sola figura grande, completa, centrada, sobre fondo transparente limpio, sin resplandor. Luz neutra, sin sombras, sin texto. |
| `sprites/personaje-neutro-espalda.png` | Igual a la anterior, con la misma persona y la misma escala, pero de espaldas: de pie, piernas un poco separadas, brazos colgando ligeramente separados del cuerpo, sin tapar el torso ni la mochila. La bufanda roja asomando por el cuello y un extremo colgando a un lado. Sin pelo visible bajo el gorro. |
| `sprites/personaje-posturas-1.png` | Mismo estilo de la imagen de referencia. Hoja de personaje con la misma persona en 4 posturas completas, separadas sobre fondo transparente, a la misma escala: encogido de lado en el suelo durmiendo, con las rodillas contra el pecho; de rodillas de perfil soplando hacia el suelo con las manos ahuecadas; agachado de perfil trabajando con las manos hacia adelante y abajo (como reparando algo); de pie abrazándose a sí mismo, encorvado, tiritando. Ropa idéntica a la hoja de personaje. |
| `sprites/personaje-posturas-2.png` | Igual, con otras 4 posturas: sentado con las piernas cruzadas escribiendo en un cuaderno pequeño sobre las rodillas; de pie de perfil cojeando, con una pierna recogida y el cuerpo inclinado; de pie de espaldas con una mano en la frente haciendo visera, mirando a lo lejos; tendido boca abajo en el suelo, inmóvil, con un brazo extendido (sin sangre ni heridas visibles). |
| `sprites/manos.png` | Mismo estilo de la imagen de referencia. Hoja de sprites en primer plano de las manos de la persona, con los puños de la chaqueta gris oscura, separadas sobre fondo transparente: una mano sosteniendo un fósforo entre los dedos; dos manos ahuecadas juntas como para recoger agua; una mano abierta con la palma hacia arriba; una mano con tres dedos blancos y cerosos por el frío; una mano sosteniendo una navaja pequeña. Escala grande, mucho detalle. |

### B. Primeros planos de las escenas

| Archivo | Prompt |
| --- | --- |
| `capas/cerca-fogata.png` | Mismo estilo de la imagen de referencia. Primer plano visto un poco desde arriba de un círculo de piedras para fogata en el suelo del páramo, vacío, con tierra oscura y ceniza vieja en el centro, pajonal dorado y musgo alrededor, y el borde de una roca grande a un lado. Sin fuego, sin personas. El círculo ocupa el centro de la imagen. Formato vertical 4:5. |
| `sprites/fuego-materiales.png` | Mismo estilo de la imagen de referencia. Hoja de sprites sobre fondo transparente, separados: un manojo de pajonal seco dorado; un manojo de pajonal húmedo, más oscuro; un puñado de hojas secas de frailejón plateadas y marrones; un atado de astillas delgadas; tres leños gruesos distintos; cuatro piedras de distintos tamaños; una caja de fósforos abierta; un fósforo apagado; una hoja de cuaderno arrugada. Vistos un poco desde arriba. Luz neutra. |
| `sprites/fuego-estados.png` | Mismo estilo de la imagen de referencia. Hoja de sprites sobre fondo transparente con la misma fogata de piedras vista un poco desde arriba en 4 estados separados, sin llamas dibujadas: leña sin quemar armada en forma de tipi; leña a medio quemar y ennegrecida; brasas rojas y ceniza; ceniza gris fría. Excepción a la regla 4: el resplandor rojizo de las brasas está permitido. |
| `capas/cerca-moto.png` | Mismo estilo de la imagen de referencia. La misma moto de trocha vieja de `sprites/objetos.png` vista de perfil, grande, ocupando casi todo el ancho, apoyada en el barro de la turbera con el pajonal detrás. Sin persona. Formato horizontal amplio. |
| `sprites/moto-detalles.png` | Mismo estilo de la imagen de referencia. Hoja de sprites en primer plano sobre fondo transparente, separados: una bujía limpia con la punta café clara; una bujía con la punta mojada y brillante; una bujía con la punta negra de hollín; un filtro de aire de esponja seco; el mismo filtro empapado de agua y barro; un interruptor de manubrio rojo en posición RUN; el mismo en posición OFF; la parte de abajo de un carburador con su tornillo de drenaje; una llave de bujía. Sin texto ni letras en las piezas. |
| `sprites/huellas.png` | Mismo estilo de la imagen de referencia. Hoja de sprites de huellas en barro, vistas desde arriba, separadas sobre fondo transparente: huella de oso andino; huella de venado; huella de perro; huella de mula con herradura; huella de bota humana. Mismo barro oscuro alrededor de cada una. |

### C. Las personas

| Archivo | Prompt |
| --- | --- |
| `sprites/abelardo.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: un arriero campesino colombiano mayor, delgado, de ruana gris y café sin rojo, sombrero de ala, botas de caucho y un rejo enrollado al hombro, en 3 posturas separadas: de pie de perfil llevando del cabestro a una mula; de pie de frente con las manos en la ruana; sentado en cuclillas junto al suelo. Rostro sencillo, digno, sin caricatura. |
| `sprites/mulas.png` | Mismo estilo de la imagen de referencia. Dos mulas de carga de perfil, separadas sobre fondo transparente, con enjalmas y bultos de costal amarrados, una caminando y otra quieta. |
| `sprites/mineros.png` | Mismo estilo de la imagen de referencia. Hoja de personajes sobre fondo transparente, separados, sin rojo en la ropa: un hombre mayor de botas de caucho y chaqueta café gastada, apoyado en una pala; un muchacho de unos 19 años, flaco, con buzo azul y botas de caucho, cargando un costal; una mujer de unos 40 años con delantal y saco de lana, revolviendo una olla. Rostros simples y humanos, sin caricatura. |
| `capas/campamento-minero.png` | Mismo estilo de la imagen de referencia. Solo el campamento de minería ilegal en la orilla de una laguna de páramo: carpas de plástico azul, una motobomba, mangueras, una canaleta de madera, costales, lodo color café y la orilla pelada. Sin personas. Todo lo que está por encima del horizonte, transparente, con el horizonte a la misma altura que en `capas/suelo.png`. Formato vertical 4:5. |
| `sprites/perro.png` | Mismo estilo de la imagen de referencia. Hoja de sprites del mismo perro criollo flaco, de pelo corto color canela con manchas claras, una oreja rota y collar de cabuya, separado sobre fondo transparente en 6 posturas: de pie de perfil; caminando; echado enroscado durmiendo; sentado mirando; tumbado de lado, débil y enfermo; el mismo perro viejo, con el hocico canoso, de pie. |
| `sprites/aurora-objetos.png` | Mismo estilo de la imagen de referencia. Hoja de sprites sobre fondo transparente, separados: una carpa verde desteñida de montaña, medio caída; un cuaderno de campo cerrado envuelto en bolsa plástica; una lata oxidada; una cruz pequeña de palo amarrada con alambre; una mochila cubierta de escarcha caída en el pajonal; un termómetro de mínima viejo. |

### D. Los animales

| Archivo | Prompt |
| --- | --- |
| `sprites/oso.png` | Mismo estilo de la imagen de referencia. Hoja de sprites de un oso andino (oso de anteojos: pelaje negro con las marcas claras alrededor de los ojos y en el pecho), separado sobre fondo transparente en 4 posturas: caminando de perfil; de pie sobre las patas traseras mirando; sentado comiendo el corazón de una planta; una osa con su cría caminando. Botánica y zoología fieles. |
| `sprites/fauna-1.png` | Mismo estilo de la imagen de referencia. Hoja de sprites sobre fondo transparente, separados: un cóndor andino en vuelo con las alas abiertas; el mismo cóndor posado; un venado de cola blanca de pie; el mismo venado enredado en un alambre de púas; un conejo silvestre. |
| `sprites/fauna-2.png` | Mismo estilo de la imagen de referencia. Hoja de sprites sobre fondo transparente, separados: un pato andino nadando; una trucha arcoíris; una rana pequeña de páramo de color café; un colibrí de páramo en vuelo; el mismo colibrí dormido en una ramita; un toro negro de páramo de perfil. |
| `sprites/jauria.png` | Mismo estilo de la imagen de referencia. Tres perros asilvestrados flacos y sucios, de colores distintos y sin collar, en posturas separadas sobre fondo transparente: acechando con la cabeza baja; corriendo; de pie gruñendo. Que se distingan claramente del perro criollo con collar de cabuya. |

### E. Planos especiales

| Archivo | Prompt |
| --- | --- |
| `capas/picado-valle.png` | Mismo estilo de la imagen de referencia. Vista desde lo alto de un risco de páramo hacia abajo: en primer plano el borde de roca y pajonal ralo; muy abajo, el valle verde con una carretera gris que serpentea y un río. Formato vertical 4:5. |
| `capas/alero-techo.png` | Mismo estilo de la imagen de referencia. Solo el techo de roca de un alero visto desde adentro, oscuro, ocupando la parte superior de la imagen, con el borde irregular. Todo lo demás, transparente. Formato vertical 4:5. |

### F. Interfaz y epílogo

| Archivo | Prompt |
| --- | --- |
| `capas/cuaderno-pagina.png` | Mismo estilo de la imagen de referencia. Una página de cuaderno de campo vieja, vista de frente, con manchas de agua y barro, renglones tenues, sin texto escrito, y en los márgenes dibujos a lápiz de hojas de frailejón y musgo. Formato vertical. |
| `capas/valle-limpio.png` | Mismo estilo de la imagen de referencia. El valle al pie del páramo años después: un río claro y caudaloso bajando entre potreros verdes y un pueblo pequeño. Formato horizontal amplio. |
| `capas/valle-seco.png` | Igual al anterior, pero el río es un cauce casi seco y turbio, con piedras a la vista, y los potreros amarillos. |

### G. La red de personas (ver `docs/RELACIONES.md`)

Sin rojo en la ropa de nadie: el rojo es solo de la bufanda del viajero. Rostros simples, humanos y dignos, sin caricatura. Cada hoja con varias posturas para las escenas.

| Archivo | Prompt |
| --- | --- |
| `sprites/matilde.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: una mujer de unos 45 años, delgada, con chaqueta impermeable verde oscuro, gorro gris y una mochila grande, en 4 posturas separadas: de pie de frente, con un rollo de carteles bajo el brazo; pegando un cartel en una piedra; arrodillada con la mano sobre el suelo; sentada sosteniendo un cuaderno abierto, con la cabeza baja. |
| `sprites/guzman.png` | Mismo estilo de la imagen de referencia. Hoja de personajes sobre fondo transparente, separados: un campesino de unos 50 años con sombrero, ruana café y un azadón; una campesina de unos 45 años con pañoleta azul, saco de lana y un balde; una muchacha de unos 18 años con saco de lana amarillo ocre y botas de caucho, mirando a lo lejos. Cada uno en 2 posturas: de pie y trabajando. |
| `capas/finca-guzman.png` | Mismo estilo de la imagen de referencia. Solo el borde del páramo donde empieza una pequeña finca: una casa de bahareque con techo de zinc, un cultivo de papa en surcos sobre la ladera, un corral de palos con un ternero, humo de fogón saliendo de la casa, y frailejones quemados en el límite del cultivo. Sin personas. Todo lo que está por encima del horizonte, transparente, con el horizonte a la misma altura que en `capas/suelo.png`. Formato vertical 4:5. |
| `sprites/hernan.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: un guardaparques de unos 40 años con uniforme verde oliva sin insignias ni letras, gorra, botas de caucho y un radio de mano, en 3 posturas separadas: de pie de frente con el radio; caminando de perfil con un bastón; sentado escribiendo en una libreta. |
| `sprites/leonel.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: un cazador de unos 50 años, curtido, con sombrero gastado, chaqueta de lona café y un rollo de alambre al hombro, en 3 posturas separadas: de pie de perfil con una escopeta vieja apuntando al suelo; agachado armando una trampa de alambre; de pie de frente con los brazos cruzados. |
| `sprites/hombres-patron.png` | Mismo estilo de la imagen de referencia. Dos hombres de unos 30 años con chaquetas oscuras, gorras y botas, de pie, con actitud tensa y vigilante, sin armas visibles, sin insignias ni letras, en posturas separadas sobre fondo transparente: uno de frente, otro de perfil caminando. Que inquieten por la postura, no por exageración. |
| `sprites/lucia.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: una mujer de unos 30 años con chaqueta azul grisácea, casco de moto colgado de la mochila y pelo recogido bajo un gorro claro, en 4 posturas separadas: de pie de espaldas mirando a lo lejos; sentada abrazando las rodillas; agachada buscando algo en el suelo; de pie de perfil caminando. |
| `sprites/mineros-extra.png` | Mismo estilo de la imagen de referencia. Los mismos tres mineros de `sprites/mineros.png` en otras posturas separadas sobre fondo transparente: el hombre mayor sentado con la cabeza entre las manos; el muchacho mirándose las manos que tiemblan; la mujer de pie en la entrada de una carpa azul, guardando un paquete envuelto en plástico bajo el delantal. |
| `sprites/recuerdos-aurora.png` | Mismo estilo de la imagen de referencia, pero muy desvaído, como un recuerdo: siluetas translúcidas de una mujer de unos 35 años con chaqueta de campo verde y libreta, separadas sobre fondo transparente en 4 posturas: midiendo un frailejón con una cinta; arrodillada junto a la laguna llenando un frasco; caminando de espaldas en la niebla con un perro joven al lado; sentada escribiendo junto a una carpa. Casi sin color, tonos grises azulados. |
| `sprites/osa-cria.png` | Mismo estilo de la imagen de referencia. Una cría de oso andino sola en 3 posturas separadas sobre fondo transparente: sentada llamando; trepando una roca; y la misma osa, ya adulta joven, caminando de perfil. |

### H. Materiales para fabricar (ver `docs/MINIJUEGOS.md`, «Fabricar y explorar»)

| Archivo | Prompt |
| --- | --- |
| `sprites/materiales.png` | Mismo estilo de la imagen de referencia y misma perspectiva que el fondo de la fogata (vistos desde arriba en ángulo de unos 45 grados), con la misma luz difusa de día nublado, sin brillos ni sombra propia (regla 10). Hoja de sprites sobre fondo transparente limpio, sin resplandor, con los elementos separados sin tocarse: un palo recto y seco de arbusto de páramo; una tira de tela gris oscura arrancada de una camiseta; un puñado de carbón de fogata; un montoncito de arena gris de laguna; una botella plástica transparente vacía y aplastada, sin etiqueta ni letras; un rollo de alambre oxidado; un rollo de cuerda de fibra. Misma escala relativa entre todos. Sin rojo, sin texto. |
| `sprites/fabricados.png` | Mismo estilo, misma perspectiva y misma luz. Hoja de sprites sobre fondo transparente limpio: una cama de pajonal seco en capas gruesas sobre el suelo; un muro bajo y curvo de piedras apiladas; una botella plástica cortada, boca abajo, con capas de tela, carbón y arena adentro; un lazo de alambre con nudo corredizo atado a una estaca clavada; dos palos atados con tiras de tela gris, como para entablillar. Sin texto. |

## Cuarta tanda: todo en detalle (4 de diciembre de 2026)

**Principio del dueño: no escatimar en arte, más es mejor, todo en detalle.** Cada persona tiene varias posturas, un retrato con expresiones y su forma de caminar; cada momento grande tiene su ilustración; cada zona tiene sus propios planos y objetos. Reglas para toda esta tanda: las 10 del bloque de reglas (sobre todo la 10, luz igual al fondo), fondo transparente limpio sin resplandor, y **todos los cuadros de una animación en una sola imagen, con los pies sobre la misma línea**.

Orden sugerido: I → J → K → L → M → N. Cada bloque se prueba en el juego antes de pedir el siguiente.

### I. El hilo de los mineros, completo

| Archivo | Prompt |
| --- | --- |
| `sprites/ruben.png` | Mismo estilo de la imagen de referencia. Hoja de personaje sobre fondo transparente: don Rubén, minero de unos 55 años, curtido, bigote canoso, chaqueta café gastada, botas de caucho embarradas, sin rojo en la ropa. 6 posturas separadas, misma escala: de pie apoyado en una pala; agachado lavando tierra en una batea de madera; de pie apagando una motobomba con un golpe de la mano; sentado junto al fuego con una botella de aguardiente; sentado con la cabeza entre las manos; arrodillado en el barro con los brazos vacíos. Rostro simple, humano, digno, sin caricatura. |
| `sprites/wilson.png` | Mismo estilo. Hoja de personaje: Wilson, muchacho de 19 años, flaco, buzo azul desteñido, botas de caucho, sin rojo. 6 posturas separadas, misma escala: cargando un costal al hombro; intentando encender un cigarrillo con las manos temblorosas; mirándose las manos abiertas; caminando; tendido cubierto de lodo, tosiendo; de pie con un morral, listo para irse. |
| `sprites/yesenia.png` | Mismo estilo. Hoja de personaje: Yesenia, mujer de unos 40 años, delantal sobre saco de lana gris, pañoleta azul en el pelo, botas, sin rojo. 6 posturas separadas, misma escala: revolviendo una olla grande; sirviendo un plato hondo; guardando un paquete envuelto en plástico bajo el delantal; rezando un rosario sentada; gritando con las manos alrededor de la boca; de pie en la entrada de una carpa, mirando a lo lejos. |
| `sprites/mineros-caminan.png` | Mismo estilo. Tres filas de animación de caminata de perfil hacia la derecha, 6 cuadros cada una, misma escala y pies sobre la misma línea: Rubén, Wilson y Yesenia, con la misma ropa de sus hojas. |
| `sprites/hombres-patron.png` | Mismo estilo. Dos hombres de unos 30 años, chaquetas oscuras, gorras, botas, sin armas visibles, sin insignias ni letras, en 4 posturas separadas: de pie vigilando con los brazos cruzados; caminando de perfil; uno agachado revisando una batea; uno señalando con la barbilla. Que inquieten por la postura, no por exageración. |
| `sprites/motos-patron.png` | Mismo estilo y misma luz. Dos motos de trabajo embarradas, de perfil, sin placas ni letras, separadas sobre fondo transparente. |
| `sprites/campamento-objetos.png` | Mismo estilo, perspectiva frontal ligeramente desde arriba, misma luz. Hoja de sprites separados: una motobomba con su manguera; un tramo de canaleta de madera; una batea de madera con lodo; una carpa de plástico azul abierta; una olla grande humeando sobre tres piedras; una radio vieja; una botella de aguardiente; una cuchara con una bola gris de amalgama; tres bolsitas pequeñas de tela; costales apilados; una pala clavada en el barro. Sin texto ni marcas. |
| `capas/campamento-noche.png` | Mismo estilo. El campamento minero de noche, visto en plano medio: carpas azules iluminadas desde adentro, una fogata encendida en el centro, la laguna negra detrás, sin personas. Excepción a la regla 4: noche y luz de fuego permitidas. Formato vertical 4:5. |

### J. Retratos para las cartas

Cuando una persona habla, la carta muestra su retrato. Cada hoja: busto de frente o de tres cuartos, **tres expresiones** de la misma persona (neutral, dolor o miedo, ternura o alivio), fondo transparente, misma escala.

| Archivo | Persona |
| --- | --- |
| `sprites/retrato-ruben.png` | Don Rubén |
| `sprites/retrato-wilson.png` | Wilson |
| `sprites/retrato-yesenia.png` | Yesenia |
| `sprites/retrato-abelardo.png` | Don Abelardo, con sombrero y ruana |
| `sprites/retrato-matilde.png` | Matilde, la hermana de Aurora |
| `sprites/retrato-hernan.png` | Hernán, el guardaparques |
| `sprites/retrato-leonel.png` | Leonel, el cazador |
| `sprites/retrato-lucia.png` | Lucía, la otra viajera |
| `sprites/retrato-daniela.png` | Daniela Guzmán |
| `sprites/retrato-guzman.png` | Efraín y Rosalba Guzmán (dos personas, tres expresiones cada una) |

Prompt base (cambiar la persona): `Mismo estilo de la imagen de referencia. Hoja de retratos sobre fondo transparente limpio: el busto de [PERSONA, con su ropa de su hoja de personaje], visto de tres cuartos, en tres expresiones separadas y a la misma escala: tranquila, con dolor o miedo, con ternura o alivio. Rostro simple, humano y digno, sin caricatura, sin rojo en la ropa. Sin texto.`

### K. Los momentos grandes, ilustrados

Una ilustración completa, en formato vertical 4:5, que llena la escena cuando ocurre el momento. ChatGPT la entrega en PNG; en el repositorio va convertida a `capas/momento-*.webp` (calidad 90). Pueden incluir personas, con la ropa de sus hojas. Excepción a la regla 4 cuando el momento es de noche o con fuego.

| Archivo | Momento |
| --- | --- |
| `capas/momento-patron.png` | Dos motos llegan por la trocha embarrada al campamento; Rubén de pie, tieso; la motobomba apagada; niebla baja. |
| `capas/momento-sabado.png` | Noche de sábado en el campamento: fogata, radio, Rubén con la botella, Wilson callado, Yesenia de espaldas junto a la olla. |
| `capas/momento-canaleta.png` | La canaleta de madera derrumbada bajo un alud de lodo y lluvia; una bota asomando del barro; Rubén y Yesenia cavando con las manos. |
| `capas/momento-tormenta.png` | Tormenta eléctrica sobre el páramo abierto: un rayo sobre el risco, el pajonal aplastado por el viento, una figura pequeña agachada. |
| `capas/momento-helada.png` | La helada negra antes del alba: todo blanco de escarcha, una fogata casi apagada, una figura encogida. |
| `capas/momento-incendio.png` | El frailejonal ardiendo al borde de un cultivo de papa, humo negro, frailejones como antorchas. |
| `capas/momento-rescate.png` | Un helicóptero de rescate entre la niebla sobre el risco, sin letras ni insignias; una columna de humo blanco abajo. |
| `capas/momento-cruz.png` | La cruz de palo de Aurora en un pliegue entre rocas; Matilde arrodillada, don Abelardo de pie con el sombrero en la mano, el perro echado. |
| `capas/momento-descenso.png` | Bajando por el lomo del risco entre piedras paradas; muy abajo, la carretera y el valle. |
| `capas/momento-ceniza.png` | Lluvia de ceniza gris sobre el páramo; el volcán humeando al fondo, lejos; el agua de la laguna gris. |
| `capas/momento-osa.png` | Medianoche con luna: el viajero sentado de espaldas sujeta del collar al perro, que ladra; al fondo, al borde del pajonal, la osa andina de pie, en silueta, con la máscara crema tocada por la luna. Sin fogata. |
| `capas/momento-osa-cria.png` | Día nublado en el frailejonal: la osa entre puyas, de frente, protegiendo al osezno pegado a su costado; el viajero de espaldas en primer plano, retrocediendo. |
| `capas/momento-jauria.png` | Atardecer gris: tres perros asilvestrados flacos rodean al viajero en abanico, con la cabeza baja; él, de espaldas, con una piedra en la mano. |
| `capas/momento-mordida.png` | Primer plano: la pantorrilla del viajero dentro de una quebrada helada, cuatro marcas de colmillo, sus manos lavándola; la bufanda roja en la piedra. |
| `capas/momento-venado.png` | Madrugada: un venado muerto en el pajonal, abierto, rodeado de huellas de perro en el barro; el viajero agachado a un lado con la navaja. |

**Quinta tanda (8 de diciembre de 2026):** 33 momentos más, con prompts completos en `docs/PROMPTS-TANDA-5.md`, ya conectados a sus cartas, a los finales (`momento-fin-*`) y al epílogo del valle (`momento-valle-limpio`, `-delgado`, `-turbio`).

**Sexta tanda (8 de diciembre de 2026):** portada del menú (`momento-portada`), los cuatro cuadros de la presentación (`momento-intro-trocha`, `-apagon`, `-senal`, `-noche`) y `momento-moto` rehecha, en `docs/PROMPTS-TANDA-6.md`. Los cuadros de la presentación se mueven con cámara lenta y llevan el texto abajo: lo importante va arriba y al centro.

### L. Animaciones por cuadros

Cada hoja: 6 cuadros en una fila, mismo tamaño, pies sobre la misma línea, misma ropa que la hoja base.

| Archivo | Animación |
| --- | --- |
| `sprites/personaje-cojea.png` | El viajero caminando de perfil cojeando de una pierna |
| `sprites/personaje-tirita-camina.png` | El viajero caminando de perfil encorvado, abrazándose, tiritando |
| `sprites/personaje-corre.png` | El viajero corriendo de perfil |
| `sprites/perro-camina.png` | El perro criollo caminando de perfil (y una segunda fila trotando) |
| `sprites/mula-camina.png` | Una mula de carga caminando de perfil con su enjalma |
| `sprites/abelardo-camina.png` | Don Abelardo caminando de perfil llevando una mula del cabestro |
| `sprites/oso-camina.png` | El oso andino caminando de perfil |
| `sprites/condor-vuela.png` | El cóndor planeando y aleteando, 6 cuadros |

### M. Las zonas, en detalle

Además del suelo de cada zona (segunda tanda), cada zona lleva un **primer plano** (marco de pajonal, rocas o agua que tapa los bordes de abajo y da profundidad) y una **variante de escarcha** para las madrugadas heladas.

| Archivo | Prompt |
| --- | --- |
| `capas/primer-plano-turbera.png` | Mismo estilo. Solo el primer plano de una turbera: musgo, charcos y macollas de pajonal en los bordes de abajo y los lados, el centro y todo lo de arriba transparente. Formato vertical 4:5. |
| `capas/primer-plano-laguna.png` | Igual, con juncos, piedras mojadas y el borde del agua. |
| `capas/primer-plano-frailejonal.png` | Igual, con hojas de frailejón cercanas y hojarasca. |
| `capas/primer-plano-risco.png` | Igual, con bordes de roca gris carbón y líquenes. |
| `capas/suelo-turbera-escarcha.png` | El mismo suelo de `capas/suelo.png`, pero cubierto de escarcha blanca al amanecer. Mismo encuadre exacto. |

### N. Interfaz pintada

| Archivo | Prompt |
| --- | --- |
| `capas/carta-papel.png` | Una hoja de papel de cuaderno de campo, gruesa, con bordes gastados y manchas leves de agua y barro, vista de frente, sin texto, formato horizontal 3:2. Para el fondo de las cartas. |
| `sprites/iconos-barras.png` | Cuatro íconos pintados, mismo estilo, separados sobre fondo transparente: un cuerpo humano sencillo; una gota de agua con una papa al lado; una llama; un ojo abierto. Planos, legibles a tamaño pequeño, sin texto. |
| `capas/titulo.png` | Pantalla de título: el páramo al amanecer en plano general, enorme, con una figura pequeña y una moto varada; espacio libre arriba para el título. Formato vertical 4:5, sin texto. |
| `capas/cuaderno-mapa.png` | Una doble página del cuaderno de Aurora con un mapa dibujado a lápiz del páramo: la laguna, el risco, la turbera, el frailejonal y el alero; anotaciones ilegibles como garabatos, sin letras legibles. |

## Personas que caminan y objetos a tamaño real (motor)

- Una persona de una carta puede entrar caminando: `personas:[{ n:'abelardo-ruana', x, y, anda:{ desde:440, cuadros:'abelardo-camina', avance:.9, fps:6, espera:0 } }]`. Usa los cuadros `cuadros1…6` de su hoja de caminata, avanza al ritmo de sus pasos y al llegar queda en su postura `n`. `avance` es lo que se desplaza por ciclo en alturas de la figura (gente ~.9; mula ~1.1; perro ~1.5).
- Un objeto (`cosas`) se mide con `alto`: su altura real en estaturas de persona (1 = 1,70 m). Ej.: carpa .65, cruz .45, mochila .3, lata .08. `upx` queda solo para los objetos antiguos.
- Las estaturas de cada hoja de personas, mulas, perros y la osa viven en `ALTO_DE_PIE` (js/motor.js).
- Lo que está tendido en el suelo y se dibujó visto desde arriba (huellas) se aplasta con `aplasta` (.55 ≈ visto en perspectiva): `cosas:[{ n:'huella-oso', x, y, alto:.28, aplasta:.55 }]`.
- `foco:[x, y, zoom]` en la escena de una carta acerca la cámara a un detalle (huellas ×3,2; animales ×1,7). La carta siguiente sin `foco` la suelta.
- Por profundidad: a y < 360 las figuras quedan detrás de los frailejones del fondo; los animales van entre y 370 y 410.

## Interfaz: «niebla» (8 de diciembre de 2026)

Elegida por el dueño entre tres maquetas (`maqueta/`). Reglas:

- La escena ocupa toda la pantalla; la cabecera y las barras flotan encima con sombra.
- La carta es vidrio oscuro esmerilado con filo dorado, curvas de nivel grabadas y escarcha en las esquinas que crece cuando baja el calor.
- Solo se decide deslizando (sin botones). Las dos salidas se escriben tenues bajo el mazo; al arrastrar, la opción aparece grande en la carta y un punto marca qué barra toca.
- El sello dorado sobre la carta muestra el tema (agua, fuego, frío, animal, persona…) y es un botón: esconde la carta para mirar la escena.
- Las consecuencias también son cartas: se deslizan para seguir.
- Indicadores: cada icono se llena o se vacía; bajo 25 se pinta anaranjado y late.
- Letras libres (OFL), en `fuentes/`: Alegreya (texto), Alegreya Sans (rótulos), Cormorant Garamond (títulos).
- Colores: niebla `#eef1ee`, oro `#e8c27a`, vidrio `rgba(16,23,28,.66)`, alerta `#f2a27c`.
