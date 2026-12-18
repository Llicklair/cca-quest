# 5.4 · Apúntalo

Una exploración larga de un sistema de pagos en la que Claude acaba hablando de patrones típicos. Todo sale de la lección 5.4
de `src/lessons.ts`.

## Script

**1 · La capa genérica**
{#hook}Llevas horas explorando con Claude un sistema de pagos enorme. {#found}Hace una hora encontró la clase que procesa los reembolsos. {#now}Ahora le preguntas por ella, {#generic}y te habla de una capa de servicios genérica, {#typical}de patrones típicos.

**2 · Contexto lleno**
{#why}La conversación está llena de salidas larguísimas. {#fade}Lo que encontró al principio se ha ido difuminando.

{#hint}Que explore otro, y apunta lo que encuentras.

**3 · La libreta**
{#right}Así que guardas los hallazgos clave en un fichero: un scratchpad. {#compact}Con barra compact, vacías la conversación. {#sub}Y las preguntas concretas las mandas a un subagente: {#trace}traza las dependencias de los reembolsos. {#back}Él lo revuelve todo, y solo te trae el resumen.

{#phase}Al pasar de fase, el resumen va en el contexto de los subagentes nuevos. {#crash}Y si algo se cae, cada agente ha dejado su estado en un sitio conocido: {#resume}se retoma desde ahí.

**4 · La pista**
{#tip}Una pista para el examen. {#q}¿Respuestas genéricas al final de una sesión larga? {#ans}El contexto se ha degradado.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Toda la exploración en la conversación principal? {#x1}Se llena, y las respuestas se vuelven genéricas.

{#t2}¿La siguiente fase, sin el resumen de la anterior? {#x2}Empieza a ciegas, y repite trabajo.

{#t3}¿La conversación como único registro? {#x3}Si se cae, vuelves a empezar.

**6 · La libreta**
{#final}Así que no te fíes de la memoria. {#last}Apúntalo.
