# 3.3 · The rule that follows the file

Tests are spread all over the repo and every folder has its own sign. The signs are folder `CLAUDE.md` files; the rule that
follows the file is `.claude/rules/testing.md` with `paths`. Every fact comes from lesson 3.3 in `src/lessons.ts`.

## Script

**1 · Twenty signs**
{#hook}In your repo, the tests live next to their code, {#every}in every folder. {#rules}And they all have to follow the same rules. {#sign}So you put a sign in every folder. {#many}Twenty signs. {#stale}A month later, each one says something different.

**2 · Tied to a folder**
{#why}A folder's CLAUDE.md only applies to that folder. {#spread}But your tests are spread all over the repo.

{#hint}Make the rule follow the file, not the folder.

**3 · One single rule**
{#right}So you write one single rule, {#paths}and in its header you put a pattern: any file that ends in dot test. {#walk}Claude opens a component, and nothing loads. {#open}It opens a test, in any folder, {#load}and the rule loads by itself. {#cheap}Less context, and nobody has to remember to call it.

**4 · The tip**
{#tip}Here's a tip for the exam. {#type}A rule for one type of file, spread all over the repo? {#ans}A rule with paths.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}A CLAUDE.md in every folder? {#x1}Twenty copies to keep up to date.

{#t2}Everything in the main CLAUDE.md, in sections? {#x2}Claude has to guess which one applies.

{#t3}A skill with the testing rules? {#x3}Someone has to call it. And someone will forget.

**6 · The rule**
{#final}So don't put a sign in every folder. {#last}Write a rule that follows the file.
