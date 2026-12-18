# 1.1 · Agentic loops driven by `stop_reason`

A narrated story: Ana's refund. `stop_reason` is a flag Claude raises next to its words; the agent that only hears
the words walks away too early. Every fact comes from lesson 1.1 in `src/lessons.ts`.

## Script

**1 · The refund**
{#hook}Ana has been waiting a week for her refund. {#ask}So she asks your support agent where it is.

{#said}"All done!" it says. "Your refund is sent." {#smile}Ana smiles.

{#empty}But the money never left the vault.

**2 · Rewind**
{#rewind}Let's rewind. {#claude}Your agent asked Claude what to do, {#two}and Claude sent back two things: {#words}a friendly sentence, {#flag}and a flag that said tool_use. {#hint}Keep an eye on that flag.

{#meaning}That flag means: I'm not finished, run this tool for me.

{#ignored}Your code heard the sentence, never looked at the flag, {#left}and walked away.

**3 · The job done right**
{#loop}Now watch it done right. {#carry}Your agent carries the conversation to Claude. {#raise}Claude raises the flag: tool_use.

{#run}So the agent goes to the vault, and runs the refund tool. {#bring}Then it brings the result back, {#sees}because Claude can only reason about what it can see.

{#round}And around it goes, {#green}until the flag changes to end_turn. {#now}Only now is the job finished.

**4 · The tip**
{#tip}Here's a tip for the exam. {#both}Claude can talk and ask for a tool in the same breath, {#never}so words alone never mean it has finished.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Listen for the word “done”? {#x1}That is how Ana lost her refund.

{#t2}Stop after ten laps? {#x2}It's a good safety net, but it can cut the job in half.

{#t3}Give Claude more max_tokens? {#x3}You get a longer speech, and the money still doesn't move.

**6 · The flag**
{#final}So when an agent tells you it's done, {#dont}don't trust the words. {#last}Look at the flag. {#name}stop_reason.

## Notes

- Text and a tool call in the same response, tool results going back into the history so Claude can reason about them,
  the iteration cap as a safety net, and `max_tokens` only giving more room to write: lesson 1.1, "ideas" and "traps".
- Ana and the refund are made up.
