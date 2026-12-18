# 4.3 · A form with gaps

An invoice in JSON that one day is missing a comma. The form is a tool with a JSON schema; the gaps, the optional
fields. Every fact comes from lesson 4.3 in `src/lessons.ts`.

## Script

**1 · The comma**
{#hook}You ask Claude for an invoice's data, in JSON. {#works}It almost always works. {#comma}Until one day a comma is missing, {#crash}and your program breaks.

**2 · A form**
{#why}Free text can come out in any shape. {#form}So you give it a form: a tool, with a JSON schema. {#block}Claude fills it in, and you read the data from the tool use block. {#nocomma}No more lost commas.

{#hint}A form doesn't lose commas. But it can make things up.

**3 · Gaps for what's missing**
{#right}A contract comes in with no due date. {#req}The field is required, {#fake}so it makes one up. {#null}Make it optional, and it comes back empty, instead of invented.

{#other}And if the categories are going to grow, add other, with a detail.

**4 · The tip**
{#tip}Here's a tip for the exam. {#auto}With tool choice auto, it can answer with text. {#any}With any, it has to use some tool: {#mix}ideal when you don't know which document is coming.

**5 · The traps**
{#traps}Now, the traps. {#dare}Try to spot each one before it snaps.

{#t1}Every field required? {#x1}If the data is missing, it makes it up.

{#t2}Leave tool choice on auto, and expect a form? {#x2}You might get text back.

{#t3}The JSON is valid, so the data is right? {#x3}It fixes the commas, not the math.

**6 · The form**
{#final}So give it a form, {#last}with gaps for what isn't there.
