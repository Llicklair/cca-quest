# CCA Quest

App Android para preparar el examen **Claude Certified Architect – Foundations** (CCAR-F) de Anthropic
jugando un rato cada día. Preguntas en inglés, como el examen; la teoría, también en español.

**Instalarla sin compilar nada:** [descargar la última APK](https://github.com/Llicklair/cca-quest/releases/latest/download/CCAQuest.apk)
desde el móvil Android, o abrir la [versión web](https://llicklair.github.io/cca-quest/) en el PC y en
ajustes → app android escanear el QR con el móvil.

Con pinta de terminal (JetBrains Mono, verde fósforo sobre negro) y cinco pestañas como comandos:

- **`play`**: rondas de 5 preguntas de escenario al estilo de las de muestra de la guía oficial. Cada una
  se enmarca en uno de los 6 escenarios del examen y practica un *task statement* concreto (1.1 – 5.6).
  Al responder, cada opción dice por qué es buena o mala, y queda una regla para recordar. Al acabar
  la ronda se ven las falladas (tu respuesta, la buena y el porqué), y en el inicio queda una lista de
  todas las que fallaste la última vez para repasarlas cuando quieras. Al final del inicio está la
  [clasificación](#clasificación): el nivel y el progreso de todos los que se unen.
  En el inicio, una lista `todo` dice qué toca hoy (ronda, siguiente lección, fichas pendientes) y un
  mapa de actividad de 16 semanas, estilo GitHub, enseña la constancia.
- **Simulacros** (`$ cca-quest exam --mock`), como el examen real: 60 preguntas en 2 horas, 4 de los 6
  escenarios con 15 preguntas cada uno y sin correcciones hasta entregar. Hay 4 fijos (Exam 1–4, para
  repetirlos y ver si mejoras; cada uno respeta los pesos por dominio y entre ellos casi no se repiten
  preguntas), uno aleatorio de 60 y uno rápido de 20 (estos dos sacan primero las que aún no has
  acertado). Se pueden pausar y retomar con el reloj parado. Al
  final, nota por dominio, repaso de los fallos (y, si quieres, de las acertadas) e historial de intentos.
  Cada intento guarda sus preguntas y lo que contestaste: tocándolo en el historial vuelve su informe.
  De los fijos anteriores a esto salen sus preguntas con la buena, sin las tuyas; de los aleatorios
  antiguos no queda nada que abrir.
- **Simulacro nivel real**, con preguntas largas como las del examen y los 6 escenarios, en dos versiones: la de
  60 preguntas en 2 horas, como el examen (10 de cada escenario, una de ellas de "elige 2"), y la completa con
  las 66 en 2h12 (11 de cada escenario).
  Quien ya aprobó cuenta que el examen real no es más difícil en conceptos, sino más largo de leer: un
  simulacro de 60 preguntas cortas se hace en una hora y el real deja 15 minutos de margen. Estas tienen
  el doble de lectura, datos que no importan y dos opciones defendibles que solo desempata un detalle del
  enunciado. No salen en las rondas diarias hasta que haces el simulacro; las que falles, sí vuelven.
  La nota se pondera por dominio con los pesos de la guía oficial (D1 27 %, D2 18 %, D3 20 %, D4 20 %,
  D5 15 %), no por aciertos sueltos; el informe muestra también los aciertos y el peso de cada dominio.
- **Quiz en grupo** (`$ cca-quest live`), estilo Kahoot!: una pantalla presenta las preguntas y cada uno
  contesta desde su móvil. Ver [Quiz en grupo](#quiz-en-grupo).
- **✦ ask claude**: el mismo botón en toda la app lleva a Claude lo que estás estudiando para que te
  lo explique con palabras sencillas. En una pregunta sin contestar (rondas y simulacros) explica el
  escenario y los conceptos sin decir cuál es la buena; ya contestada (rondas, fallos y repaso del
  simulacro), por qué la buena es la buena y las otras no. En el quiz en grupo no sale. En lecciones, fichas y
  glosario explica el concepto con un ejemplo y cómo sale en el examen. En la web abre claude.ai con
  el prompt escrito (y lo copia, por si se abre vacío); en el móvil abre el menú de compartir.
  En el informe de un simulacro (al entregar o abierto desde el historial), **un solo botón manda el
  simulacro entero**: las falladas primero y a fondo, las acertadas para confirmarlas en una línea y al
  final qué repasar. En el móvil va por el menú de compartir, como todo. En la web no cabe en un
  enlace de claude.ai, así que se copia y se pega: debajo del botón sale
  "✓ copiado · N caracteres", cómo pegarlo y el botón para abrir Claude (no se abre un chat vacío por
  sorpresa). Si el navegador no deja copiar, sale el texto en un cuadro para copiarlo a mano.
  En **fallos**, otro manda todas las falladas a la vez. Y en la lista de simulacros, **dónde fallo**
  manda todo tu historial: los simulacros con su nota, los aciertos por dominio (en simulacros y en toda
  la práctica) y por task statement, las falladas la última vez enteras y el resto en una línea con la
  regla que evalúan; Claude te dice dónde fallas, tus áreas más débiles y qué estudiar primero. Sale de
  la ficha de cada pregunta, así que cuenta también los simulacros antiguos y las rondas.
  **Examen de trampas con Claude** (en la lista de simulacros): Claude pone 20 preguntas como las del
  examen, con parejas de contraste y cada opción mala hecha con una de 10 trampas típicas (función
  inventada, forzar de más o de menos, más capacidad…); al corregir dice en qué trampa caíste y, con tus
  resultados, las cuenta por trampa y pone otras 20 sobre las que repites. El prompt
  ([src/trap.ts](src/trap.ts)) lleva tus task statements más flojos y cabe en el enlace, así que se abre
  ya escrito.
  **Todo al mismo chat**: claude.ai no deja escribir desde un enlace en un chat que ya existe ni reutilizar
  su pestaña desde otra web, así que en `config → chat de claude` (o debajo del botón la primera vez) se
  pega el enlace del chat (`claude.ai/chat/…`). Desde entonces cada ✦ copia el prompt y debajo sale el
  botón para abrir ese chat y pegarlo. Viaja con la sincronización.
- **`learn`**: una lección por *task statement* (30), como una página de `man`: resumen, ideas clave,
  trampas típicas del examen y un ejemplo. Desde cada una se practican sus preguntas. Para que se entienda
  a cualquier nivel, cada lección trae además una analogía cotidiana ("dicho sencillo"), un diagrama que
  se recorre paso a paso o una comparación de dos enfoques con pestañas ("míralo"), y un ejercicio de
  clasificar casos, de fácil a difícil, con corrección al momento ("pruébalo"). Los términos del glosario
  se pueden tocar dentro de la lección para ver su definición.
- **`videos`**: clips verticales de alrededor de un minuto, uno por lección (los del dominio 1, en
  inglés, y los del 2 al 5, en español). Cada uno cuenta una historia dibujada, con narrador y subtítulos: qué falla, por
  qué y cómo se hace bien, con sus pistas para el examen y sus trampas, que saltan en pantalla. Al acabar, las
  fichas de esa lección preguntan lo mismo sin el vídeo delante. Las lecciones sin clip abren directamente sus fichas, y
  desde aquí se repasa también el mazo entero: 146 fichas para girar y puntuarse uno mismo, con repetición
  espaciada. Ver [Vídeos](#vídeos).
- **`grep`**: glosario de 68 términos del examen con buscador y filtro por dominio.
- **`config`**: [lectura y accesibilidad](#lectura-y-accesibilidad), hora del recordatorio, idioma de la teoría y
  reinicio del progreso.

El logo `~/cca-quest` de arriba a la izquierda vuelve siempre al inicio, también desde una ronda, un
simulacro (queda en pausa), las fichas o el quiz en grupo; si hay algo a medias, pregunta antes.

La teoría (lecciones, fichas y glosario) está en inglés y en español de España, con un botón `[EN|ES]`.
Las preguntas van siempre en inglés, como el examen.

- **Repetición espaciada**: lo fallado vuelve al día siguiente; lo acertado a los 3, 7 y 16 días, pero
  solo cuando ya has visto todo el banco: mientras queden preguntas nuevas, las rondas no repiten aciertos.
- **Juego**: XP, combos, 1000 niveles (de `prompt_rookie` a `claude_ascendant`; hasta el 10 como
  siempre y después 1000 XP por nivel, con título nuevo en el 25, el 50 y cada 100), racha diaria con meta de 5
  preguntas, vibración y una lluvia de caracteres al subir de nivel o hacer una ronda perfecta.
- **Ánimo con datos**: en vez de elogios sueltos, algo cierto de lo que acabas de hacer. Al fallar, que mañana la repites;
  al acertar una que fallaste la última vez, que esta vez no; al acabar la ronda, cuántas has recuperado; al volver tras
  algún día sin venir, lo que ya llevas visto; y en un simulacro por debajo del 72 %, cuánto has subido y qué dominio te
  sube más la nota. [De dónde sale](#lectura-y-accesibilidad).
- **Avisos**: recordatorio diario a la hora elegida y un último aviso a las 22:00 si la racha está en
  peligro. Son notificaciones locales; desaparecen en cuanto se cumple la meta del día.

El banco ([src/questions.ts](src/questions.ts)) tiene 253 preguntas (42 por escenario) que cubren los 30 *task statements*
de la guía (v1.0, julio 2026). Las preguntas oficiales no son públicas: estas imitan su formato
(evidencia de producción → "most effective…", 4 opciones con trampas plausibles) sin copiarlas.
Las 60 largas de nivel real están aparte, en [src/questions-exam.ts](src/questions-exam.ts), para que los simulacros
1–4 no cambien. El de 60 en 2 h usa 54 de ellas (deja fuera una por escenario, para que el reparto por dominio quede
16/11/12/12/9 como en la guía) más las 6 de "elige 2"; el completo, todas.

La guía v1.0 dice que el examen tiene preguntas de una respuesta y de **respuesta múltiple** ("each item
states how many responses to select"). Por eso hay 18 de "elige 2", con 5 opciones y 2 buenas: 12 cortas
(2 por escenario, [src/questions-multi.ts](src/questions-multi.ts)) que entran en las rondas, el repaso y los
simulacros aleatorio y rápido, y 6 largas (una por escenario, [src/questions-exam-multi.ts](src/questions-exam-multi.ts))
dentro de los dos simulacros nivel real. Solo cuenta acertar las dos, sin puntos parciales.
Los simulacros fijos 1–4 siguen siendo solo de una respuesta para que las notas se puedan comparar
([src/bank.ts](src/bank.ts) junta todo).

Los temas que quien ya hizo el examen se encontró y no estaban en el banco van también aparte, en
[src/questions-reported.ts](src/questions-reported.ts), comprobados contra la documentación de Claude Code.
De momento son 3 preguntas de `--bare` en CI (que no es lo mismo que `-p`, y con el que el contexto se pasa
con `--append-system-prompt-file`). Entran en las rondas, en el repaso de su lección y en los simulacros
aleatorio y rápido, pero no en los fijos. La lección 3.6, el glosario y las fichas también los cuentan.

Lecciones, fichas y glosario están en [src/lessons.ts](src/lessons.ts), [src/flashcards.ts](src/flashcards.ts)
y [src/glossary.ts](src/glossary.ts), y los extras de cada lección en [src/extras.ts](src/extras.ts).

## Desarrollo

```bash
npm test            # lógica del juego, calidad del banco y contenido completo en los dos idiomas
npx tsc --noEmit
npx expo lint
npm run web         # probar en el navegador (sin avisos ni vibración)
```

## Lectura y accesibilidad

Para estudiar con dislexia, con baja visión o cuando leer en pantalla cuesta, por lo que sea. Está en el botón
**`Aa`** de arriba, que se abre también a mitad de una pregunta, y al principio de `config`. La app no pregunta
por qué: son ajustes para cualquiera. Se guardan en cada dispositivo y no viajan con la sincronización, porque en el
móvil y en el PC no se lee igual.

- **Lectura fácil**, de un toque: letra más grande, más aire entre palabras y líneas, líneas de unos 70
  caracteres, una frase por línea, colores suaves y nada que se mueva. Luego se ajusta cada cosa por separado.
- **Tamaño** hasta el 150 %, tres **espacios** y tres **letras**: la del terminal, Atkinson Hyperlegible (que el
  Braille Institute [hizo para baja visión](https://github.com/googlefonts/atkinson-hyperlegible)) o la del dispositivo.
- **Colores** de siempre, suaves (crema de día y pizarra de noche) o de alto contraste.
- **Calma**: sin animaciones, parpadeos ni rótulos en MAYÚSCULAS. Si el sistema pide menos movimiento, las
  animaciones se quitan solas.
- **♪ escuchar**: lee en voz alta la pregunta con sus opciones y, al corregirla, el porqué; también las
  lecciones, las fichas, los fallos y el glosario. Resalta la frase que suena, la pantalla la sigue sin apagarse y se
  puede pausar, volver a la anterior o saltar a la siguiente. Usa la voz del dispositivo o del navegador.
- **Tiempo extra** en los simulacros: ×1,25, ×1,5 o ×2. Subirlo a mitad de uno lo alarga; bajarlo no quita tiempo.
- **Quiz en grupo** sin puntos por rapidez y con hasta 4 minutos por pregunta, si quien presenta lo elige.
- **✦ ask claude**: con "una frase por línea" puesto, se le pide también que conteste con frases cortas.

Y sin tocar nada: el acierto y el fallo se distinguen por el signo y con palabras, no solo por el color; los botones,
las opciones y los títulos le dicen a un lector de pantalla qué son, y en la web se puede jugar con el teclado.

**En el examen real**, el tiempo extra se pide a Pearson VUE *antes* de reservar y con un justificante: a un
examen ya reservado no se lo añaden, y piden 10 días laborables para revisarlo
([cómo se pide](https://www.pearsonvue.com/us/en/test-takers/accommodations/pearson_approve.anthropic.html)). El panel
lleva a esa página.

De dónde sale cada cosa:

- Ninguna letra "para dislexia" ha demostrado que se lea mejor con ella
  ([OpenDyslexic](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5629233/),
  [Dyslexie](https://pmc.ncbi.nlm.nih.gov/articles/PMC5934461),
  [metaanálisis de 2026](https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf)),
  y en [un estudio con 48 personas con dislexia](https://repositori.upf.edu/items/e0ca6f40-a0fa-490f-9d03-53d043270deb)
  salieron mejor las monoespaciadas y las que no tienen serifa, como la de la app. Por eso "lectura fácil" no la cambia.
- Separar las letras sin separar también las palabras
  [hace leer más despacio](https://pmc.ncbi.nlm.nih.gov/articles/PMC7188700/): los espacios van siempre juntos.
- Oír un texto [ayuda a entenderlo](https://pmc.ncbi.nlm.nih.gov/articles/PMC5494021) a quien le cuesta leer.
- Los mensajes de ánimo llevan un dato y no un elogio suelto: lo que ayuda un comentario depende mucho de
  [la información que da](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456), y un elogio exagerado
  [hizo que los niños con poca autoestima eligieran los dibujos más fáciles](https://news.osu.edu/when-being-called-incredibly-good-is-bad-for-children/).
- Fondo crema en vez de blanco, interlineado de 1,5 o más y entre 50 y 75 caracteres por línea:
  [Dyslexia Scotland](https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats).
- Contraste de 4,5:1 en todo el texto y de 7:1 en alto contraste:
  [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Lo comprueban los tests.

**Falta que lo pruebe quien lo necesita**: sigue estas guías y estudios, pero todavía no lo ha usado nadie con
dislexia ni se ha pasado con un lector de pantalla de verdad.

La lógica está en [src/reading.ts](src/reading.ts), los colores y la letra en [src/theme.ts](src/theme.ts), la voz en
[src/voice.ts](src/voice.ts) y el panel en [src/screens/reading.tsx](src/screens/reading.tsx). Una pantalla nueva sigue
los ajustes si usa las piezas de [src/term.tsx](src/term.tsx) (`Txt`, `Rich`, `Press`, `Scroll`) y `px()` en los
anchos que dependan de la letra.

## Vídeos

Cada clip es una página que se pinta fotograma a fotograma y siempre sale igual. Está en `videos/<ts>-<idioma>/`, una carpeta por idioma: el guion
([script.md](videos/1.1-en/script.md), con marcas `{#así}` en las palabras donde pasa algo) y la animación
([video.html](videos/1.1-en/video.html)), con las piezas de [videos/lib/dots.js](videos/lib/dots.js). El formato del
guion, los tiempos y el motor son de Insane Marketing Studio (`videos/studio`, licencia MIT).

```bash
npm install --no-save playwright-core   # además, ffmpeg y Google Chrome
pip install kokoro==0.9.4 soundfile        # la voz; Python 3.10-3.12, la primera vez baja el modelo
python videos/voice.py 1.1-en              # la narración y el tiempo de cada palabra
node videos/render.mjs 1.1-en stills 1,5,20  # imágenes sueltas en videos/1.1-en/out
node videos/render.mjs 1.1-en              # public/videos/1.1-en.mp4, y su línea de src/videos.ts
```

Para añadir uno: su carpeta, renderizarlo y su entrada en [src/videos.ts](src/videos.ts). Una lección puede tener
un clip en cada idioma: la app pone el del idioma elegido y, si no lo hay, el otro. La voz y los subtítulos,
que van en la imagen, son en inglés o, con `"lang": "es"` en su `project.json`, en español. La voz es de
[Kokoro](https://huggingface.co/hexgrad/Kokoro-82M): Bella (`af_bella`) en inglés y una mezcla de Alex y Nicola
(`em_alex,im_nicola`) en español. Es gratis, se genera en el propio ordenador y su licencia (Apache 2.0) permite
publicarla. `"say"`, en `project.json`, dice cómo escribirle las palabras que lee mal (`{"Claude": "Clod"}`). Si
cambia el guion o la voz, al volver a renderizar todo se ajusta. Los clips no van dentro de la app: la web y el
móvil los bajan de donde estén.

Las pistas y las trampas se ponen al final de la animación: `tip(desde, hasta)` enciende la bombilla y
`trap(desde, salta, hasta)` abre el cepo con la respuesta tentadora y lo cierra cuando se explica el fallo. Cada una
lleva su sonido, que hace [videos/lib/sfx.mjs](videos/lib/sfx.mjs), y las de cada clip se cuentan solas arriba.

### Dónde se guardan

Mientras `STORE` esté vacío en [src/videos.ts](src/videos.ts), se publican con la web, desde `public/videos`. Para
pasarlos a Supabase Storage y que no engorden el repo:

1. Pegar [supabase/videos.sql](supabase/videos.sql) en el SQL Editor del proyecto: crea un bucket público para MP4.
2. Crear una clave secreta en el panel (Settings → API Keys) y un `.env.videos.local`, que git ignora, con
   `SUPABASE_URL=https://<proyecto>.supabase.co` y `SUPABASE_SECRET_KEY=sb_secret_…`.
3. `node --env-file=.env.videos.local videos/upload.mjs`: los sube, comprueba que se pueden ver y da el valor de `STORE`.
4. Poner ese valor en `STORE`, probarlo, y entonces quitar los MP4 de git y añadir `public/videos/` al `.gitignore`.

Para un clip nuevo o cambiado: renderizarlo, poner su línea en `src/videos.ts` y volver a lanzar el paso 3. Las
versiones viejas no se borran solas, porque las apps sin actualizar las siguen pidiendo.

Cuánto cabe en el plan gratuito: 1 GB de archivos, de sobra para las 30 lecciones (unos 300 MB), y 10 GB de
descargas al mes (5 con caché y 5 sin ella), unas 30 personas viendo las 30 lecciones en el mejor caso. Ese límite
es de toda la organización de Supabase: en el mismo proyecto que la sincronización, si los vídeos lo agotan también
puede dejar de ir la sincronización. Conviene mirar el consumo y, si crece, pasar al plan Pro (250 GB de cada) o
llevarlos a otro sitio: basta con cambiar `STORE`. En un proyecto gratuito solo para vídeos no se comparte el límite
si está en otra organización, pero Supabase pausa los proyectos con poca actividad en la base de datos.

## Sincronizar móvil y PC

Como WhatsApp Web: en el PC se abre la versión web, **https://llicklair.github.io/cca-quest/**, y en
ajustes → sincronizar → vincular un móvil enseña un QR; el móvil lo escanea (o se teclea el código) y
desde entonces los dos comparten el progreso. Sincroniza al abrir la app, al volver a ella, cada 15 s
y a los 3 s de cada cambio. Se junta pregunta a pregunta, así que no se pierde nada aunque se estudie
en los dos sin conexión (la XP se queda con la mayor de las dos); los avisos son de cada dispositivo.
Borrar el progreso también desvincula ese dispositivo, para que no vuelva al sincronizar.

Cada persona tiene su propio canal con una clave aleatoria de 128 bits que solo conocen sus
dispositivos: sin cuentas, y no se pueden listar canales. La lógica está en [src/sync.ts](src/sync.ts)
y [src/merge.ts](src/merge.ts).

El servidor es un proyecto gratuito de Supabase con [supabase/sync.sql](supabase/sync.sql) pegado en
el SQL Editor: una tabla con RLS y sin políticas, a la que solo se llega con tres funciones RPC que
piden la clave exacta. La URL y la clave publicable están en [src/sync.ts](src/sync.ts): están
hechas para ir dentro de apps públicas. Un proyecto gratuito se pausa tras 7 días sin uso; se
reactiva desde el panel de Supabase sin perder datos.

Para probar con otro servidor, `.env.local` (no se sube) cambia los dos valores. `npm run sync-server`
imita las funciones de Supabase en local, en el puerto 8787:

```bash
EXPO_PUBLIC_SYNC_URL=http://localhost:8787
```

Una APK de prueba con otro servidor se lanza a mano con los parámetros `sync_url` y `sync_key` del
workflow de la APK; así no se publica release.

## Quiz en grupo

Para las sesiones de estudio en llamada. Quien presenta abre `$ cca-quest live` → presentar en la
pantalla que comparte (mejor la web en el PC), elige preguntas (nivel examen o banco base), cuántas
(5, 10 o 15) y el tiempo de cada una (60–240 s). Sale un código de sala de 5 letras y un QR que abre
la web con `?quiz=CÓDIGO`; cada jugador entra desde el móvil con su nombre, en la app o en la web.

- Todos ven la misma pregunta con las opciones en el mismo orden, así que "la B" es la B para todos.
  Cada uno la lee en su idioma.
- Puntos como en Kahoot!: 1000 por acertar al instante, 500 en el último segundo y 0 al fallar. Quien presenta puede
  quitar la rapidez ("rapidez puntúa: no"), y entonces cada acierto vale 750.
- Cada uno elige su respuesta y corrige el presentador cuando quiere: hasta entonces nadie ve la buena.
  El botón de corregir se resalta cuando han contestado todos los conectados o se acaba el tiempo, que
  solo cierra las respuestas. Al corregir se ve cuántos eligieron cada opción, el porqué de cada una y
  la clasificación; el presentador pasa a la siguiente cuando acaba la discusión. En el móvil, cada
  jugador ve la clasificación entera al corregir y mientras espera en cada pregunta.
- Quien recarga la página o se cae vuelve a entrar con sus puntos.
- Sin "pregúntale a Claude", ni siquiera al corregir: el porqué se discute en la llamada.
- Al acabar, cada jugador gana XP en su progreso: la de una ronda por cada respuesta, más 30, 20 o
  10 por el podio. No toca las preguntas ni la racha.
- El presentador juega por defecto ("yo juego", se puede quitar): contesta en su pantalla (en la
  llamada se ve lo que elige) con un id propio, así que aunque entre también desde su móvil vinculado
  son dos jugadores. En la XP y en la clasificación solo cuenta su mejor puesto.
- Cada partida se suma a la clasificación del quiz (puntos, partidas y victorias), al final del
  inicio. La escribe el presentador al acabar, y la vuelve a leer para comprobar que quedó.

Va por Supabase Realtime en el mismo proyecto que la sincronización (broadcast para los mensajes y
presence para saber quién está), sin tablas: la partida vive en la pantalla del presentador. La
lógica está en [src/live.ts](src/live.ts), el canal en [src/room.ts](src/room.ts) y las pantallas en
[src/screens/live.tsx](src/screens/live.tsx).

## Clasificación

Al final de la pantalla de inicio (`play`) se ve, de quien se une, nombre, nivel, XP, racha, preparación y preguntas vistas
(nada de preguntas concretas ni respuestas), y debajo la clasificación del quiz en grupo. Unirse es
opcional y se puede ocultar en cualquier momento. Se refresca cada 15 s mientras estás en el
inicio, y tu fila se publica unos segundos después de cada cambio de tu progreso.

El perfil (id, nombre y si sales) va dentro del progreso, así que viaja con la sincronización y el
móvil y el PC vinculados cuentan como una sola persona. Es el mismo con el que juegas al quiz.

Las dos clasificaciones son documentos en claves fijas del almacén de sync.sql (que solo acepta claves
`c-<32 hex>`), sin tocar el SQL. Cada uno escribe solo su fila; si dos escriben a la vez y una se
pierde, quien la perdió la vuelve a poner al comprobarla. Como las claves son públicas igual que la
app, todo lo que se lee pasa por un lector que descarta lo que no tenga la forma esperada. La lógica
está en [src/rank.ts](src/rank.ts) y los paneles en [src/screens/rank.tsx](src/screens/rank.tsx).

## Web

La compila y publica GitHub Actions en GitHub Pages en cada push a `main`
([.github/workflows/web.yml](.github/workflows/web.yml)). `experiments.baseUrl` en `app.json` hace
que los recursos se pidan bajo `/cca-quest/`.

### Contra las trampas

Para que no se pueda pasar una pregunta a una IA, en la web:

- **No se copia el texto**: no se puede seleccionar, copiar ni cortar, no sale el menú del botón
  derecho y al imprimir (o guardar como PDF) sale en blanco. Los campos de texto sí, para poder
  escribir y pegar el código de sala. Como así tampoco lo puede leer en voz alta una herramienta de fuera que
  necesite seleccionarlo, [lo lee la app](#lectura-y-accesibilidad).
- **Capturas**: una web no puede impedirlas, pero sí tapar la pregunta antes. Mientras hay una pregunta
  sin contestar (una ronda, un simulacro sin entregar o el quiz en grupo en el móvil del jugador) la
  pantalla se pone en negro si la ventana pierde el foco (la herramienta de recortes, otra ventana),
  mientras se pulsa Win/Cmd (por donde empiezan Win+Shift+S y Cmd+Shift+3/4/5) y, tras un atajo de
  captura (Impr Pant, Win/Cmd+Shift, Ctrl+Shift+S de Edge y Firefox), hasta que se toca. Con Impr Pant
  además se vacía el portapapeles. La pantalla del presentador no se tapa: es la que se comparte.

No para una foto con otro móvil ni las capturas del propio móvil, y las respuestas están en el código,
que es público: es un freno, no un candado. La lógica está en [src/guard.ts](src/guard.ts) y la
pantalla negra en [src/shield.tsx](src/shield.tsx).

## Generar el APK

Lo compila GitHub Actions en cada push a `main` ([.github/workflows/apk.yml](.github/workflows/apk.yml)),
sin cuenta de Expo ni Android Studio, y lo publica como release `build-N`. El enlace
<https://github.com/Llicklair/cca-quest/releases/latest/download/CCAQuest.apk> lleva siempre al último;
la web lo enseña en ajustes → app android, con un QR para abrirlo en el móvil (en el navegador de un
Android sale solo el botón). Desde la terminal:

```bash
npm run apk          # descarga el APK de la última compilación a dist/
```

Se instala abriendo el `.apk` en el móvil (permitir "instalar apps de origen desconocido") y aceptando
las notificaciones la primera vez. Las versiones nuevas se instalan encima y conservan el progreso.

## iPhone (TestFlight)

En iPhone no se puede instalar desde un archivo: va por TestFlight, con la cuenta de Apple Developer
de la empresa (bundle ID `com.theagilemonkeys.ccaquest`). Lo compila GitHub Actions en un runner de
macOS en cada push a `main` ([.github/workflows/ios.yml](.github/workflows/ios.yml)), sin Mac ni cuenta
de Expo: `expo prebuild`, firma manual del target de la app y subida a TestFlight con la clave de la
API de App Store Connect. El número de build es el de la ejecución del workflow.

Usa estos secretos del repo, creados con la clave de API: `ASC_KEY_P8`, `ASC_KEY_ID` y `ASC_ISSUER_ID`
(la clave), y `IOS_DIST_P12`, `IOS_DIST_P12_PASSWORD` e `IOS_PROFILE` (el certificado "Apple
Distribution" y el perfil "CCA Quest App Store", que caducan en octubre de 2027). Se reparte con un
grupo externo de TestFlight con enlace público; Apple revisa la primera build de cada versión, y las
builds caducan a los 90 días.

En iPhone no aparece el aviso de versión nueva: eso es del APK de Android, y allí actualiza TestFlight.
El icono de iOS es `assets/icon-ios.png`, el mismo sin canal alfa, porque Apple no acepta transparencia.
