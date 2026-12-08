# Séptima tanda: lo que pasa en cada carta (8 de diciembre de 2026)

Con la interfaz nueva la carta llega **guardada**: lo primero que se ve de cada situación es la pintura, a pantalla completa. Por eso cada carta frecuente necesita su imagen. De las 139 cartas, 72 ya tienen pintura (propia o prestada de otra carta de la misma persona o lugar, ver `PINTURA_PRESTADA` al final de `js/datos/cartas.js`). Estas 24 cubren otras 55 cartas, empezando por las que más salen.

**Cómo pedirlas:** conversación nueva en ChatGPT, el **Paso 0** de `docs/PROMPTS-TANDA-5.md` con sus dos referencias adjuntas, y luego un prompt por mensaje. Conversación nueva cada 12 a 15 imágenes.

**Encuadre nuevo (importante):** en el teléfono la pintura llena la pantalla vertical, así que **se recortan los costados** (se ve el 55 % central del ancho) y la carta, al abrirse, tapa el **40 % de abajo**. Por eso cada prompt pide todo lo importante **al centro y en la mitad superior**. Ya va escrito en cada uno.

**Cuando lleguen:** conviértelas a `arte/capas/<nombre>.webp` (calidad 90) y súbelas; yo las conecto a sus cartas.

| # | Archivo | Cartas |
|---|---|---|
| 1 | `momento-tarde-fuego` | tarde-fuego-o-caminar |
| 2 | `momento-encrucijada` | las 6 encrucijadas de zona, refugio-subir |
| 3 | `momento-moto-barro` | turbera-moto-muerta, moto-otra-vez |
| 4 | `momento-fogata-noche` | noche-fuego, noche-mantener-fuego |
| 5 | `momento-amanecer-escarcha` | mañana-fuego, noche-alba |
| 6 | `momento-hilo-agua` | buscar-agua, agua-filtrar |
| 7 | `momento-hervir` | agua-hervir-fuego |
| 8 | `momento-lena` | buscar-leña, frailejonal-leña, turbera-frailejon-hojas |
| 9 | `momento-niebla-perdido` | niebla-perdida, encrucijada-niebla |
| 10 | `momento-llovizna` | clima-llovizna |
| 11 | `momento-granizo` | clima-granizo |
| 12 | `momento-alero` | refugio-llegar, refugio-quedarse, noche-refugio |
| 13 | `momento-pozo` | turbera-pozo |
| 14 | `momento-laguna-clara` | laguna-agua-clara, laguna-aves |
| 15 | `momento-orilla` | laguna-orilla |
| 16 | `momento-perro-lejos` | perro-lejos, perro-acerca, perro-chocolate |
| 17 | `momento-perro-hambre` | perro-hambre, perro-caza |
| 18 | `momento-osa-huellas` | osa-huellas |
| 19 | `momento-ruben` | mineros-ruben, mineros-cobro, mineros-unirse |
| 20 | `momento-hipotermia` | estado-hipotermia, estado-hipotermia-grave, turbera-cama-pajonal |
| 21 | `momento-noche-ruidos` | noche-ruidos, noche-insomnio, noche-ordenar |
| 22 | `momento-lazo` | lazo-poner, lazo-revisar |
| 23 | `momento-risco-humo` | risco-humo, risco-señal, risco-sol |
| 24 | `momento-cansancio` | descanso, hambre, estado-altura, frailejonal-abrigo |

---

### 1. `momento-tarde-fuego`
```
ILUSTRACIÓN «momento-tarde-fuego»: la última luz.
ESCENA: el sol acaba de hundirse detrás de la cordillera; queda una franja de luz pálida sobre las montañas y el pajonal ya está en sombra azul. El viajero de pie en una loma, de tres cuartos de espaldas, mira la luz que se va. A sus pies, unas ramitas secas y dos piedras: un fuego que todavía no existe. Hacia el otro lado, un sendero que sigue y se pierde en la penumbra.
COMPOSICIÓN: plano general. El viajero en el centro exacto, a la altura de la mitad de la imagen, pequeño (un cuarto de la altura). La cordillera y la franja de luz arriba. El tercio inferior, pajonal oscuro y tranquilo.
PERSONAJES: El viajero, como en la hoja de personajes.
LUZ Y COLOR: azul que se enfría; la franja de luz es amarillo pálido, sin naranjas intensos.
LO QUE CARGA LA EMOCIÓN: la decisión de quedarse o seguir. En una hora el frío será otro.
NO INCLUIR: fuego encendido, sol visible, cielo naranja o violeta, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 2. `momento-encrucijada`
```
ILUSTRACIÓN «momento-encrucijada»: dos caminos.
ESCENA: media mañana nublada. El viajero de espaldas sobre una pequeña loma de pajonal. Delante de él el terreno se abre en dos: hacia la izquierda, una franja de frailejones que sube a una pared de roca gris con un alero oscuro; hacia la derecha, el brillo gris de una laguna entre lomas, al fondo. Niebla baja entre los dos caminos.
COMPOSICIÓN: plano general. El viajero en el centro, de espaldas, pequeño (un quinto de la altura), en la mitad superior de la imagen. Los dos destinos a su izquierda y derecha, cerca del centro (no en los bordes).
PERSONAJES: El viajero, como en la hoja de personajes. Frailejones como en la hoja.
LUZ Y COLOR: gris azulado de día nublado; pajonal ocre; la laguna refleja el cielo.
LO QUE CARGA LA EMOCIÓN: elegir sin saber. Los dos caminos parecen iguales de buenos y de malos.
NO INCLUIR: senderos marcados ni señales, letreros, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 3. `momento-moto-barro`
```
ILUSTRACIÓN «momento-moto-barro»: la moto no arranca.
ESCENA: mañana gris en la turbera. La moto inclinada en el barro, con la rueda delantera medio hundida y escarcha en el asiento. El viajero de pie junto a ella, de perfil, con una pierna levantada pateando el pedal de arranque, las manos en el manubrio. Del escape no sale nada. Charcos alrededor y frailejones quietos al fondo.
COMPOSICIÓN: plano medio general, de lado. Viajero y moto juntos en el centro de la imagen, ocupando un tercio del ancho, en la mitad superior.
PERSONAJES: El viajero, como en la hoja. La moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya).
LUZ Y COLOR: gris frío de mañana, el barro café oscuro brilla, la escarcha blanca en el asiento.
LO QUE CARGA LA EMOCIÓN: el esfuerzo inútil. La pierna que patea por quinta vez.
NO INCLUIR: humo, herramientas desparramadas, rostro visible, colchoneta.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 4. `momento-fogata-noche`
```
ILUSTRACIÓN «momento-fogata-noche»: el círculo de luz.
ESCENA: noche cerrada en el páramo. Una fogata pequeña en un círculo de piedras, con ramitas y trozos cortos de tronco seco de frailejón. El viajero sentado frente a ella, encogido, con las manos abiertas hacia el fuego. La luz naranja alcanza apenas su cuerpo, unas matas de pajonal y la piedra donde se apoya. Más allá del círculo, oscuridad azul total, y en el cielo muchas estrellas.
COMPOSICIÓN: plano medio general. El fuego y el viajero en el centro, a la altura de la mitad de la imagen. El cielo estrellado arriba.
PERSONAJES: El viajero, como en la hoja. La fogata, como en la hoja.
LUZ Y COLOR: azul muy oscuro alrededor; el fuego es un punto naranja pequeño que ilumina poco.
LO QUE CARGA LA EMOCIÓN: lo poco que alumbra el fuego frente a toda esa noche.
NO INCLUIR: leños grandes ni cortados con hacha, llamas altas, rostro visible, luna llena.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 5. `momento-amanecer-escarcha`
```
ILUSTRACIÓN «momento-amanecer-escarcha»: despertar helado.
ESCENA: primera luz del amanecer. Todo el pajonal está blanco de escarcha. El viajero sentado en el suelo, recién despierto, encorvado, soplándose las manos juntas frente a la boca; de su boca sale vaho blanco. La bufanda tiene escarcha en los flecos. A su lado, las cenizas frías de un fuego apagado. Al fondo, la cordillera con una luz rosada muy pálida.
COMPOSICIÓN: plano medio general. El viajero en el centro de la imagen, a la altura de la mitad.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: blancos y azules helados; la luz del amanecer es rosa pálido, sin naranjas intensos.
LO QUE CARGA LA EMOCIÓN: los dedos que no cierran. Sobreviviste a la noche, apenas.
NO INCLUIR: fuego encendido, sol visible, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 6. `momento-hilo-agua`
```
ILUSTRACIÓN «momento-hilo-agua»: el agua que se esconde.
ESCENA: un pliegue del terreno entre cojines de musgo verde y rojizo. Un hilo de agua delgado y brillante baja entre el musgo hasta un pozo pequeño del tamaño de un plato. El viajero arrodillado junto al pozo, inclinado, con el jarro de lata en la mano.
COMPOSICIÓN: plano medio, visto un poco desde arriba. El hilo de agua baja por el centro de la imagen hasta el pozo; el viajero a un lado, cerca del centro.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: día nublado; el agua es lo más claro de la imagen; musgo verde y rojo oscuro.
LO QUE CARGA LA EMOCIÓN: encontrar agua cuando la lengua se pega al paladar.
NO INCLUIR: arroyo grande, cascada, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 7. `momento-hervir`
```
ILUSTRACIÓN «momento-hervir»: el agua que se vuelve segura.
ESCENA: una fogata pequeña en un círculo de piedras. Sobre dos piedras, el jarro de lata abollado con agua que empieza a soltar vapor. El viajero agachado al lado, alimentando el fuego con una ramita. Atrás, el pajonal y la niebla.
COMPOSICIÓN: plano medio. El jarro y el fuego en el centro de la imagen; el viajero a la izquierda del centro, de perfil.
PERSONAJES: El viajero, como en la hoja. La fogata, como en la hoja.
LUZ Y COLOR: tarde gris; el fuego es un punto naranja pequeño; el vapor blanco sube.
LO QUE CARGA LA EMOCIÓN: paciencia. Tres minutos a esta altura.
NO INCLUIR: olla grande, leños, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 8. `momento-lena`
```
ILUSTRACIÓN «momento-lena»: lo que arde está escondido.
ESCENA: frailejonal de día. Un frailejón seco y caído en el suelo, con su tronco gris expuesto. El viajero agachado junto a él, recogiendo en el brazo trozos cortos de tronco seco y raíces. Detrás, frailejones vivos y altos con su falda de hojas secas pegada al tronco, intactos.
COMPOSICIÓN: plano medio general. El viajero y el frailejón caído en el centro, en la mitad superior.
PERSONAJES: El viajero, como en la hoja. Frailejones como en la hoja.
LUZ Y COLOR: gris nublado; los troncos secos son gris plata; pajonal ocre.
LO QUE CARGA LA EMOCIÓN: en el páramo no hay árboles. Cada pedazo de leña cuesta.
NO INCLUIR: hacha, leña cortada, árboles, frailejones vivos cortados, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 9. `momento-niebla-perdido`
```
ILUSTRACIÓN «momento-niebla-perdido»: diez pasos de mundo.
ESCENA: niebla espesa y blanca que se traga todo. Solo se ve el pajonal más cercano y, a pocos pasos, la silueta gris de un frailejón que se pierde. El viajero de pie en el centro, girado a medias, buscando hacia dónde ir. No hay cielo, ni cordillera, ni horizonte.
COMPOSICIÓN: plano medio general. El viajero en el centro, a la mitad de la altura, ya un poco borroso por la niebla. Mucho espacio blanco alrededor.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: casi todo gris blanco; el rojo de la bufanda es lo único con color.
LO QUE CARGA LA EMOCIÓN: perder el norte. El mundo reducido a diez pasos.
NO INCLUIR: sol, siluetas amenazantes, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 10. `momento-llovizna`
```
ILUSTRACIÓN «momento-llovizna»: la lluvia que no se oye.
ESCENA: llovizna fina y oblicua, casi niebla, sobre el pajonal. El viajero camina encorvado con los hombros hacia arriba, la chaqueta oscurecida por el agua y la bufanda pegada al cuerpo. Gotas pequeñas brillan en las puntas del pajonal.
COMPOSICIÓN: plano medio general. El viajero en el centro, caminando hacia la derecha, en la mitad superior.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: gris plomo y azul; la chaqueta mojada más oscura que de costumbre.
LO QUE CARGA LA EMOCIÓN: el frío que entra por la ropa mojada sin hacer ruido.
NO INCLUIR: tormenta, rayos, paraguas, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 11. `momento-granizo`
```
ILUSTRACIÓN «momento-granizo»: el suelo blanco en un minuto.
ESCENA: el cielo blanco descarga granizo: bolitas que rebotan en el pajonal. El suelo ya está cubierto de blanco. El viajero agachado, encogido, con los brazos sobre la cabeza para protegerse, junto a una roca.
COMPOSICIÓN: plano medio general. El viajero y la roca en el centro, en la mitad superior.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: blanco y gris; el pajonal ocre asoma entre el granizo.
LO QUE CARGA LA EMOCIÓN: la violencia repentina del clima de alta montaña.
NO INCLUIR: nieve de postal, rayos, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 12. `momento-alero`
```
ILUSTRACIÓN «momento-alero»: los que pasaron antes.
ESCENA: bajo un alero de roca gris, un refugio natural seco. En el suelo, un círculo de piedras ennegrecidas por fuegos viejos. En la pared de roca, muchas rayas verticales talladas en grupos, como una cuenta. El viajero de pie bajo el alero, con una mano tocando las rayas. Afuera, el páramo gris y la niebla.
COMPOSICIÓN: plano medio. El viajero y la pared con las rayas en el centro de la imagen, en la mitad superior; el círculo de piedras abajo, cerca del centro.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: penumbra cálida bajo la roca, gris afuera.
LO QUE CARGA LA EMOCIÓN: tantas rayas como viajeros antes que tú.
NO INCLUIR: números, letras, pinturas rupestres, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 13. `momento-pozo`
```
ILUSTRACIÓN «momento-pozo»: cavar para beber.
ESCENA: la turbera. El viajero arrodillado cava con las manos un hueco en la tierra negra y esponjosa, junto a un charco turbio. En el fondo del hueco empieza a brotar agua más clara.
COMPOSICIÓN: plano medio, un poco desde arriba. El hueco y las manos del viajero en el centro de la imagen.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: tierra negra y musgo rojizo; el agua nueva, más clara que la del charco.
LO QUE CARGA LA EMOCIÓN: el ingenio de quien tiene sed.
NO INCLUIR: pala, herramientas, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 14. `momento-laguna-clara`
```
ILUSTRACIÓN «momento-laguna-clara»: el agua que parece limpia.
ESCENA: una laguna de páramo de agua oscura pero transparente: se ven las piedras del fondo cerca de la orilla. Una pareja de patos andinos flota tranquila a unos metros. El viajero agachado en la orilla, mirando el agua. Frailejones en la ladera del otro lado.
COMPOSICIÓN: plano general medio. El viajero en la orilla y los patos cerca del centro, en la mitad superior.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: agua gris azulada y transparente; mañana nublada.
LO QUE CARGA LA EMOCIÓN: la tentación de lo que se ve limpio.
NO INCLUIR: manchas cafés en el agua, motobombas, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 15. `momento-orilla`
```
ILUSTRACIÓN «momento-orilla»: el borde que flota.
ESCENA: la orilla de una laguna donde el musgo forma una alfombra flotante sobre agua negra. El viajero da un paso con cuidado, los brazos abiertos para equilibrarse; bajo su bota el musgo se hunde y brilla el agua.
COMPOSICIÓN: plano medio. El viajero en el centro, en la mitad superior; la alfombra de musgo a su alrededor.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: musgo verde vivo sobre agua negra; cielo gris.
LO QUE CARGA LA EMOCIÓN: el suelo que no es suelo.
NO INCLUIR: caída al agua, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 16. `momento-perro-lejos`
```
ILUSTRACIÓN «momento-perro-lejos»: un perro en el páramo.
ESCENA: pajonal abierto en la mañana. A cierta distancia, el perro de pie, flaco, mirando al viajero con la cabeza baja y la cola entre las patas, listo para retroceder. El viajero agachado en primer plano a un lado, con una mano extendida hacia él.
COMPOSICIÓN: plano general medio. El perro en el centro de la imagen, en la mitad superior, pequeño pero claro; el viajero cerca del centro, más abajo.
PERSONAJES: El viajero y el perro (criollo flaco, pelo corto color canela con pecho, patas y hocico color crema, una oreja doblada, collar de cabuya), como en la hoja.
LUZ Y COLOR: mañana gris clara; pajonal ocre.
LO QUE CARGA LA EMOCIÓN: la desconfianza de dos que están solos.
NO INCLUIR: perro de raza, collar de cuero, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 17. `momento-perro-hambre`
```
ILUSTRACIÓN «momento-perro-hambre»: alcanza mal para uno.
ESCENA: el perro echado de lado en el pajonal, con los ojos entrecerrados y las costillas marcadas. El viajero sentado a su lado, con la mano sobre el lomo del perro y en la otra mano un pedazo pequeño de comida que mira.
COMPOSICIÓN: plano medio. Los dos juntos en el centro de la imagen, en la mitad superior.
PERSONAJES: El viajero y el perro, como en la hoja.
LUZ Y COLOR: tarde gris, luz baja y fría.
LO QUE CARGA LA EMOCIÓN: compartir lo que no alcanza.
NO INCLUIR: sangre, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 18. `momento-osa-huellas`
```
ILUSTRACIÓN «momento-osa-huellas»: huellas más anchas que tu mano.
ESCENA: barro de la turbera con la primera luz. Una fila de huellas grandes de oso andino: almohadilla ancha, cinco dedos en arco y marcas de uñas, que bajan hacia una quebrada entre el pajonal. La mano abierta del viajero, enguantada, junto a una huella para comparar el tamaño.
COMPOSICIÓN: primer plano de la huella y la mano en el centro de la imagen; la fila de huellas sube hacia la mitad superior y se pierde.
PERSONAJES: solo la mano del viajero (guante oscuro, puño de la chaqueta gris carbón).
LUZ Y COLOR: barro café oscuro con agua en las huellas que refleja el cielo pálido.
LO QUE CARGA LA EMOCIÓN: no estás solo aquí arriba.
NO INCLUIR: el oso, sangre, rostro.
Estilo idéntico a la referencia adjunta. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 19. `momento-ruben`
```
ILUSTRACIÓN «momento-ruben»: aquí no se recibe a nadie.
ESCENA: el campamento minero junto a la laguna, de día: carpas de plástico azul, una motobomba, costales. Rubén de pie frente al viajero, secándose las manos en el pantalón, serio. Detrás de él, al fuego, una olla humea.
COMPOSICIÓN: plano medio general. Rubén y el viajero frente a frente en el centro de la imagen, en la mitad superior; el campamento detrás.
PERSONAJES: El viajero, como en la hoja. Rubén (minero de unos cincuenta y cinco años, bigote canoso, sombrero de paja gastado, chaqueta café oliva gastada sobre camisa clara, pantalón gris embarrado, botas de caucho negras).
LUZ Y COLOR: gris de mediodía; el azul de las carpas apagado; la laguna con una mancha café al fondo.
LO QUE CARGA LA EMOCIÓN: la desconfianza y la olla de sancocho a la vez.
NO INCLUIR: armas, rojo en la ropa de Rubén, rostros con rasgos.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 20. `momento-hipotermia`
```
ILUSTRACIÓN «momento-hipotermia»: los dedos que no atinan.
ESCENA: el viajero sentado en el pajonal al atardecer, encorvado y temblando, intentando abrir la cremallera de la mochila con los dedos rígidos. La mochila abierta a medias sobre las rodillas. Escarcha empezando en el pajonal alrededor.
COMPOSICIÓN: plano medio. El viajero en el centro, en la mitad superior.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: azul frío; la piel de las manos un poco morada.
LO QUE CARGA LA EMOCIÓN: el cuerpo que deja de obedecer.
NO INCLUIR: rostro visible, nieve abundante.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 21. `momento-noche-ruidos`
```
ILUSTRACIÓN «momento-noche-ruidos»: algo se mueve en el pajonal.
ESCENA: noche azul oscura. El viajero acostado de lado, envuelto en el poncho de plástico, con la cabeza levantada y los ojos hacia el pajonal oscuro. Entre las matas, a unos metros, el pajonal se dobla como si algo pesado pasara; no se ve qué.
COMPOSICIÓN: plano medio general. El viajero abajo del centro; el pajonal que se mueve en el centro de la imagen, en la mitad superior.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: azul oscuro, algunas estrellas, sin fuego.
LO QUE CARGA LA EMOCIÓN: una respiración que no es la tuya.
NO INCLUIR: el animal, ojos brillando, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 22. `momento-lazo`
```
ILUSTRACIÓN «momento-lazo»: el caminito de los conejos.
ESCENA: entre el pajonal, un caminito de hierba aplastada del ancho de una mano. El viajero agachado amarra un lazo de cabuya entre dos matas, a la altura de una cabeza de conejo. Más allá, un conejo de páramo, pequeño y pardo, quieto entre la hierba.
COMPOSICIÓN: plano medio. El viajero y el lazo en el centro, en la mitad superior; el conejo cerca del centro.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: tarde gris, pajonal ocre.
LO QUE CARGA LA EMOCIÓN: el hambre vuelve cazador a cualquiera.
NO INCLUIR: trampas de metal, sangre, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 23. `momento-risco-humo`
```
ILUSTRACIÓN «momento-risco-humo»: que alguien lo vea.
ESCENA: en lo alto del risco, sobre roca clara, el viajero de pie sostiene el celular en alto buscando señal. A su lado, una fogata humea con una columna de humo gris que sube recta. Abajo, muy lejos, el valle verde entre la niebla.
COMPOSICIÓN: plano general. El viajero, el celular y el humo en el centro, en la mitad superior; el valle abajo a un lado.
PERSONAJES: El viajero, como en la hoja.
LUZ Y COLOR: mañana clara con nubes; la roca casi blanca; el humo gris.
LO QUE CARGA LA EMOCIÓN: la esperanza de una raya de señal.
NO INCLUIR: pantalla con texto, rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```

### 24. `momento-cansancio`
```
ILUSTRACIÓN «momento-cansancio»: cada paso cuesta el doble.
ESCENA: el viajero sentado sobre una piedra en medio del frailejonal, con los codos en las rodillas y la cabeza baja, agotado. La mochila en el suelo a su lado. Los frailejones alrededor, con sus rosetas plateadas, lo rodean como figuras quietas.
COMPOSICIÓN: plano medio general. El viajero en el centro, en la mitad superior.
PERSONAJES: El viajero, como en la hoja. Frailejones como en la hoja.
LUZ Y COLOR: gris nublado de mediodía; rosetas plata verdosa.
LO QUE CARGA LA EMOCIÓN: las piernas que tiemblan solas.
NO INCLUIR: rostro visible.
Estilo idéntico a la referencia adjunta y personajes idénticos a la hoja. Formato vertical 4:5. Todo lo importante en el centro (el 55 % central del ancho) y en la mitad superior: los costados y el 40 % de abajo quedan tapados en el teléfono.
```
