# 4.4 · Dile qué ha fallado

Una factura cuyas líneas suman 940 y cuyo total dice 1.000. Todo sale de la lección 4.4 de `src/lessons.ts`.

## Script

**1 · No cuadra**
{#hook}Claude saca los datos de una factura. {#lines}Las líneas suman novecientos cuarenta. {#total}El total dice mil. {#fail}La validación falla. {#retry}Lo vuelves a intentar. {#same}Mismo resultado. {#again}Y otra vez.

**2 · A ciegas**
{#why}Cada reintento le llega igual que el primero. {#blind}No sabe qué ha fallado.

{#hint}Reintenta con el error, no a ciegas.

**3 · Con el error**
{#right}Así que le mandas la factura, lo que sacó, y el error exacto: {#err}las líneas suman novecientos cuarenta, y el total dice mil. {#fix}Encuentra la línea que había leído mal, y ahora cuadra.

{#next}En la siguiente, el importe que falta solo está en un contrato que no le diste. {#stop}Ahí, reintentar no sirve: el dato no está. {#flag}Marcas el conflicto, y pasa a revisión.

**4 · La pista**
{#tip}Una pista para el examen. {#both}Saca el total calculado junto al indicado, {#cmp}y compáralos en tu código.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Reintentar con el mismo prompt? {#x1}No sabe qué corregir.

{#t2}¿Seguir reintentando un dato que no está en la fuente? {#x2}Ningún reintento lo crea. A revisión.

{#t3}¿Fiarte del total, porque cumple el esquema? {#x3}Compara el calculado con el indicado.

**6 · El error**
{#final}Así que no reintentes a ciegas. {#last}Dile qué ha fallado.
