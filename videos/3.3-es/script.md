# 3.3 · La norma que sigue al fichero

Los tests están repartidos por todo el repo y cada carpeta tiene su cartel. Los carteles son `CLAUDE.md` de carpeta; la norma
que sigue al fichero, `.claude/rules/testing.md` con `paths`. Todo sale de la lección 3.3 de `src/lessons.ts`.

## Script

**1 · Veinte carteles**
{#hook}En tu repositorio, los tests viven junto a su código, {#every}en todas las carpetas. {#rules}Y todos deben seguir las mismas normas. {#sign}Así que pones un cartel en cada carpeta. {#many}Veinte carteles. {#stale}Y al mes, cada uno dice una cosa distinta.

**2 · Atado a una carpeta**
{#why}El CLAUDE.md de una carpeta solo vale para esa carpeta. {#spread}Pero tus tests están repartidos por todo el repo.

{#hint}Que la norma siga al fichero, no a la carpeta.

**3 · Una sola norma**
{#right}Así que escribes una sola norma, {#paths}y en su cabecera pones un patrón: cualquier fichero que acabe en punto test. {#walk}Claude abre un componente, y no se carga nada. {#open}Abre un test, en cualquier carpeta, {#load}y la norma se carga sola. {#cheap}Menos contexto, y nadie tiene que acordarse de llamarla.

**4 · La pista**
{#tip}Una pista para el examen. {#type}¿Una norma para un tipo de fichero, repartido por todo el repo? {#ans}Una regla con paths.

**5 · Las trampas**
{#traps}Y ahora, las trampas. {#dare}A ver si las ves antes de que salten.

{#t1}¿Un CLAUDE.md en cada carpeta? {#x1}Veinte copias que mantener.

{#t2}¿Todo en el CLAUDE.md principal, por secciones? {#x2}Claude tiene que adivinar cuál le toca.

{#t3}¿Un skill con las normas de los tests? {#x3}Hay que llamarlo. Y alguien se olvidará.

**6 · La norma**
{#final}Así que no pongas un cartel en cada carpeta. {#last}Pon una norma que siga al fichero.
