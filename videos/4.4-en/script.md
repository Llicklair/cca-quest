# 4.4 · Tell it what failed

An invoice whose line items add up to 940 while its total says 1,000. Every fact comes from lesson 4.4 in `src/lessons.ts`.

## Script

**1 · It doesn't add up**
{#hook}Claude pulls the data out of an invoice. {#lines}The line items add up to nine hundred forty. {#total}The total says one thousand. {#fail}Validation fails. {#retry}You try again. {#same}Same result. {#again}And again.

**2 · Blind**
{#why}Every retry reaches it just like the first one. {#blind}It doesn't know what failed.

{#hint}Retry with the error, not blind.

**3 · With the error**
{#right}So you send it the invoice, what it pulled out, and the exact error: {#err}the line items add up to nine hundred forty, and the total says one thousand. {#fix}It finds the line it misread, and now it adds up.

{#next}On the next one, the missing amount is only in a contract you didn't give it. {#stop}There, retrying is useless: the data isn't there. {#flag}You flag the conflict, and it goes to review.

**4 · The tip**
{#tip}Here's a tip for the exam. {#both}Extract the computed total next to the stated one, {#cmp}and compare them in your code.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Retry with the same prompt? {#x1}It doesn't know what to fix.

{#t2}Keep retrying data that isn't in the source? {#x2}No retry can create it. Send it to review.

{#t3}Trust the total, because it matches the schema? {#x3}Compare the computed one with the stated one.

**6 · The error**
{#final}So don't retry blind. {#last}Tell it what failed.
