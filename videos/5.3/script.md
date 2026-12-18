# 5.3 · Qué falló, y qué tienes

Un subagente cuya búsqueda se cuelga y que devuelve una lista vacía como si nada. Todo sale de la lección 5.3 de
`src/lessons.ts`.

## Script

**1 · Nada que contar**
{#hook}Un coordinador reparte una investigación entre varios subagentes. {#web}Uno busca en la web. {#hang}Su búsqueda se queda colgada. {#empty}Y devuelve una lista vacía, como si todo hubiera ido bien. {#report}El informe final dice: no hay nada sobre el tema.

**2 · Vacío no es fallo**
{#why}Pero no es que no hubiera nada. {#fail}Es que la búsqueda falló, {#hide}y el coordinador nunca lo supo.

{#hint}Un fallo no es una lista vacía.

**3 · Qué falló, y qué tienes**
{#right}Así que el subagente reintenta él solo lo pasajero. {#cant}Y lo que no puede arreglar, lo cuenta: {#type}qué tipo de fallo, {#query}qué buscó, {#partial}los tres resultados que sí encontró, {#alt}y una búsqueda más acotada.

{#coord}El coordinador la prueba. {#gap}Y si también falla, el informe marca el hueco.

**4 · La pista**
{#tip}Una pista para el examen. {#to}Un timeout se reintenta. {#none}Cero coincidencias en una búsqueda correcta es una respuesta.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Capturar el fallo, y devolver una lista vacía como éxito? {#x1}Escondes el error, y nadie puede recuperarse.

{#t2}¿Que el fallo de un subagente tumbe toda la investigación? {#x2}Con lo parcial, aún se puede seguir.

{#t3}¿Reintentar una búsqueda que no encontró nada? {#x3}Cero resultados también es una respuesta.

**6 · Qué tienes**
{#final}Así que, cuando algo falle, {#last}cuenta qué falló, y qué tienes.
