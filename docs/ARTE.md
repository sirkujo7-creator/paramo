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
