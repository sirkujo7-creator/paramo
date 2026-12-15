# Núcleo del juego — especificación de la primera versión jugable

Historia, personajes y tono: `docs/HISTORIA.md`.

Meta: pasar de la escena de muestra (4 cartas fijas) a un juego con días completos, zonas, un páramo simulado que genera las cartas, estados ocultos, finales y dos escenas que se juegan con las manos (el fuego y la moto). Leer antes `docs/DISENO.md`.

## Alcance de la versión 1

- 5 zonas, unas 60 cartas, 3 finales (rescate, regreso a pie, muerte con explicación).
- Un día por sesión, 5 momentos por día (madrugada, mañana, mediodía, tarde, noche).
- Guardado de la partida y de lo aprendido en `localStorage` (con `try/catch`; el juego debe funcionar aunque falle).
- **Cartas más escenas:** las decisiones grandes se toman con cartas; las acciones concretas se hacen con las manos en dos escenas táctiles: **el fuego** y **la moto** (ver sección "Escenas"). No es un juego de solo decisiones.
- La escena de estimación, el refugio, el Palacio y Hanói quedan para la versión 2. En esta versión, la noche se resuelve con una carta (o con la escena del fuego) y se cierra el día.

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
- **Lo que vuelve (ecos):** una opción con `eco:{carta, en}` agenda una carta para «en» momentos después (cinco por día). Toda carta que llega por una decisión anterior (eco, deuda o estado del cuerpo) se anuncia con «Lo que hiciste vuelve» y muestra el día, el momento y la opción elegida; la consecuencia que la agenda avisa «Esto no se queda aquí». Ecos actuales: frailejón pelado, pozo en la turbera, carne del venado, cama de pajonal, patos, chocolate del perro, y de personas: Rubén cobra la mentira del sobrino, Wilson y el mercurio (las dos respuestas tienen eco), la panela de don Abelardo; y (11 de diciembre) el perro que vuelve, el perro espantado que aúlla, el perro herido por la osa, la arepa de Yesenia, su silencio, las hojas de Aurora que quema, Rubén con la mano en el agua, la carpa que señala, la bujía que entrega por culpa, la foto de Aurora, Matilde mirándote escribir, Matilde que baja con media verdad, la hoja quemada que era la más importante, la carta a casa y el sueño del viajero anterior (25 ecos en total; prompts de pinturas en `docs/PROMPTS-TANDA-9.md`). Un eco con `requiere:{zona}` espera hasta que vuelvas a ese lugar (máximo dos días). Pinturas: `docs/PROMPTS-TANDA-8.md`.
- **Equilibrio (9 de diciembre de 2026):** dormir repone el cuerpo (+14 aislado del suelo o bajo roca, +5 en el suelo si el frío deja dormir, +4 con fuego) y la carta de descanso sale más cuando el cuerpo está bajo. Simulación de 200 partidas: al azar se muere hacia el día 2; eligiendo con criterio, mediana de 5 días y hasta 10; la hipotermia pasa a ser la primera causa de muerte.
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

## Escenas (versión 1)

Una escena se abre cuando una carta lo pide (`escena: { tipo: 'fuego' }`) y ocupa toda la pantalla sobre el mundo, que sigue vivo detrás: viento, niebla, luz. Se juega con el dedo, dura de 1 a 3 minutos y devuelve un resultado que vuelve al flujo de cartas. Cada escena enseña probando **una variable a la vez** (el minijuego "Misterios cotidianos" del diseño).

### El fuego

- **Objetivo:** prender y mantener un fuego con lo que hay.
- **Elementos arrastrables:** yesca (pajonal seco, hojarasca, papel de la mochila), astillas, leña gruesa, piedras para el corta-viento; fósforos o encendedor con usos limitados.
- **Acciones:** armar la fogata por capas arrastrando cada material, poner piedras o el propio cuerpo contra el viento, encender, y soplar manteniendo el dedo con ritmo (soplar fuerte apaga, soplar suave aviva).
- **Por qué falla** (el juego lo muestra después de cada intento, sin decir la solución completa): yesca húmeda, leña demasiado gruesa al principio, capas apretadas que ahogan el aire, viento sin protección.
- **Resultado:** fuerza del fuego → Calor; humo visible → probabilidad de rescate; usar hojas de frailejón vivo → huella.
- **Aprende:** el triángulo del fuego (combustible, oxígeno, calor) y el orden yesca → astillas → leña. Verificar con fuentes antes de escribir los textos.

### La moto

- **Objetivo:** encontrar por qué no arranca y repararla, si se puede.
- **Causa oculta, distinta en cada partida:** por ejemplo, bujía mojada o carbonizada, carburador ahogado, agua en la gasolina, filtro de aire empapado, cable de bujía suelto, o un daño que no tiene arreglo sin piezas.
- **Acciones:** tocar partes de la moto para inspeccionarlas (tanque, bujía, filtro, carburador, cables), usar herramientas de la mochila o encontradas, intentar arrancar.
- **Regla del método científico:** cada prueba cuesta tiempo (avanza el momento del día) y a veces recursos. Probar varias cosas a la vez impide saber cuál funcionó.
- **Resultado:** moto reparada → final "La moto"; diagnóstico correcto sin pieza → saber qué buscar (por ejemplo, negociar con los mineros).
- **Aprende:** mecánica básica de una moto de trocha. Verificar cada diagnóstico con manuales o fuentes técnicas.

### Cómo encajan con el arte

Las escenas usan un acercamiento de la cámara del motor sobre la fogata o la moto y piezas nuevas del atlas (yesca, astillas, leña, partes de la moto). Mientras no exista ese arte, se pueden armar con formas simples, pero el arte final se pide a ChatGPT siguiendo `docs/ARTE.md`.

## Arte pendiente para la versión 1

Ver los prompts nuevos en `docs/ARTE.md` (sección "Zonas y caminata"). Hasta que lleguen, el juego debe funcionar con el arte actual.

## Motor de la historia (4 de diciembre de 2026)

Implementa lo decidido en `docs/HISTORIA.md` y `docs/RELACIONES.md`. Todo es declarativo en las cartas:

- **Hilos con pasos:** `hilo:'mineros'` marca una carta como paso de un hilo (pesa más para que el hilo avance); `requiere:{hilo:{mineros:3}}` pide estar en ese paso exacto y `hiloMin` desde ese paso; la opción `avanza:'mineros'` lo hace avanzar.
- **Secuencias:** la opción `sigue:'id'` encadena otra carta en el mismo momento, sin que pase el tiempo. Las cartas de una secuencia llevan `forzada:true`.
- **Confianza** por persona (−3 a +3), oculta: `confianza:{ruben:1}` en la opción; `confianzaMin`/`confianzaMax` en `requiere`. Matilde y el perro la heredan entre viajeros; los demás no.
- **Secretos:** `secreto:'id'` los guarda en la cadena (los hereda el siguiente viajero); `requiere:{secreto:'id'}` o `sinSecreto`.
- **Rumores:** `rumor:{persona, confianza, en (días), texto}` cambia la confianza de alguien días después; el texto se lee al amanecer.
- **Deudas:** `deuda:{cobra:'id', en (días)}` fuerza una carta de cobro días después.
- **La noche en tres partes:** anochecer, medianoche y antes del alba. Las cartas nocturnas llevan `momentos:[4]` y pueden pedir una parte con `noche:[0,1,2]`; sin `momentos`, una carta es solo de día. El frío de la noche se reparte y pesa más antes del alba.
- **Epílogo por hilo:** `EPILOGO_HILOS` en `js/datos/finales.js` cuenta qué fue de cada persona según lo que pasó.

Primer hilo completo: **los mineros** (19 cartas, 10 pasos), ver `docs/RELACIONES.md`.

Segundo hilo: **Aurora y Matilde** (6 pasos y 4 cartas sueltas). Matilde llega al frailejonal, lee las cartas de Aurora y muestra el informe del guardaparques; las piezas de la verdad son secretos de la cadena (`requiere:{secretosMin:n}` cuenta cuántas sabe, lista en `VERDAD` de `js/juego.js`). Don Abelardo cuenta que llegó tarde, Wilson cuenta que la vio subir, y aparecen recuerdos en los lugares donde estuvo Aurora (la carpa de la laguna, las piedras paradas del risco). Al final se decide qué contarle a Matilde: todo, o solo un culpable. Con la verdad entera, ella sube contigo a la cruz. Matilde recuerda a los viajeros anteriores (`matilde-vuelve`).


## Música (11 de diciembre de 2026)

La música no es constante: suena solo en los momentos clave y el resto es viento, fuego y efectos. Se sintetiza en `js/sonido.js` (sin archivos): quena, charango con cuerdas dobles, bombo y un bordón grave, sobre la pentatónica de mi menor (mi, sol, la, si, re), que es también la de sol mayor. Cuando suena, el viento baja al 40 %.

| Pieza | Cuándo | Carácter |
|---|---|---|
| `paramo` | De Empezar a la primera carta | Yaraví lento: quena sobre bordón, se repite |
| `tension` | Osa, jauría, patrón, canaleta, rayos, niebla | Bombo como latido, bordón disonante (mi-fa) |
| `encuentro` | Don Abelardo, el perro, Matilde, rescate, panela | Agridulce: charango solo en mi menor, se abre a sol mayor con dos quenas en terceras y vuelve a menor |
| `cuaderno` | Páginas de Aurora, restos, recuerdos | Charango solo, despacio |
| `despedida` | Perro, Abelardo y Wilson se van, la cruz, bajar | Lo más triste: lenta, con el do (sexta menor del yaraví), trémolo de charango, una quena lejana que responde y un final sin resolver |
| `muerte` / `final` | Fin de la partida | Quena que se apaga / huayno con bombo y rasgueo |

Qué carta lleva qué pieza: `MUSICA_CARTA` en `index.html` (las cartas con página de Aurora van solas a `cuaderno`).

## Arcos, calendario y variantes (12 de diciembre de 2026)

Pedido del dueño: que cada partida sea distinta y diversa, como en Reigns, pero cronológicamente estable.

- **Arcos que se sortean:** al nacer, cada partida sortea de 2 a 3 arcos (`ARCOS` en `js/juego.js`): **los Guzmán** (la quema, la cosecha, el aguardiente, la carta de Daniela para Wilson, el incendio del frailejonal, el silencio que piden, el caballo del domingo), **Hernán** (la caseta, el radio que puede llamar al rescate, el botiquín, la Ley de páramos, el informe falso de Aurora, corregirlo o no), **Leonel** (el venado en el lazo de alambre, la carne, el trato por la osa, el lazo que te muerde, la noche de la cacería, el osezno solo o el cazador atrapado en su propia trampa), **Lucía** (la urna de su papá, el agua del charco, el hueco tapado con brasas y el monóxido, el espectro de Brocken, la ceniza en la laguna, bajar sola o esperar) y **la vereda** (el lotero en mula, la minga del sábado, el niño perdido en la niebla, los turistas del fin de semana, la radio, la novena en diciembre, el velorio, el día de pago en el campamento). Una carta con `arco:'x'` solo existe si su arco salió. Los hilos centrales (Aurora, mineros, perro, Abelardo, Matilde) están siempre.
- **Orden estable:** dentro de un arco los pasos van en orden (`hilo`), y cada paso espera `espera` momentos desde el anterior (`S.hiloT`), para que la historia respire y nunca se adelante.
- **Calendario:** cada viajero llega en una fecha (`S.llegada`): el primero en 2025, los siguientes de 3 a 14 meses después del anterior; el tiempo de la cadena solo avanza. El mes decide la temporada (régimen bimodal del IDEAM). Condiciones nuevas: `diaSemana` (0 domingo … 6 sábado), `mes` (1–12), `diaMes:[desde, hasta]`, `arco`. La minga es el sábado, el caballo de los Guzmán el domingo de mercado, la novena en diciembre, el pago del campamento a mitad de mes. La fecha se ve al empezar, en cada momento y al cerrar el día.
- **Variantes:** las cartas que se repiten (noche sin fuego, descanso, leña, agua, alba…) tienen otras caras en `VARIANTES` (`js/datos/cartas.js`); `Juego.texto(c)` las alterna. Mismas opciones y efectos; solo cambia lo que se lee y, si se da, la consecuencia.
- **Lo cotidiano** (`cot-*`): cordón roto, fósforos mojados, ratones, celular muerto de frío, labios quemados, muela, despertar sin saber dónde, antojo, cumpleaños, piedra en la bota. Pequeñas, sin pintura propia.
- **Medido (300 partidas simuladas, jugador con criterio):** las cartas que dos partidas comparten bajaron del 40 % al 31 % (índice de Jaccard), los primeros cinco momentos son distintos en casi todas las partidas y la repetición dentro de una misma partida bajó. 211 cartas en total. Simulación: `div.js` en el espacio de trabajo; prueba de todas las cartas nuevas con las dos opciones y todas sus variantes, sin errores.
- **Pinturas:** `docs/PROMPTS-TANDA-10.md` (una hoja de personajes nuevos y 20 momentos).

## Sin internet

`sw.js` responde desde la caché y actualiza por detrás; `offline.json` (generado con `python3 herramientas/offline.py`) lista lo que la página guarda al arrancar. Después de abrir el juego una vez con señal, funciona en modo avión. **Correr `herramientas/offline.py` cada vez que se agregue arte.**

## Lo que sabe la cadena y la duración (12 de diciembre de 2026)

- **Lo que sabe la cadena:** hasta hoy, lo aprendido (`C.sabe`) solo abría recetas. Ahora, si un viajero anterior aprendió algo, el siguiente ve una opción mejor marcada con ✦ (`SABERES` en `js/datos/cartas.js`): el colchón de pajonal en la noche sin fuego (aislar del suelo), subir hasta donde nace el agua (agua y riesgo), quedarse quieto y abrigado en la niebla, moverse justo en la hora más fría (antes del alba), escampar antes de mojarse, buscar leña sin pelar frailejones. Y la **lucidez** (`LUCIDEZ`): con hipotermia la mente invierte las opciones, pero lo que la cadena aprendió a reconocer (el desvestimiento paradójico, el temblor, el pie mojado, el agua clara, el rayo…) ya no engaña. El primer viajero sigue igual de desnudo; los siguientes viven de lo que dejaron otros.
- **El rescate respeta la historia:** «nadie sabe que elegiste esta ruta». Hasta el día 4 (`DIA_BUSQUEDA`), cuando abajo alguien denuncia la desaparición (llega una línea al amanecer), una columna de humo es una quema más: solo la señal de tres fuegos llama la atención. Una llamada desde el risco pone en marcha la búsqueda, pero el helicóptero no sale el mismo día ni vuela con niebla o granizo. Quien avisa abajo (los turistas, el lotero) sí acelera el rescate.
- **Desgaste:** la noche roba algo menos en la base (16 en vez de 19) y se empieza con algo más de calor (62); un buen fuego bajo roca, con leña, ahora devuelve calor en la noche en vez de solo robar menos.
- **Medido (400 partidas, jugador con criterio, en cadenas de 8 viajeros):** mediana de 9 días (antes 5–7), el 10 % más largo pasa de 15 días, máximo 27. Al azar se sigue muriendo hacia el día 2. Principales finales: hipotermia, agotamiento y rescate; el rescate ya no llega el día 2 o 3 salvo que alguien haya avisado abajo.

## Ecos de los arcos y memoria entre viajeros (15 de diciembre de 2026)

- **Ecos:** once cartas devuelven decisiones de los arcos días después (el venado con la cicatriz del alambre, la cobija de los Guzmán, la ceniza en el agua, Hernán con la denuncia, el niño que devuelve la ruana…). Cada eco muestra qué elegiste y cuándo.
- **Memoria de la cadena (`C.memoria`):** una opción con `recuerda:'x'` deja huella para los viajeros siguientes; las cartas piden `cadena:'x'` o `sinCadena:'x'`. Lucía y Leonel no reaparecen si murieron en una vida anterior; a Hernán, si lo trasladaron, lo reemplaza una guardaparques.
- **Objetos nuevos:** ruana y cobija de lana (cada una −4 de pérdida de calor por noche).
- **Rescate más realista:** los radios en el filo fallan (guardaparques 45 %, Hernán al volver 60 %), y quien promete avisar abajo tarda tres días. Una llamada suma poco cada momento y solo con cielo despejado o llovizna.
- **Duración (jugador cuidadoso, cadenas de 8):** mediana 8 días, p90 15–16; rescate ≈ 21 % de los finales, hipotermia ≈ 30 %, agotamiento ≈ 22 %.
