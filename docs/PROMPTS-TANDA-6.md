# Sexta tanda: portada, presentación y la primera mañana (8 de diciembre de 2026)

El juego ya tiene menú de inicio y una presentación animada de cuatro cuadros. El motor mueve cada pintura con una cámara lenta (acercamiento y desplazamiento) y le pone niebla encima. Mientras llegan estas pinturas, cada cuadro usa una ilustración vieja de reemplazo.

Todas ya están conectadas: basta con convertirlas y subirlas.

| # | Archivo | Dónde se ve |
|---|---|---|
| 1 | `momento-portada` | Fondo del menú de inicio |
| 2 | `momento-intro-trocha` | Presentación, cuadro 1 |
| 3 | `momento-intro-apagon` | Presentación, cuadro 2 |
| 4 | `momento-intro-senal` | Presentación, cuadro 3 |
| 5 | `momento-intro-noche` | Presentación, cuadro 4, y la transición de cada viajero nuevo |
| 6 | `momento-moto` | Carta de la primera mañana (rehacer: tiene el arte viejo con chaqueta café y colchoneta) |

**Cómo pedirlas:** conversación nueva en ChatGPT, el **Paso 0** de `docs/PROMPTS-TANDA-5.md` con sus dos referencias adjuntas, y luego estos prompts uno por mensaje.

**Importante para la presentación:** el motor recorta y se mueve sobre la imagen, y el texto va en el tercio de abajo. Por eso cada prompt pide lo importante arriba y al centro, y el tercio inferior tranquilo.

---

### 1. `momento-portada` (menú de inicio)
```
ILUSTRACIÓN «momento-portada»: la portada del juego.
ESCENA: final de la tarde, la hora azul, en lo alto de un páramo andino. El viajero, pequeño, de pie y de espaldas sobre una loma de pajonal entre frailejones con espigas amarillas, mira una cordillera inmensa que se pierde en capas azules hacia el horizonte. Ríos de niebla bajan entre las lomas. Unos pasos detrás de él, su moto de trabajo apagada, inclinada sobre el pie de apoyo. En el cielo todavía claro, una sola estrella y una luna delgada.
COMPOSICIÓN: plano general muy abierto. El cielo y la cordillera ocupan la mitad superior. El viajero y la moto en el centro de la imagen, pequeños (un octavo de la altura). El tercio inferior es pajonal oscuro y tranquilo, casi sin detalle, porque encima irá el título del juego.
PERSONAJES: El viajero (adulto de complexión media, gorro de lana negro, bufanda larga rojo ladrillo con flecos que el viento levanta un poco, chaqueta gruesa gris carbón, pantalón gris oscuro, botas de cuero marrón oscuro, mochila pequeña de cuero marrón con solapa y SIN colchoneta). La moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya). Frailejones (roseta plateada de hojas enteras, alargadas, gruesas y afelpadas como lenguas, con el BORDE COMPLETAMENTE LISO, sin un solo diente).
LUZ Y COLOR: azules profundos arriba que bajan a un gris azulado claro en el horizonte; una franja muy suave de luz pálida detrás de la cordillera, sin naranjas intensos; la bufanda es el único rojo.
LO QUE CARGA LA EMOCIÓN: lo pequeño que es uno frente a la cordillera. Belleza y amenaza a la vez: va a llegar la noche.
NO INCLUIR: texto, título, letras, colchoneta, chaqueta marrón, rostro visible, cielo violeta o naranja.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros) y personajes idénticos a la hoja de personajes adjunta: rostros sin rasgos dibujados, solo el tono de la piel con una sombra suave. Nada de realismo ni 3D. Sin texto ni letras. Formato vertical 4:5, lo importante en la mitad superior.
```

### 2. `momento-intro-trocha` (presentación: «Iban a cerrar la vía a las seis…»)
```
ILUSTRACIÓN «momento-intro-trocha»: la decisión de subir.
ESCENA: atardecer nublado en la cordillera. Una trocha de barro sube en curvas desde un valle verde de potreros y cercas hacia el páramo, que arriba se vuelve ocre y se pierde en la niebla. Por la trocha sube el viajero en su moto, pequeño, con la bufanda roja al viento. Muy abajo, en el valle, la carretera principal con una fila de carros detenidos con las luces encendidas y una barrera de tránsito atravesada en la vía.
COMPOSICIÓN: plano general muy abierto, visto desde arriba en diagonal. La trocha cruza la imagen como una S. El viajero en el centro de la imagen, de espaldas, subiendo. El valle y la carretera abajo a la izquierda, pequeños. Arriba, el páramo y la niebla esperando.
PERSONAJES: El viajero (adulto de complexión media, gorro de lana negro, bufanda larga rojo ladrillo con flecos, chaqueta gruesa gris carbón, pantalón gris oscuro, botas de cuero marrón oscuro, mochila pequeña de cuero marrón con solapa y SIN colchoneta) sobre la moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya).
LUZ Y COLOR: gris de tarde con una luz pálida entre las nubes; el verde del valle abajo contra el ocre del páramo arriba; los faros de los carros son puntitos cálidos.
LO QUE CARGA LA EMOCIÓN: el atajo que parece buena idea. El que sube solo hacia la niebla.
NO INCLUIR: letras ni señales con texto, colchoneta, chaqueta marrón, rostro visible.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros) y personajes idénticos a la hoja de personajes adjunta: rostros sin rasgos dibujados, solo el tono de la piel con una sombra suave. Nada de realismo ni 3D. Personas a no más de la mitad de la altura de la imagen. Sin texto ni letras. Formato vertical 4:5, lo importante en los dos tercios superiores.
```

### 3. `momento-intro-apagon` (presentación: «…el motor tosió dos veces y se quedó callado»)
```
ILUSTRACIÓN «momento-intro-apagon»: el silencio del motor.
ESCENA: la turbera al caer la tarde, plana y brillante de charcos entre cojines de musgo rojizo y verde. La moto detenida con la rueda delantera hundida en el barro. El viajero de pie junto a ella, con una mano todavía en el manubrio y la cabeza baja hacia el motor. Del escape sale el último hilo de humo gris. Alrededor, frailejones inmóviles y la niebla que empieza a cerrarse desde el fondo.
COMPOSICIÓN: plano medio general, de lado. El viajero y la moto de cuerpo entero, en el centro y un poco a la derecha. A la izquierda, la turbera vacía que se pierde en la niebla.
PERSONAJES: El viajero (adulto de complexión media, gorro de lana negro, bufanda larga rojo ladrillo con flecos, chaqueta gruesa gris carbón, pantalón gris oscuro, botas de cuero marrón oscuro, mochila pequeña de cuero marrón con solapa y SIN colchoneta). La moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya). Frailejones (roseta plateada de hojas enteras, alargadas, gruesas y afelpadas como lenguas, con el BORDE COMPLETAMENTE LISO, sin un solo diente).
LUZ Y COLOR: gris azulado de última luz; los charcos reflejan el cielo pálido; el humo del escape apenas se distingue.
LO QUE CARGA LA EMOCIÓN: la mano que no suelta el manubrio. El momento exacto en que uno entiende que está solo.
NO INCLUIR: colchoneta, chaqueta marrón, rostro visible, herramientas desparramadas.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros) y personajes idénticos a la hoja de personajes adjunta: rostros sin rasgos dibujados, solo el tono de la piel con una sombra suave. Nada de realismo ni 3D. Personas a no más de la mitad de la altura de la imagen. Sin texto ni letras. Formato vertical 4:5, lo importante en los dos tercios superiores.
```

### 4. `momento-intro-senal` (presentación: «Sin señal. Nadie sabe que viniste por aquí.»)
```
ILUSTRACIÓN «momento-intro-senal»: sin señal.
ESCENA: primer plano de las manos del viajero (excepción permitida) sosteniendo un celular levantado hacia el cielo, buscando señal. La pantalla brilla con una luz blanca fría y vacía, sin letras ni íconos. Las mangas son de la chaqueta gris carbón y la punta de la bufanda roja cuelga cerca. Detrás, fuera de foco y en formas simples, la turbera con niebla y la silueta de la moto.
COMPOSICIÓN: las manos y el celular en el centro de la mitad superior, levantados contra un cielo gris que oscurece. El tercio inferior es niebla y turbera borrosas, tranquilas.
PERSONAJES: El viajero (solo manos, mangas gris carbón y la punta de la bufanda rojo ladrillo con flecos).
LUZ Y COLOR: azul grisáceo de anochecer; la única luz fuerte es la pantalla, fría y blanca, que ilumina un poco los dedos.
LO QUE CARGA LA EMOCIÓN: el brazo estirado hacia arriba, inútil. Nadie sabe dónde estás.
NO INCLUIR: texto, números, íconos ni letras en la pantalla; manga marrón; marcas de celular.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros). Nada de realismo ni 3D. Sin texto ni letras. Formato vertical 4:5, lo importante en los dos tercios superiores.
```

### 5. `momento-intro-noche` (presentación: «La noche bajó de golpe, y el frío con ella.»)
```
ILUSTRACIÓN «momento-intro-noche»: la primera noche.
ESCENA: noche azul oscura en la turbera. El viajero sentado en el suelo con la espalda contra la moto, las rodillas abrazadas contra el pecho y la bufanda subida hasta la nariz. Su vaho sube en una nubecita blanca. La niebla baja sobre los frailejones alrededor, que se ven como siluetas. Las primeras puntas de escarcha brillan en el pajonal. Arriba, entre jirones de nube, unas pocas estrellas. Sin fogata: todavía no ha encendido nada.
COMPOSICIÓN: plano general medio. El viajero y la moto en el centro de la imagen, de cuerpo entero, de lado. Arriba, cielo y niebla. El tercio inferior, pajonal oscuro con escarcha, tranquilo.
PERSONAJES: El viajero (adulto de complexión media, gorro de lana negro, bufanda larga rojo ladrillo con flecos, chaqueta gruesa gris carbón, pantalón gris oscuro, botas de cuero marrón oscuro, mochila pequeña de cuero marrón con solapa y SIN colchoneta, que tiene a su lado). La moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya). Frailejones (roseta plateada de hojas enteras, alargadas, gruesas y afelpadas como lenguas, con el BORDE COMPLETAMENTE LISO, sin un solo diente).
LUZ Y COLOR: azul de noche y luz de luna difusa; la escarcha como puntos plateados; la bufanda es el único color cálido.
LO QUE CARGA LA EMOCIÓN: un cuerpo encogido para no perder calor. La noche es larga y apenas empieza.
NO INCLUIR: fogata, colchoneta, chaqueta marrón, rostro visible, luna llena grande.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros) y personajes idénticos a la hoja de personajes adjunta: rostros sin rasgos dibujados, solo el tono de la piel con una sombra suave. Nada de realismo ni 3D. Personas a no más de la mitad de la altura de la imagen. Sin texto ni letras. Formato vertical 4:5, lo importante en los dos tercios superiores.
```

### 6. `momento-moto` (carta: la primera mañana, el charco color café) — rehacer
```
ILUSTRACIÓN «momento-moto»: la primera sed.
ESCENA: amanecer gris y helado en la turbera, después de la primera noche. Escarcha blanca sobre el pajonal y sobre el asiento de la moto varada. El viajero agachado junto a un charco de la turbera, con un jarro de lata en la mano, mirando el agua: es marrón oscuro, como café cargado. Detrás, la moto con la rueda en el barro. La niebla se levanta despacio entre los frailejones.
COMPOSICIÓN: plano medio general. El viajero agachado de cuerpo entero, de perfil, en el centro y a la izquierda; el charco a sus pies; la moto detrás a la derecha.
PERSONAJES: El viajero (adulto de complexión media, gorro de lana negro, bufanda larga rojo ladrillo con flecos, chaqueta gruesa gris carbón, pantalón gris oscuro, botas de cuero marrón oscuro, mochila pequeña de cuero marrón con solapa y SIN colchoneta). La moto (moto de trabajo vieja, tanque rojo desteñido, guardabarros embarrados, una carga pequeña amarrada atrás con cabuya). Frailejones (roseta plateada de hojas enteras, alargadas, gruesas y afelpadas como lenguas, con el BORDE COMPLETAMENTE LISO, sin un solo diente).
LUZ Y COLOR: gris azulado frío de antes del sol; el agua del charco café oscuro contra la escarcha blanca.
LO QUE CARGA LA EMOCIÓN: la duda: el jarro a medio camino entre el charco y la boca.
NO INCLUIR: colchoneta, chaqueta marrón, rostro visible, fogata.
Estilo idéntico a la referencia adjunta (gouache plano por capas, pocas formas grandes, textura de papel, sin contornos negros) y personajes idénticos a la hoja de personajes adjunta: rostros sin rasgos dibujados, solo el tono de la piel con una sombra suave. Nada de realismo ni 3D. Personas a no más de la mitad de la altura de la imagen. Sin texto ni letras. Formato vertical 4:5, lo importante en los dos tercios superiores.
```
