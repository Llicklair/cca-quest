# 5.1 · Keep the numbers apart

A support agent that promises $89 and, once the conversation is summarized, forgets it. The facts block is the case facts block.
Every fact comes from lesson 5.1 in `src/lessons.ts`.

## Script

**1 · The forgotten refund**
{#hook}Your support agent is handling three problems in one conversation. {#promise}On turn five, it promises an eighty nine dollar refund. {#long}The chat goes on. {#sum}To save space, it summarizes it. {#vague}And the refund turns into: some money, soon. {#forgot}By turn forty, it doesn't even remember.

**2 · Summaries blur**
{#why}A summary keeps the gist, {#lose}but it loses the numbers, the dates, and what the customer was expecting.

{#hint}Exact data stays out of the summary.

**3 · The facts block**
{#right}So you keep a block of facts, on the side, {#each}with one entry per problem: order, amount, date and status. {#every}And it goes in every message, never summarized.

{#tools}Order lookups bring back forty fields. {#trim}You keep the five that matter. {#top}And the important part goes first, with headings: in a long input, the middle gets lost.

**4 · The tip**
{#tip}Here's a tip for the exam. {#hist}Every API request carries the whole conversation, {#facts}with the facts block up front.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Trust the summary to keep amounts and dates? {#x1}Eighty nine dollars ends up as: some, soon.

{#t2}Paste in the whole response, with all forty fields? {#x2}What's extra crowds out what matters.

{#t3}Send the API only the last message? {#x3}Without the whole conversation, it loses the thread.

**6 · The facts**
{#final}So the numbers, {#last}keep them out of the summary.
