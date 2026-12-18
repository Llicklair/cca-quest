# 4.1 · Tell it what to look for

A code reviewer that leaves notes on everything, until nobody reads them. Every fact comes from lesson 4.1 in `src/lessons.ts`.

## Script

**1 · The noise**
{#hook}Your code reviewer leaves notes on every change. {#notes}An extra space. {#style}An old comment. {#more}A name it doesn't like. {#ignore}A month later, your team doesn't read them anymore. {#bug}Not even the one warning about a real bug.

**2 · Be careful**
{#why}You asked it to be conservative, to flag only what it's sure of. {#vague}But that doesn't tell it what to look for.

{#hint}Tell it what to look for, not to be careful.

**3 · What's in, and what's out**
{#right}So you give it a list. {#report}Report bugs and security flaws. {#skip}Ignore minor style and each team's habits.

{#levels}And for each severity level, a code example, so everything gets classified the same way.

{#off}And the old comments, the ones making all that noise? {#pause}You switch that category off until it has clear criteria.

**4 · The tip**
{#tip}Here's a tip for the exam. {#q}Too many false positives? {#ans}Specific categories, not vague instructions.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Ask it to report only what it sees very clearly? {#x1}It's still vague. Tell it what to report, and what to ignore.

{#t2}Leave the noisy category on while you fix it? {#x2}It drags down trust in all the others.

{#t3}Define severity with words alone, like critical or minor? {#x3}Without a code example, everyone reads it their own way.

**6 · What matters**
{#final}So don't ask it to be careful. {#last}Tell it what to look for.
