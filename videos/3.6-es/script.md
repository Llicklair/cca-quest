# 3.6 · Nadie va a contestar

Un Claude que se queda esperando toda la noche en el servidor de integración. Todo sale de la lección 3.6 de `src/lessons.ts`.

## Script

**1 · Esperando**
{#hook}Por la noche, el CI lanza a Claude para revisar un cambio. {#ask}Claude pregunta algo, {#wait}y se queda esperando una respuesta. {#nobody}Pero allí no hay nadie. {#morning}Por la mañana, sigue esperando.

**2 · Nadie va a contestar**
{#why}Lo han lanzado como en tu terminal: esperando a que alguien escriba. {#p}Con guion p, lee la tarea, escribe el resultado, y termina.

{#hint}En el CI, nadie va a contestar.

**3 · Igual en todas las máquinas**
{#bare}Con la opción bare, no carga nada por su cuenta: {#same}todas las máquinas empiezan igual. {#rules}Las reglas de revisión se las pasas tú, añadidas al prompt de siempre. {#json}Y pides el resultado en JSON, con un esquema: {#cards}así cada hallazgo es un comentario, en su sitio.

{#fresh}Y que revise otra sesión, no la que escribió el código. {#prev}Con los hallazgos de antes, para no repetirse.

**4 · La pista**
{#tip}Una pista para el examen. {#pflag}Guion p, para que no espere. {#bflag}Bare, para que todas empiecen igual. {#both}No son lo mismo: en el CI se usan los dos.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Inventar una opción para que no pregunte? {#x1}No existe. La de verdad es guion p.

{#t2}¿Cambiar todo el prompt de sistema, solo para añadir tus reglas? {#x2}Pierdes el de siempre. Añádelas.

{#t3}¿Revisar otra vez, sin los hallazgos de antes? {#x3}Los comentarios salen repetidos.

**6 · Sin esperar**
{#final}Así que, en el CI, {#last}que Claude no espere a nadie.
