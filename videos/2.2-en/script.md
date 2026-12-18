# 2.2 · The locked door

A messenger comes back from the vault saying only that something went wrong. The messenger is the tool and its note
is the structured error. Every fact comes from lesson 2.2 in `src/lessons.ts`; Leo is made up.

## Script

**1 · Something went wrong**
{#hook}Leo asks for a refund. {#go}Your agent sends a messenger to the vault. {#back}The messenger comes back, and all it says is: something went wrong.

{#again}So the agent sends it again. {#again2}And again. {#again3}And again. {#tired}And nobody knows why the door won't open.

**2 · The empty note**
{#why}The problem isn't that it fails. {#note}It's that it comes back without explaining anything.

{#hint}A good error tells you what happened.

**3 · Four reasons**
{#four}A door can fail for four reasons. {#r1}It's stuck: wait, and try again. {#r2}The key is wrong: fix it. {#r3}The rules don't allow it: explain that to the customer. {#r4}You don't have permission: escalate to someone who does.

{#now}Now the messenger comes back with a full note: {#flag}the isError flag, {#cat}the kind of failure, {#retry}and whether it's worth trying again.

{#explain}And Leo gets an explanation, instead of silence.

**4 · The tip**
{#tip}Here's a tip for the exam. {#empty}Searching and finding nothing is not an error: it's an answer. {#cant}Not being able to search? That one is.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Say there's no data, when nobody could look? {#x1}The agent believes it, and never tries again.

{#t2}Always try again, just in case? {#x2}A wrong key won't open, not even the tenth time.

{#t3}Stop the whole team over a single failure? {#x3}First, fix it right there. {#up}And if you can't, escalate, saying what you've already tried.

**6 · The why**
{#final}So when something fails, {#last}make the error tell you why.
