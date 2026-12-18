# 3.6 · Nobody is going to answer

A Claude left waiting all night on the integration server. Every fact comes from lesson 3.6 in `src/lessons.ts`.

## Script

**1 · Waiting**
{#hook}At night, CI launches Claude to review a change. {#ask}Claude asks a question, {#wait}and sits there waiting for an answer. {#nobody}But nobody is there. {#morning}In the morning, it's still waiting.

**2 · Nobody is going to answer**
{#why}It was launched like in your terminal: waiting for someone to type. {#p}With dash p, it reads the task, writes the result, and exits.

{#hint}In CI, nobody is going to answer.

**3 · The same on every machine**
{#bare}With the bare option, it loads nothing on its own: {#same}every machine starts the same. {#rules}You pass in the review rules yourself, added to the usual prompt. {#json}And you ask for the result in JSON, with a schema: {#cards}so each finding becomes a comment, in its place.

{#fresh}And let a different session review it, not the one that wrote the code. {#prev}With the earlier findings, so it doesn't repeat itself.

**4 · The tip**
{#tip}Here's a tip for the exam. {#pflag}Dash p, so it doesn't wait. {#bflag}Bare, so they all start the same. {#both}They're not the same thing: in CI you use both.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Make up an option so it doesn't ask? {#x1}It doesn't exist. The real one is dash p.

{#t2}Replace the whole system prompt, just to add your rules? {#x2}You lose the usual one. Append them.

{#t3}Review again, without the earlier findings? {#x3}The comments come out twice.

**6 · No waiting**
{#final}So, in CI, {#last}don't let Claude wait for anyone.
