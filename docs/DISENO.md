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

Versión 1 del núcleo (`docs/NUCLEO.md`), construida por etapas:

- **Archivos:** `js/datos/zonas.js`, `js/datos/cartas.js` y `js/datos/finales.js` (solo datos); `js/mundo.js` (simulación y estados ocultos); `js/juego.js` (ciclo, selección, efectos, cadena, finales, guardado); `js/escenas.js` (escenas táctiles); `js/motor.js` (solo dibujo); `js/sonido.js`; `index.html` (interfaz).
- **Ciclo:** 5 momentos por día; la noche cierra el día y el juego espera a la siguiente sesión. Con `?prueba` en la dirección se puede seguir sin esperar.
- **Mundo:** temporada seca o de lluvias, clima por momento (despejado, niebla, llovizna, granizo), temperatura, viento, fuego y leña, humo visible, daños diferidos a la turbera y al arroyo.
- **Zonas:** turbera, frailejonal, laguna, risco y alero de roca, unidas por encrucijadas. Mientras llega el arte de cada zona, todas usan el mismo suelo y cambian plantas, objetos, viento y niebla.
- **Cadena de viajeros:** cada partida es el «viajero N». Se heredan lo aprendido, las páginas leídas del cuaderno de Aurora, la huella (que se recupera un 25 % por viajero) y, si murió, sus cosas en la zona donde cayó.
- **Estados ocultos:** diarrea por agua sin tratar, mal de altura y edema, quemadura de los ojos, pie de inmersión, herida infectada, congelamiento e hipotermia. Con hipotermia, las opciones engañan.
- **Finales:** muerte (con «Lo que mató y lo que salva»), rescate, regreso a pie, la moto, con los mineros y quedarse (oculto). Epílogo de la huella con un dato real sobre el agua.
- **Escenas táctiles:** el fuego (armar por capas, piedras o el cuerpo contra el viento, encender, soplar con ritmo) y la moto (una causa oculta por partida; cada prueba cuesta tiempo y cambiar varias cosas a la vez impide aprender cuál fue). Hechas con formas simples hasta que llegue su arte.
- **Cartas:** 82, de supervivencia y de historia (Aurora, don Abelardo, mineros, perro, acompañante). Cada «Lo que salva» cita su fuente en `docs/FUENTES.md`.
- **Balance (simulado con 500 partidas):** jugando al azar se muere el día 2; jugando con cuidado se llega al día 5 a 10. Falta afinarlo jugando de verdad.
- `prototipos/`: pilotos anteriores y el motor procedural v1, solo como referencia.

## Hoja de ruta

1. ~~Generar las capas y sprites con ChatGPT y guardarlos en `arte/`.~~ Hecho.
2. ~~Adaptar el motor para componer el arte por capas.~~ Hecho (motor v2).
3. ~~Separar el contenido de las cartas en datos.~~ Hecho.
4. ~~Núcleo: Senderos, barras, simulación del páramo y estados ocultos.~~ Hecho (v1).
5. ~~Escenas del fuego y de la moto.~~ Hecho (v1, con formas simples). Faltan estimación, refugio, Palacio y Hanói (v2).
6. Arte de zonas, caminata y piezas de las escenas (`docs/ARTE.md`).
7. Progresión, mapa-cuaderno, pulido de sonido y balance con partidas reales.

## Datos ya verificados (usados en cartas)

- Hervir agua: filtrar o dejar reposar si está turbia, luego hervir 1 minuto; por encima de 2.000 m, 3 minutos (CDC, *Making Water Safe in an Emergency*).
- Frailejón (*Espeletia*): conserva sus hojas muertas pegadas al tronco, que lo protegen del frío; crece muy despacio, de 1 a 4 cm por año.
- Noche en el páramo: por encima de unos 3.500 m queda expuesto a temperaturas bajo cero («Freezing Risk in Tropical High-Elevation Anurans», *South American Journal of Herpetology*); en el páramo de Berlín se han registrado heladas de hasta −7 °C (Agronegocios).
