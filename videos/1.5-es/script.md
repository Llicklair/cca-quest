# 1.5 · Hooks del Agent SDK: interceptar y normalizar

Dos guardias en la puerta de Claude: un hook ordena lo que entra y otro para lo que no debe salir. Todo sale de la
lección 1.5 de `src/lessons.ts`; los personajes son inventados.

## Script

**1 · Tres idiomas**
{#hook}El paquete de Ana llega tarde, y Claude tiene que averiguar por qué. {#tools}Responden tres herramientas.

{#unix}Una manda un número gigante. {#iso}Otra manda una fecha llena de guiones. {#code}Y otra solo dice: estado tres.

{#guess}Así que Claude tiene que adivinar. {#wrong}Y hoy, se equivoca.

**2 · El guardia de entrada**
{#post}Así que pones un guardia en la puerta: un hook PostToolUse.

{#catch}Atrapa cada resultado antes de que Claude lo vea, {#press}y les da a todos la misma forma. {#clean}Ahora a Claude no le queda nada que adivinar. {#hint}Recuerda: este guardia trabaja a la entrada.

**3 · El guardia de salida**
{#second}Hay un segundo guardia, a la salida. {#big}Claude pide un reembolso de novecientos dólares. {#limit}Tu límite es de quinientos.

{#stop}El guardia lee la llamada antes de que se ejecute, y la bloquea. {#turn}Pero no deja a Ana esperando ante una puerta cerrada. {#human}Le pasa el caso a una persona.

**4 · La pista**
{#tip}Una pista para el examen. {#in}Para limpiar lo que vuelve, usa PostToolUse. {#out}Para parar una llamada, atrápala antes de que se ejecute.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Escribir el límite en el prompt? {#x1}Algún día, Claude se lo saltará.

{#t2}¿Dejar que Claude interprete las fechas? {#x2}Algún día, volverá a equivocarse.

{#t3}¿Bloquear el reembolso, y ya está? {#x3}Entonces el caso muere en la puerta.

**6 · El guardia**
{#final}Un prompt pide por favor. {#last}Un hook se asegura.
