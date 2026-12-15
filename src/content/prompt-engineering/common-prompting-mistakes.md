---
description: The most common prompting errors that cause vague, wrong or inconsistent AI answers, each with a before-and-after fix.
difficulty: beginner
keywords: prompting mistakes, vague prompts, ambiguity, missing context, output format, negative instructions, iteration
related: prompt-engineering/anatomy-of-a-good-prompt, prompt-engineering/few-shot-prompting, prompt-engineering/prompt-optimization, prompt-engineering/context-engineering
---

## Introduction

When an AI gives a poor answer, it is tempting to blame the model. Often the real cause is the prompt. The model cannot read your mind, see your screen or know your business. It only has the words you sent.

This article lists the most frequent mistakes and how to fix each one. Spotting them is a quick way to improve almost any prompt.

## Simple Definition

> A **prompting mistake** is any weakness in a prompt, such as vagueness, missing information or conflicting instructions, that makes a good answer less likely.

## Why Is It Important?

A model fills every gap in your prompt with a guess. Guesses are fine for small things and costly for important ones: wrong tone in a customer email, wrong format breaking your code, invented facts in a report. Fixing the prompt is usually the cheapest improvement available.

## How Does It Work?

Think of a prompt as a brief to a capable contractor who knows nothing about your project. Each mistake below leaves out something they would need.

### 1. Being vague

**Before:** `Write about our product.`
**After:** `Write a 100-word product blurb for a reusable water bottle, aimed at hikers, friendly tone, ending with a call to action.`

*Why it works:* audience, length, tone and goal are now decided by you, not guessed.

### 2. Missing context

**Before:** `Why is my page slow?`
**After:** `My WordPress homepage takes 6 seconds to load. It uses Elementor, 14 plugins and 3 MB of images. List the three most likely causes, in order of impact.`

The model cannot see your site. Give the facts it needs (see [Context Engineering](/topics/prompt-engineering/context-engineering)).

### 3. Packing in too many tasks

**Before:** `Summarize this, translate it, find errors, and write a tweet.`
**After:** do each as its own step, or number them clearly. For long workflows, use [Prompt Chaining](/topics/prompt-engineering/prompt-chaining).

### 4. Not stating the output format

**Before:** `List the pros and cons of React.`
**After:** `List 3 pros and 3 cons of React as a markdown table with columns "Point" and "Why it matters".`

If code reads the result, ask for [JSON](/topics/prompt-engineering/structured-output).

### 5. Only saying what NOT to do

**Before:** `Don't be too technical. Don't use long sentences.`
**After:** `Explain like I'm a shop owner with no tech background. Use sentences under 20 words.`

Positive, concrete instructions are easier to follow than lists of prohibitions.

### 6. Conflicting instructions

**Before:** `Be extremely detailed but keep it under 50 words.`
**After:** pick one, or say which wins: `Keep it under 50 words; include only the two most important details.`

### 7. Skipping examples for tricky formats

If you need a specific style or label set, show two or three samples. See [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting).

### 8. Assuming the model knows current or private facts

Models do not automatically know today's prices, your internal policies or last week's news. Provide the facts in the prompt or retrieve them. Without them the model may produce a plausible but wrong answer, known as a **hallucination** (see [AI Hallucinations](/topics/generative-ai/ai-hallucinations)).

### 9. Trusting the first answer

Models can be confidently wrong. Check facts, run generated code, and ask for sources where relevant.

### 10. Giving up after one try

Prompting is iterative. Look at what went wrong, add the missing detail, and retry. When prompts matter in production, test them on many examples; see [Prompt Optimization](/topics/prompt-engineering/prompt-optimization).

## Real-World Examples

- A store owner asks for "a good product title" and gets 12 different styles. Fix: provide the format and two sample titles.
- A developer's JSON parser crashes because the model added "Sure, here you go!". Fix: "Reply with JSON only."
- A chatbot invents a return policy. Fix: supply the real policy and say "answer only from this text; if it isn't covered, say you don't know."

## Practical Applications

Before sending an important prompt, run a quick checklist:

| Question | If "no", add... |
|---|---|
| Is the task one clear thing? | A split into steps |
| Does the model know who the answer is for? | Audience and tone |
| Does it have every fact it needs? | Context or documents |
| Is the output format stated? | Format and length |
| Is there an escape for missing info? | "Say 'unknown' if not stated" |

```mermaid
%% title: Prompt checklist as a decision path
flowchart TD
    A(["Prompt to check"]):::client --> B{"One clear task?"}
    B -- "No" --> B2["Split into steps"]:::service
    B -- "Yes" --> C{"Audience known?"}
    B2 --> C
    C -- "No" --> C2["Add audience and tone"]:::service
    C -- "Yes" --> D{"Has every fact it needs?"}
    C2 --> D
    D -- "No" --> D2["Add context or documents"]:::service
    D -- "Yes" --> E{"Output format stated?"}
    D2 --> E
    E -- "No" --> E2["Add format and length"]:::service
    E -- "Yes" --> F{"Escape for missing info?"}
    E2 --> F
    F -- "No" --> F2["Add: say unknown if not stated"]:::service
    F -- "Yes" --> G(["Ready to send"]):::ok
    F2 --> G
```

The building blocks are covered in [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt).

## Related Terminology

- **Ambiguity:** wording that allows more than one reasonable reading.
- **Hallucination:** a fluent but false statement.
- **Constraint:** a rule such as length, tone or allowed values.
- **Iteration:** improving a prompt through repeated small revisions.

## Common Mistakes / Limitations

Better prompts cannot fix everything. If a task needs knowledge the model lacks, a calculation it cannot do reliably, or a decision with serious consequences, add retrieval, tools or human review rather than more words. Also avoid the opposite mistake: very long prompts full of repeated rules can bury what matters. Be complete, but keep it tidy.

## Related Topics

- [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt)
- [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting)
- [Context Engineering](/topics/prompt-engineering/context-engineering)
- [Prompt Optimization](/topics/prompt-engineering/prompt-optimization)

## Summary

Most bad answers trace back to vague tasks, missing context, unclear format, conflicting rules or too little iteration. State the goal, audience, facts and format; show examples when needed; then check and refine. A few extra sentences in the prompt usually save many rounds of retrying.
