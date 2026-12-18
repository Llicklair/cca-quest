# 1.1 · Bucles agénticos guiados por stop_reason

Una historia narrada: el reembolso de Ana. `stop_reason` es una bandera que Claude levanta junto a sus palabras; el agente
que solo oye las palabras se va antes de tiempo. Todo sale de la lección 1.1 de `src/lessons.ts`; Ana es inventada.

## Script

**1 · El reembolso**
{#hook}Ana lleva una semana esperando su reembolso. {#ask}Así que le pregunta a tu agente de soporte dónde está.

{#said}¡Listo!, le dice. Tu reembolso está enviado. {#smile}Ana sonríe.

{#empty}Pero el dinero nunca salió de la caja fuerte.

**2 · Rebobina**
{#rewind}Rebobinemos. {#claude}Tu agente le preguntó a Claude qué hacer, {#two}y Claude le devolvió dos cosas: {#words}una frase amable, {#flag}y una bandera que decía tool_use. {#hint}No pierdas de vista esa bandera.

{#meaning}Esa bandera significa: no he terminado, ejecuta esta herramienta por mí.

{#ignored}Tu código oyó la frase, nunca miró la bandera, {#left}y se fue.

**3 · Bien hecho**
{#loop}Ahora, bien hecho. {#carry}Tu agente le lleva la conversación a Claude. {#raise}Claude levanta la bandera: tool_use.

{#run}Así que el agente va a la caja fuerte, y ejecuta la herramienta del reembolso. {#bring}Luego le trae el resultado, {#sees}porque Claude solo puede razonar sobre lo que ve.

{#round}Y vuelta a empezar, {#green}hasta que la bandera cambia a end_turn. {#now}Solo entonces ha terminado el trabajo.

**4 · La pista**
{#tip}Una pista para el examen. {#both}Claude puede hablar y pedir una herramienta a la vez, {#never}así que las palabras, por sí solas, nunca significan que haya terminado.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Esperar a oír la palabra listo? {#x1}Así es como Ana perdió su reembolso.

{#t2}¿Parar después de diez vueltas? {#x2}Es una buena red de seguridad, pero puede cortar el trabajo a la mitad.

{#t3}¿Darle a Claude más max_tokens? {#x3}Te da un discurso más largo, y el dinero sigue sin moverse.

**6 · La bandera**
{#final}Así que, cuando un agente te diga que ha terminado, {#dont}no te fíes de las palabras. {#last}Mira la bandera. {#name}stop_reason.
