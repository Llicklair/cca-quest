# 1.3 · Waking up a subagent

A detective wakes up with an empty folder: a subagent only knows what its prompt says. Every fact comes from lesson 1.3 in `src/lessons.ts`; the characters are made up.

## Script

**1 · The empty folder**
{#hook}Two detective agents work all night on your case. {#clues}They find every clue.

{#writer}In the morning, a third agent wakes up to write the report. {#folder}It opens its folder. {#empty}And the folder is empty.

{#invent}So it makes something up.

**2 · No memory**
{#why}What happened? {#memory}A subagent wakes up with no memory. {#glass}It can't see what the others found, and it inherits nothing from its boss.

{#prompt}It only knows what you put in its prompt. {#hint}Hold on to that.

**3 · The full folder**
{#right}Now let's do it right. {#key}First, the boss needs the key that wakes up helpers: the Task tool, {#allowed}on its list of allowedTools.

{#both}It wakes both detectives at once, with two Task calls in one response, {#parallel}so they work side by side.

{#tags}Every clue comes back with a tag: which source, which document, which page. {#fill}And every clue goes into the writer's folder.

{#report}This time, the report can prove every word.

**4 · The tip**
{#tip}Here's a tip for the exam. Ask two questions. {#q1}Can the boss use the Task tool? {#q2}And does the prompt carry everything the helper needs?

**5 · The traps**
{#traps}Now, the traps. {#dare}Spot each one before it snaps.

{#t1}Wake one helper per turn? {#x1}Then they wait in line, one after another.

{#t2}Drop the tags? {#x2}Now nobody knows where a clue came from.

{#t3}Dictate every single step? {#x3}Give them the goal, and let them find the way.

**6 · The folder**
{#final}So before you wake a helper, look inside its folder. {#last}If it isn't in there, the helper doesn't know it.
