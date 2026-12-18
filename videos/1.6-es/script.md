# 1.6 · Estrategias de descomposición de tareas

La atención es una lámpara: si la abres mucho, la luz se vuelve tenue. Pasos fijos cuando conoces las habitaciones,
una puerta cada vez cuando no. Todo sale de la lección 1.6 de `src/lessons.ts`; los personajes son inventados.

## Script

**1 · Catorce habitaciones**
{#hook}Han cambiado catorce archivos, y tu agente tiene que revisarlos todos. {#once}Así que intenta mirarlos todos a la vez.

{#first}Los primeros se miran bien. {#dim}Luego la luz ya no da para más, {#bug}y un fallo se cuela sin que nadie lo vea.

{#same}Peor aún: el mismo código está genial en una habitación, {#bad}y fatal en la siguiente.

**2 · La lámpara**
{#lamp}La atención es como una lámpara. {#narrow}Con el haz estrecho, lo ves todo. {#wide}Ábrelo mucho, y todo se vuelve tenue.

{#window}¿Una ventana de contexto más grande? Eso solo es una habitación más grande. {#still}La lámpara sigue siendo la misma. {#hint}No olvides esa lámpara.

**3 · Habitación por habitación**
{#chain}Así que ve habitación por habitación. {#one}Un archivo, una pasada, toda la luz. {#found}Ahora el fallo no tiene dónde esconderse.

{#cross}Luego da un último paseo, solo para ver cómo se conectan las habitaciones. {#pc}Eso es prompt chaining: pasos fijos, para trabajo que puedes predecir.

**4 · Sin mapa**
{#maze}¿Y si nadie conoce las habitaciones? {#legacy}"Añade tests a este código antiguo." {#nomap}No hay lista.

{#explore}Así que iluminas una habitación, {#doors}ves adónde dan sus puertas, {#next}y solo entonces eliges la siguiente. {#dyn}Eso es descomposición dinámica: el plan crece con lo que encuentras.

**5 · La pista**
{#tip}Una pista para el examen. {#list}¿Puedes enumerar los pasos antes de empezar? Encadénalos. {#found2}¿Los descubrirás por el camino? Deja que el plan crezca.

**6 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t0}¿Escribir el plan entero antes de abrir la primera puerta? {#x0}No puedes planificar habitaciones que no has visto.

{#t1}¿Revisarlo tres veces, y quedarte solo con lo que digan dos revisiones? {#x1}El fallo tímido, el que solo pilló una revisión, se escapa.

{#final}Entonces, ¿conoces las habitaciones? Sigue la cadena. {#last}Si no, deja que cada puerta te enseñe la siguiente.
