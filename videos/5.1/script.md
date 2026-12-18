# 5.1 · Los números, aparte

Un agente de soporte que promete 89 $ y, tras resumir la conversación, se olvida. El bloque de hechos son los case facts.
Todo sale de la lección 5.1 de `src/lessons.ts`.

## Script

**1 · El reembolso olvidado**
{#hook}Tu agente de soporte lleva tres problemas en una misma conversación. {#promise}En el turno cinco, promete un reembolso de ochenta y nueve dólares. {#long}La charla sigue. {#sum}Para ahorrar espacio, la resume. {#vague}Y el reembolso se convierte en: algo de dinero, pronto. {#forgot}En el turno cuarenta, ya ni se acuerda.

**2 · Los resúmenes difuminan**
{#why}Un resumen guarda la idea, {#lose}pero pierde los números, las fechas, y lo que esperaba el cliente.

{#hint}Los datos exactos, fuera del resumen.

**3 · El bloque de los hechos**
{#right}Así que guardas un bloque de hechos, aparte, {#each}con una entrada por problema: pedido, importe, fecha y estado. {#every}Y va en cada mensaje, sin resumir.

{#tools}Las consultas de pedidos traen cuarenta campos. {#trim}Te quedas con los cinco que importan. {#top}Y lo importante, al principio, con títulos: en una entrada larga, el centro se pierde.

**4 · La pista**
{#tip}Una pista para el examen. {#hist}Cada petición a la API lleva la conversación entera, {#facts}y el bloque de hechos, delante.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Fiarte del resumen para guardar importes y fechas? {#x1}Ochenta y nueve dólares acaban en: algo, pronto.

{#t2}¿Meter la respuesta entera, con sus cuarenta campos? {#x2}Lo que sobra desplaza lo que importa.

{#t3}¿Mandar a la API solo el último mensaje? {#x3}Sin la conversación entera, pierde el hilo.

**6 · Los hechos**
{#final}Así que los números, {#last}que no pasen por el resumen.
