# 4.3 · Un formulario con huecos

Una factura en JSON a la que un día le falta una coma. El formulario es una herramienta con un JSON schema; los huecos, los
campos opcionales. Todo sale de la lección 4.3 de `src/lessons.ts`.

## Script

**1 · La coma**
{#hook}Le pides a Claude los datos de una factura, en JSON. {#works}Casi siempre funciona. {#comma}Hasta que un día falta una coma, {#crash}y tu programa se rompe.

**2 · Un formulario**
{#why}El texto libre puede salir de cualquier forma. {#form}Así que le das un formulario: una herramienta, con un esquema JSON. {#block}Claude la rellena, y tú lees los datos del bloque tool use. {#nocomma}Se acabaron las comas perdidas.

{#hint}Un formulario no pierde comas. Pero puede inventar.

**3 · Huecos para lo que falta**
{#right}Llega un contrato sin fecha de vencimiento. {#req}El campo es obligatorio, {#fake}así que se la inventa. {#null}Hazlo opcional, y vuelve vacío, en vez de inventado.

{#other}Y si las categorías van a crecer, añade otro, con un detalle.

**4 · La pista**
{#tip}Una pista para el examen. {#auto}Con tool choice auto, puede contestar con texto. {#any}Con any, tiene que usar alguna herramienta: {#mix}ideal si no sabes qué documento llega.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Todos los campos obligatorios? {#x1}Si falta el dato, se lo inventa.

{#t2}¿Dejar tool choice en auto, y esperar un formulario? {#x2}Puede llegarte texto.

{#t3}¿El JSON es válido, así que los datos están bien? {#x3}Arregla las comas, no las sumas.

**6 · El formulario**
{#final}Así que dale un formulario, {#last}con huecos para lo que no está.
