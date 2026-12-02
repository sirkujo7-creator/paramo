# Páramo — documento de diseño

Juego personal de supervivencia y aprendizaje, pensado como alternativa al scroll corto (TikTok, Reels): sesiones con final claro, decisiones que pesan y datos reales que se aprenden jugando.

## Idea central

La moto del jugador se vara en un páramo andino colombiano (unos 3.800 m). Hay que sobrevivir hasta el rescate o encontrar el camino de vuelta.

**Regla que lo une todo: mueres, pero lo que aprendiste se queda.** Cada partida termina, pero el conocimiento se guarda en el Palacio de la Memoria y abre opciones en la siguiente.

## Perspectiva y pantalla

- **Tercera persona, plano general:** el personaje es pequeño frente a un paisaje inmenso. Muestra la escala ser humano / *physis* y deja ver el estado del cuerpo (tiritar, cojear, encorvarse).
- La escena ocupa la parte superior; la carta de decisión aparece abajo, al estilo *Reigns*.

## Estructura de un día: los Senderos

- Un día por sesión, con **5 momentos**: madrugada, mañana, mediodía, tarde y anochecer. Una carta por momento.
- **Moverse es una decisión de carta:** las encrucijadas ("bajar a la laguna o subir al risco") llevan a otra zona.
- La zona actual define qué cartas pueden salir.
- **El mapa es el cuaderno del jugador:** se dibuja a mano al explorar; se consulta, pero no se navega desde él.
- Al anochecer el día termina y el juego se cierra hasta la siguiente sesión (freno anti-scroll).

## Cuerpo y brutalidad

- **Cuatro barras:** Cuerpo, Agua y comida, Calor, Mente. Llegar a cero mata; algunas también castigan el exceso.
- **Estados ocultos que se revelan tarde:** infección, diarrea por agua sin tratar, congelamiento, mal de altura.
- **El frío engaña:** con hipotermia aparecen opciones que parecen buenas y no lo son.
- **Sin censura en la crudeza, pero con veracidad:** cada muerte se explica con datos reales verificados ("Lo que mató y lo que salva").

## El páramo vivo

El mundo se simula por detrás y **genera las cartas** (no salen de un mazo al azar).

- **El entorno sobre ti:** frío nocturno, viento, altura, radiación solar, niebla, agua contaminada.
- **Tú sobre el entorno, con efectos diferidos:** talar o arrancar frailejones, dañar la turbera, contaminar el arroyo, cazar, hacer humo (te ven los rescatistas, pero gastas leña).
- **La huella:** el páramo recuerda lo que hiciste y eso cambia cartas, dificultad y final.

## Minijuegos dentro de la supervivencia

Cada minijuego es un verbo de supervivencia:

| Minijuego | Cómo aparece | Qué enseña |
| --- | --- | --- |
| Misterios cotidianos | El fuego no prende, el agua sabe raro: cambiar una variable a la vez | Método científico |
| ¿Cuánto crees? | Estimar agua, horas de luz, distancia; el error se paga en barras | Estimación y datos reales |
| Palacio de la Memoria | El refugio nocturno; lo aprendido se guarda como objetos y se pregunta después | Memoria (método de los lugares) |
| Torre de Hanói | Ritual de cordura: en el refugio se tallan piedras y se juega para subir Mente | Planificación |

El Frasco (simulador de ecosistema aparte) fue **descartado**.

## Progresión

- **Dentro de la partida:** se aprende haciendo (prender fuego la quinta vez cuesta menos).
- **Entre partidas:** el conocimiento abre opciones nuevas en las cartas, no estadísticas. Se conservan el Palacio, la bitácora de especies, los misterios resueltos y los senderos dibujados.
- **Dificultad:** temporada seca y temporada de lluvias. Varios finales (rescate, regreso a pie, quedarse).

## Primera versión jugable (alcance)

5 zonas, unas 60 cartas, 2 escenas (fuego y estimación), refugio con Palacio y Hanói, 3 finales.

## Estado actual

- `index.html` + `js/motor.js` (v2): el motor compone el arte pintado de `arte/` por capas, con parallax, niebla entre cordilleras, viento que mece frailejones y pajonal, luz continua por hora (madrugada, mañana, mediodía, tarde, noche), fuego que ilumina y partículas (vaho, chispas, humo, rachas).
- Escena de muestra de 4 cartas: madrugada (agua), mañana (fuego y frailejón), mediodía (encrucijada en la niebla), tarde (fuego o caminar), y final nocturno según la decisión.
- **Decisión de arte:** el arte generado por código se descartó (se veía turbio). El arte viene de ChatGPT según `docs/ARTE.md`.
- `prototipos/`: pilotos anteriores y el motor procedural v1, solo como referencia.

## Hoja de ruta

1. ~~Generar las capas y sprites con ChatGPT y guardarlos en `arte/`.~~ Hecho.
2. ~~Adaptar el motor para componer el arte por capas.~~ Hecho (motor v2).
3. Separar el contenido de las cartas en datos (`js/cartas.js` o JSON).
4. Núcleo: Senderos, barras, simulación del páramo y estados ocultos.
5. Escenas (fuego, estimación), refugio, Palacio y Hanói.
6. Progresión, finales y pulido de sonido.

## Datos ya verificados (usados en cartas)

- Hervir agua: filtrar o dejar reposar si está turbia, luego hervir 1 minuto; por encima de 2.000 m, 3 minutos (CDC, *Making Water Safe in an Emergency*).
- Frailejón (*Espeletia*): conserva sus hojas muertas pegadas al tronco, que lo protegen del frío; crece muy despacio, de 1 a 4 cm por año.
- Noche en el páramo: por encima de unos 3.500 m queda expuesto a temperaturas bajo cero («Freezing Risk in Tropical High-Elevation Anurans», *South American Journal of Herpetology*); en el páramo de Berlín se han registrado heladas de hasta −7 °C (Agronegocios).
