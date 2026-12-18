# 5.5 · La media engaña

Un 97 % de aciertos que esconde un 71 % en las facturas rectificativas. Todo sale de la lección 5.5 de `src/lessons.ts`.

## Script

**1 · Un noventa y siete**
{#hook}Tu programa saca los datos de las facturas. {#score}Acierta el noventa y siete por ciento. {#team}Y el equipo quiere quitar la revisión humana.

**2 · Por partes**
{#why}Pero esa cifra es una media. {#split}La separas por tipo de documento: {#ok}las facturas normales, bien. {#bad}Las rectificativas, en el importe total, solo un setenta y uno.

{#hint}Antes de quitar la revisión, mira cada parte.

**3 · Dónde mirar**
{#right}Así que mantienes la revisión en las rectificativas. {#conf}El modelo da una confianza para cada campo, {#cal}y la calibras con facturas ya revisadas, antes de fijar umbrales.

{#low}Lo dudoso, o lo contradictorio, va a una persona. {#sample}Y de lo seguro, sigues revisando una muestra al azar, de cada tipo, para ver errores nuevos.

**4 · La pista**
{#tip}Una pista para el examen. {#q}¿Una precisión global alta? {#ans}Puede esconder un tipo de documento, o un campo, que falla.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Automatizar porque la media es alta? {#x1}Detrás de la media, una parte puede estar fallando.

{#t2}¿Usar la confianza del modelo tal como sale? {#x2}Primero, calíbrala con datos revisados.

{#t3}¿Dejar de revisar lo que sale con confianza alta? {#x3}Sin una muestra, los errores nuevos pasan sin que nadie los vea.

**6 · Cada parte**
{#final}Así que no te fíes de la media. {#last}Mira cada parte.
