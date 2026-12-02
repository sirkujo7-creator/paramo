# Núcleo del juego — especificación de la primera versión jugable

Meta: pasar de la escena de muestra (4 cartas fijas) a un juego con días completos, zonas, un páramo simulado que genera las cartas, estados ocultos y finales. Leer antes `docs/DISENO.md`.

## Alcance de la versión 1

- 5 zonas, unas 60 cartas, 3 finales (rescate, regreso a pie, muerte con explicación).
- Un día por sesión, 5 momentos por día (madrugada, mañana, mediodía, tarde, noche).
- Guardado de la partida y de lo aprendido en `localStorage` (con `try/catch`; el juego debe funcionar aunque falle).
- Las escenas de minijuegos (fuego, estimación), el refugio, el Palacio y Hanói quedan para la versión 2. En esta versión, la noche se resuelve con una carta y se cierra el día.

## Archivos

| Archivo | Responsabilidad |
| --- | --- |
| `js/datos/zonas.js` | Zonas, conexiones entre ellas y qué arte/escena usa cada una |
| `js/datos/cartas.js` | Todas las cartas como datos, sin lógica |
| `js/mundo.js` | Simulación del páramo: clima, temperatura, recursos, huella, estados ocultos |
| `js/juego.js` | Ciclo del día, selección de cartas, aplicación de efectos, finales, guardado |
| `js/motor.js` | Solo dibujo; recibe del juego la zona, el momento, la postura y el clima |
| `index.html` | Interfaz (barras, carta, consecuencia) y arranque |

## Zonas (versión 1)

| Zona | Qué ofrece | Riesgo principal |
| --- | --- | --- |
| Turbera | Agua abundante pero turbia, pajonal | Hundirse, agua contaminada |
| Laguna | Agua más clara, viento fuerte, aves | Frío húmedo, orillas inestables |
| Frailejonal | Refugio del viento, leña escasa | Tentación de destruir frailejones (huella) |
| Risco | Vista del valle y de la carretera, orientación | Caídas, falta de aire, radiación |
| Refugio (cueva o alero de roca) | Dormir protegido | Llegar antes de que oscurezca |

Las zonas se conectan por **encrucijadas**: cartas cuyo efecto incluye `ir: 'laguna'`. El cuaderno del jugador (mapa dibujado) se deja para la versión 2.

Mientras no exista el arte de cada zona, el motor reutiliza el suelo actual y cambia objetos y luz; cuando llegue el arte, cada zona tendrá su propia capa de suelo.

## Modelo de carta

```js
{
  id: 'turbera-agua-turbia',
  zonas: ['turbera'],             // dónde puede salir
  momentos: [0, 1],               // índices de momento; omitir = cualquiera
  requiere: { calorMax: 40, sinFlag: 'fuego', clima: ['niebla'] }, // condiciones declarativas, todas opcionales
  peso: 1,                        // probabilidad relativa; el mundo puede multiplicarla
  unaVez: true,                   // no repetir en la partida
  escena: { postura: 'agachado' },// lo que el motor muestra
  texto: '...',                   // 2 o 3 frases, crudo y concreto
  izq: { t: 'Beber ya', fx: { agua: 25 }, estado: { diarrea: 2 }, mundo: {}, flag: '', huella: 0, ir: '' , c: '...' },
  der: { ... },
  salva: '...',                   // el aprendizaje, solo si hay dato verificado
  fuente: '...',                  // obligatoria si hay `salva`
  aprende: 'agua-hervir'          // id del conocimiento que desbloquea entre partidas
}
```

- `fx`: cambios en las barras (cuerpo, agua, calor, mente).
- `estado`: estados ocultos que empiezan a contar (por ejemplo, `diarrea: 2` = aparece en 2 momentos).
- `mundo`: cambios en la simulación (por ejemplo, `{ leña: -1, frailejones: -1 }`).
- Las opciones que dependen de lo aprendido usan `requiere: { sabe: 'agua-hervir' }` en la opción.

## Simulación del páramo (`mundo.js`)

Variables mínimas: `temperatura` (según momento y clima), `clima` (despejado, niebla, llovizna, granizo), `viento`, `agua` (caudal del arroyo), `leña`, `frailejones` (intactos), `turbera` (sana/dañada), `huella`, `dia`.

- El clima cambia entre momentos con probabilidades que dependen del momento y de la temporada.
- La temperatura baja la barra de Calor cada momento si no hay refugio o fuego; de noche baja mucho más.
- Acciones con efecto diferido: talar o arrancar frailejones reduce el agua días después; dañar la turbera también.
- La `huella` modifica el peso de ciertas cartas y elige el epílogo.
- El motor recibe del mundo: clima (niebla, lluvia), viento y momento.

## Estados ocultos

Cuentan en silencio y aparecen como cartas forzadas cuando vencen. Ejemplos: malestar por agua sin tratar, hipotermia leve y grave (según Calor), mal de altura (si se sube rápido al risco), herida infectada, congelamiento de pies (botas mojadas y noche bajo cero).

- Con hipotermia, algunas cartas muestran **opciones engañosas**: la opción mala se presenta como la buena.
- Todo dato médico (tiempos de incubación, síntomas, umbrales) se verifica con fuentes antes de escribirse. Nada de cifras inventadas.

## Selección de cartas

1. Si hay un estado oculto vencido, sale su carta.
2. Si no, se filtran las cartas por zona, momento, `requiere` y `unaVez`.
3. Se elige al azar ponderando `peso` por el estado del mundo (por ejemplo, con niebla pesan más las cartas de orientación).
4. Se evita repetir cartas del mismo día.

## Ciclo y finales

- Cada carta resuelta avanza un momento. Al terminar la noche se guarda y se cierra la sesión del día.
- Muerte: cualquier barra en 0, o un estado oculto grave sin tratar. Pantalla "Lo que mató y lo que salva".
- Rescate: el humo de un fuego visible varios momentos seguidos y el clima despejado aumentan la probabilidad.
- Regreso a pie: llegar a la carretera desde el risco con Cuerpo y Calor suficientes.

## Reglas de escritura de cartas

- Crudo, concreto y sin moraleja. Dos o tres frases.
- Cada `salva` enseña un solo dato útil y cita su fuente; si no hay fuente verificada, la carta no lleva `salva`.
- Las consecuencias deben sentirse físicas: frío en la piel, botas mojadas, mareo.

## Arte pendiente para la versión 1

Ver los prompts nuevos en `docs/ARTE.md` (sección "Zonas y caminata"). Hasta que lleguen, el juego debe funcionar con el arte actual.
