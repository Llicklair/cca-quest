# 5.3 · What failed, and what you have

A narrated story: a subagent whose search hangs and that hands back an empty list as if nothing happened. Every fact comes from lesson 5.3 in `src/lessons.ts`.

## Script

**1 · Nothing to report**
{#hook}A coordinator splits a research job across several subagents. {#web}One searches the web. {#hang}Its search hangs. {#empty}And it hands back an empty list, as if everything went fine. {#report}The final report says: there's nothing on the topic.

**2 · Empty is not failed**
{#why}But it's not that there was nothing. {#fail}The search failed, {#hide}and the coordinator never knew.

{#hint}A failure is not an empty list.

**3 · What failed, and what you have**
{#right}So the subagent retries the passing glitches on its own. {#cant}And what it can't fix, it reports: {#type}what kind of failure, {#query}what it searched for, {#partial}the three results it did find, {#alt}and a narrower search.

{#coord}The coordinator tries it. {#gap}And if that fails too, the report marks the gap.

**4 · The tip**
{#tip}Here's a tip for the exam. {#to}A timeout gets a retry. {#none}Zero matches on a search that worked is an answer.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Catch the failure, and return an empty list as a success? {#x1}You hide the error, and nobody can recover.

{#t2}Let one subagent's failure take down the whole research? {#x2}With the partial results, you can still go on.

{#t3}Retry a search that found nothing? {#x3}Zero results is an answer too.

**6 · What you have**
{#final}So when something fails, {#last}say what failed, and what you have.
