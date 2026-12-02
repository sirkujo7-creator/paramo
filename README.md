# Páramo

Juego de supervivencia y aprendizaje en un páramo andino colombiano. Decisiones con cartas al estilo *Reigns*, un mundo vivo que recuerda lo que haces y datos reales que salvan (o no) tu vida.

**Estado:** prototipo. Hay un motor gráfico propio en WebGL2 con una escena de muestra de tres cartas. El arte definitivo está en producción con ChatGPT.

## Jugar

Abrir `index.html` en un navegador con WebGL2 (iPhone y la mayoría de navegadores actuales). Con GitHub Pages activado, se juega desde el enlace del repositorio.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Escena jugable actual: cartas, barras, sonido sintetizado |
| `js/motor.js` | Motor gráfico WebGL2: cielo, cordilleras, suelo, pajonal, frailejones, niebla, partículas, personaje, posproceso |
| `docs/DISENO.md` | Diseño del juego y decisiones tomadas |
| `docs/ARTE.md` | Reglas de arte y prompts para generar las imágenes con ChatGPT |
| `arte/referencia/` | Imagen maestra de estilo |
| `arte/capas/`, `arte/sprites/` | Arte definitivo (pendiente) |
| `prototipos/` | Pilotos visuales anteriores, solo de referencia |

## Próximo paso

Generar las imágenes de `docs/ARTE.md`, guardarlas en `arte/` y adaptar el motor para animarlas por capas.
