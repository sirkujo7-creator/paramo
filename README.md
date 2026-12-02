# Páramo

Juego de supervivencia y aprendizaje en un páramo andino colombiano. Decisiones con cartas al estilo *Reigns*, un mundo vivo que recuerda lo que haces y datos reales que salvan (o no) tu vida.

**Estado:** prototipo jugable. Motor gráfico propio en WebGL2 que anima el arte pintado (generado con ChatGPT) por capas, con una escena de muestra de cuatro cartas que recorre el día completo, de la madrugada a la noche.

## Jugar

Con GitHub Pages activado, se juega desde el enlace del repositorio. En local hace falta un servidor (`python3 -m http.server` y abrir `http://localhost:8000`), porque el navegador no deja cargar las texturas abriendo el archivo directo.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Escena jugable actual: cartas, barras, sonido sintetizado |
| `js/motor.js` | Motor gráfico WebGL2: compone las capas pintadas con parallax, niebla, viento, luz por hora, noche, fuego y partículas |
| `js/atlas.js` | Recortes de cada sprite dentro de `arte/atlas.png` |
| `docs/DISENO.md` | Diseño del juego y decisiones tomadas |
| `docs/ARTE.md` | Reglas de arte y prompts para generar las imágenes con ChatGPT |
| `arte/referencia/` | Imagen maestra de estilo |
| `arte/capas/` | Cielo de día y de noche, tres cordilleras y suelo |
| `arte/sprites/`, `arte/atlas.png` | Hojas de sprites originales y su atlas empaquetado |
| `prototipos/` | Pilotos visuales anteriores, solo de referencia |

## Próximo paso

Separar las cartas en datos y construir el núcleo del juego: Senderos, simulación del páramo y estados ocultos (ver `docs/DISENO.md`).
