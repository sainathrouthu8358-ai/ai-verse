---
description: Asking a model to do a task using instructions alone, with no examples - when it works well, when it does not, and how to get the most from it.
difficulty: beginner
keywords: zero-shot, prompting, instructions, no examples, classification, summarization, LLM
related: prompt-engineering/one-shot-prompting, prompt-engineering/few-shot-prompting, prompt-engineering/anatomy-of-a-good-prompt, prompt-engineering/structured-output
---

## Introduction

Most prompts you write every day are zero-shot prompts. You type "Translate this to French" or "Summarize this email", with no sample of what a good answer looks like, and the model just does it. That works because modern models have seen enormous amounts of text during training, including countless translations, summaries and explanations.

## Simple Definition

> **Zero-shot prompting** means giving the model a task description only, with **zero examples** of the desired input and output.

A "shot" is an example. Zero shots means you rely entirely on your instructions and on what the model already learned.

## Why Is It Important?

- **It is the fastest start.** No examples to write or maintain.
- **It is cheapest.** A short prompt uses fewer tokens per request than one packed with examples.
- **It is the baseline.** You should always try zero-shot first. If it already works, adding examples is wasted effort. If it fails, you learn exactly what to fix.

## How Does It Work?

The model recognizes the task from your wording and draws on patterns learned in training. Quality depends heavily on how clear the instruction is, since nothing else shows what you mean.

```mermaid
%% title: Zero-shot decision path
flowchart TD
    A(["Write a clear instruction"]):::client --> B["Test on several real inputs"]:::ai
    B --> C{"Good enough?"}
    C -- "Yes" --> D(["Ship it"]):::ok
    C -- "No: wrong or inconsistent" --> E["Clarify instruction<br/>or add constraints"]:::service
    E --> F{"Still failing?"}
    F -- "No" --> B
    F -- "Yes" --> G(["Add examples<br/>one-shot or few-shot"]):::neutral
```

### Weak vs strong zero-shot

| Prompt | Problem or strength |
|---|---|
| "What do you think of this review?" | Vague: opinion, summary or rating? |
| "Classify this review as positive, negative or neutral. Reply with one word." | Clear task, allowed labels and output format |

Notice that the strong version is still zero-shot. Being zero-shot does not mean being vague. You can specify labels, tone, length and format in words.

## Real-World Examples

- **Summarization:** "Summarize this support ticket in one sentence for a busy manager."
- **Translation:** "Translate this product description into Spanish. Keep the brand name unchanged."
- **Classification:** "Is this email a sales inquiry, a complaint or spam? Answer with one of those three words."
- **Rewriting:** "Rewrite this error message so a non-technical user understands it."
- **SEO:** "Write a meta description under 155 characters for this blog post."

## Practical Applications

Zero-shot suits common, well-understood tasks: summarizing, translating, simple classification, brainstorming and drafting. It is the default approach in quick scripts, internal tools and chat. When your labels are unusual, your format is strict, or your brand voice is distinctive, compare against [One-Shot](/topics/prompt-engineering/one-shot-prompting) and [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting).

## Code Examples

A zero-shot classifier for incoming support emails:

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // key comes from the environment; keep this on the server

export async function classifyEmail(email: string) {
  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 10,
    system:
      "Classify the email as exactly one of: sales, complaint, spam. Reply with that single word and nothing else.",
    messages: [{ role: "user", content: email }],
  });

  const label = response.content[0].type === "text" ? response.content[0].text.trim().toLowerCase() : "";
  // Never trust output blindly: fall back if the label is not one we expect.
  return ["sales", "complaint", "spam"].includes(label) ? label : "unknown";
}
```

Step by step: the `system` instruction defines the task and the only allowed answers, with no examples at all. `max_tokens: 10` stops long replies. The final check protects your app if the model ever answers in an unexpected way.

## Related Terminology

- **Shot:** one example in a prompt.
- **Baseline:** the simplest approach you compare improvements against.
- **Instruction following:** a model's ability to do what a prompt asks.
- **Generalization:** applying learned patterns to tasks never explicitly shown.

## Common Mistakes / Limitations

- **Vague instructions**, then blaming the model.
- **Not stating the output format**, which makes parsing in code painful.
- **Using zero-shot for unusual tasks**, such as a custom internal labeling scheme the model could not know.
- **Judging on one test.** Try several different inputs, including awkward ones.
- **Skipping the baseline** and adding complex techniques before checking whether plain instructions suffice.

## Related Topics

[One-Shot Prompting](/topics/prompt-engineering/one-shot-prompting), [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting), [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt), [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output).

## Summary

- Zero-shot = instructions only, no examples.
- It is fast, cheap and the right first attempt.
- Clarity about task, labels and format makes it work.
- If results are inconsistent, tighten the instructions first, then add examples.
