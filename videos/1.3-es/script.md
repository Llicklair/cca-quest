# 1.3 · Lanzar subagentes y pasarles contexto

Un detective se despierta con la carpeta vacía: un subagente solo sabe lo que dice su prompt. Todo sale de la
lección 1.3 de `src/lessons.ts`; los personajes son inventados.

## Script

**1 · La carpeta vacía**
{#hook}Dos agentes detectives trabajan toda la noche en tu caso. {#clues}Encuentran todas las pistas.

{#writer}Por la mañana, un tercer agente se despierta para escribir el informe. {#folder}Abre su carpeta. {#empty}Y la carpeta está vacía.

{#invent}Así que se inventa algo.

**2 · Sin memoria**
{#why}¿Qué ha pasado? {#memory}Un subagente se despierta sin memoria. {#glass}No ve lo que encontraron los otros, y no hereda nada de su jefe.

{#prompt}Solo sabe lo que pones en su prompt. {#hint}Quédate con eso.

**3 · La carpeta llena**
{#right}Ahora, bien hecho. {#key}Primero, el jefe necesita la llave que despierta a los ayudantes: la herramienta Task, {#allowed}en su lista de allowedTools.

{#both}Despierta a los dos detectives a la vez, con dos llamadas a Task en una sola respuesta, {#parallel}así que trabajan uno al lado del otro.

{#tags}Cada pista vuelve con una etiqueta: de qué fuente, qué documento, qué página. {#fill}Y cada pista entra en la carpeta del escritor.

{#report}Esta vez, el informe puede demostrar cada palabra.

**4 · La pista**
{#tip}Una pista para el examen. Hazte dos preguntas. {#q1}¿Puede el jefe usar la herramienta Task? {#q2}¿Y lleva el prompt todo lo que el ayudante necesita?

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Despertar a un ayudante por turno? {#x1}Entonces esperan en fila, uno detrás de otro.

{#t2}¿Quitar las etiquetas? {#x2}Ahora nadie sabe de dónde salió cada pista.

{#t3}¿Dictarles cada paso? {#x3}Dales la meta, y deja que encuentren el camino.

**6 · La carpeta**
{#final}Así que, antes de despertar a un ayudante, mira dentro de su carpeta. {#last}Si no está ahí dentro, el ayudante no lo sabe.
