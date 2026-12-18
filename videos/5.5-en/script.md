# 5.5 · The average lies

A narrated story: a ninety-seven percent accuracy that hides seventy-one percent on credit notes. Every fact comes from lesson 5.5 in `src/lessons.ts`.

## Script

**1 · A ninety seven**
{#hook}Your program pulls the data out of invoices. {#score}It gets ninety seven percent right. {#team}And the team wants to drop human review.

**2 · Piece by piece**
{#why}But that number is an average. {#split}You split it by document type: {#ok}the normal invoices, fine. {#bad}The credit notes, on the total amount, only seventy one.

{#hint}Before you drop the review, look at each piece.

**3 · Where to look**
{#right}So you keep the review on the credit notes. {#conf}The model gives a confidence for each field, {#cal}and you calibrate it on invoices already reviewed, before you set thresholds.

{#low}The doubtful, or the contradictory, goes to a person. {#sample}And of the confident ones, you keep reviewing a random sample, of each type, to catch new errors.

**4 · The tip**
{#tip}Here's a tip for the exam. {#q}A high overall accuracy? {#ans}It can hide a document type, or a field, that fails.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Automate because the average is high? {#x1}Behind the average, one piece can be failing.

{#t2}Use the model's confidence just as it comes out? {#x2}First, calibrate it on reviewed data.

{#t3}Stop reviewing what comes out with high confidence? {#x3}Without a sample, new errors slip by with nobody seeing them.

**6 · Each piece**
{#final}So don't trust the average. {#last}Look at each piece.
