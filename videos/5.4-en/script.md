# 5.4 · Write it down

A narrated story: a long exploration of a payments system where Claude ends up talking about typical patterns. Every fact comes from lesson 5.4 in `src/lessons.ts`.

## Script

**1 · The generic layer**
{#hook}You've spent hours exploring a huge payments system with Claude. {#found}An hour ago it found the class that processes refunds. {#now}Now you ask about it, {#generic}and it talks about a generic service layer, {#typical}about typical patterns.

**2 · A full context**
{#why}The conversation is full of very long outputs. {#fade}What it found at the start has been fading away.

{#hint}Let someone else explore, and write down what you find.

**3 · The notebook**
{#right}So you save the key findings in a file: a scratchpad. {#compact}With slash compact, you empty the conversation. {#sub}And the focused questions go to a subagent: {#trace}trace the refund dependencies. {#back}It digs through everything, and brings back only the summary.

{#phase}When you move to the next phase, the summary goes into the new subagents' context. {#crash}And if something crashes, each agent has left its state in a known place: {#resume}you pick up from there.

**4 · The tip**
{#tip}Here's a tip for the exam. {#q}Generic answers at the end of a long session? {#ans}The context has degraded.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}All the exploration in the main conversation? {#x1}It fills up, and the answers turn generic.

{#t2}The next phase, without the summary of the last one? {#x2}It starts blind, and repeats work.

{#t3}The conversation as your only record? {#x3}If it crashes, you start over.

**6 · The notebook**
{#final}So don't trust memory. {#last}Write it down.
