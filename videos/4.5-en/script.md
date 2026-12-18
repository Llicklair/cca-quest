# 4.5 · What can wait

A review that blocks every merge, moved to the Message Batches API to save money. Every fact comes from lesson 4.5 in `src/lessons.ts`.

## Script

**1 · Waiting for the merge**
{#hook}Your team wants to save money. {#move}It moves the review that blocks every merge to the Message Batches API: {#half}it costs half. {#pr}A developer opens her change, {#wait}and waits. {#hours}One hour. {#more}Five. {#night}The next day, she's still waiting.

**2 · No rush**
{#why}Batches are cheap, but they take up to twenty four hours, {#nosla}and nobody guarantees when.

{#hint}If someone's waiting, it doesn't go in a batch.

**3 · What can wait**
{#right}So the merge review goes back to being instant. {#report}And the nightly tech debt report, that one goes in a batch: {#morning}you send it at night, and by morning it's ready, at half price.

{#ids}Every request carries its custom ID. {#order}The results come back in any order, and you match them by it. {#fails}If three fail, because their documents are too long, {#resend}you split them up, and resend only those three.

**4 · The tip**
{#tip}Here's a tip for the exam. {#sla}Got a thirty hour deadline? {#every}Send every four: four plus twenty four, twenty eight.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}The review that blocks the merge, in a batch, to save money? {#x1}Up to a whole day of waiting.

{#t2}Resend the whole batch, because three failed? {#x2}Only those three, by their custom ID.

{#t3}Match the results by their position? {#x3}They arrive in any order.

**6 · The batch**
{#final}So what can wait goes in a batch. {#last}What blocks goes right away.
