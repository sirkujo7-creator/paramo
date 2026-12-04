# Instrucciones para Claude en este repositorio

- **Idioma:** todo en español (código comentado, textos del juego, documentos). El dueño del proyecto es docente en Ibagué, Colombia.
- **Antes de trabajar,** leer `docs/DISENO.md` (qué es el juego), `docs/HISTORIA.md` (historia, personajes, finales y tono: fuente de verdad para escribir cartas), `docs/RELACIONES.md` (la red de personas, sus secretos y la verdad sobre Aurora), `docs/SUCESOS.md` (la vida cotidiana, social, cultural y geográfica que interrumpe), `docs/NUCLEO.md` (plan de la versión 1), `docs/MINIJUEGOS.md` (minijuegos y planos de cámara) y `docs/ARTE.md` (reglas de arte y prompts).
- **No escatimar en arte (decisión del dueño, 4 de diciembre de 2026):** más arte es mejor, todo en detalle. Cada personaje, zona, momento grande y objeto merece arte propio; nada se queda en formas simples si puede pedirse una imagen.
- **Lo visual es central.** El juego vive de su impacto visual. El arte generado por código se descartó como estilo final; el arte viene de ChatGPT según `docs/ARTE.md`, y el motor lo anima por capas.
- **Veracidad:** los datos de supervivencia, salud y botánica deben verificarse con fuentes antes de escribirlos en una carta, y cada carta de aprendizaje cita su fuente.
- **Sin dependencias externas** salvo justificación fuerte: el motor es WebGL2 propio. Debe funcionar desde GitHub Pages o un servidor local (`python3 -m http.server`); abrir `index.html` directo desde el disco no carga las texturas.
- **Arte:** `arte/capas/*.png` se cargan tal cual; los sprites se empaquetan en `arte/atlas.png` y sus recortes viven en `js/atlas.js`. Si cambias o agregas una hoja de `arte/sprites/`, declara sus piezas en `herramientas/atlas.py` y regenera con `python3 herramientas/atlas.py` (limpia bordes y motas, y escribe `arte/atlas.png` y `js/atlas.js`). Las figuras animadas por deformación se definen en `herramientas/esqueleto.py` (capas, relleno de lo tapado, huesos y pesos); córrelo antes del atlas.
- **Rendimiento:** objetivo iPhone 13 a 60 fps; mantener la calidad automática para equipos más lentos.
- **Pruebas:** revisar visualmente con capturas (Playwright con Chromium y SwiftShader funciona) antes de dar algo por terminado. `index.html?prueba` salta el cierre del día. Cada dato nuevo de una carta va primero a `docs/FUENTES.md`.
- **No suavizar el diseño:** el dueño pidió crudeza sin censura en la supervivencia, siempre con datos reales.
- **Discutir, no complacer:** defender posiciones técnicas y de diseño cuando haya desacuerdo y proponer alternativas.
