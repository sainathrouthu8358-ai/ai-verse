---
description: Teach an LLM exactly what you want by showing a few examples inside the prompt — no training required.
difficulty: beginner
keywords: few-shot, examples, in-context learning, prompt, classification, format, demonstrations
related: prompt-engineering/zero-shot-prompting, prompt-engineering/one-shot-prompting, prompt-engineering/structured-output, prompt-engineering/prompt-templates
---

## Introduction

Sometimes a clear instruction isn't enough. Explaining a tone, a strict output format or a subtle labeling rule in words can be long and ambiguous. It's often faster to **show** the model what you mean. That technique is **few-shot prompting**.

## Simple Definition

> **Few-shot prompting** means including a small number of input → output examples in your prompt so the model copies the pattern for a new input.

"Shot" means "example". Zero-shot = no examples, one-shot = one, few-shot = typically 2–10.

## Why Is It Important?

- It dramatically improves **format consistency**, which matters when your code parses the answer.
- It teaches **custom labels or style** without fine-tuning a model — no training, no GPUs.
- It is cheap, instant to change, and works with any LLM.

This ability is called **in-context learning**: the model picks up the task from the context alone, with no change to its weights.

## How Does It Work?

```flow
title: Anatomy of a few-shot prompt
Instruction -> Example 1 (input + output) -> Example 2 (input + output) -> Example 3 (input + output) -> New input
```

The model sees the repeated pattern and continues it for your final input. Good examples are:

1. **Representative** — cover the typical cases.
2. **Diverse** — include different labels and a tricky edge case.
3. **Consistent** — identical format in every example.
4. **Correct** — wrong examples teach wrong behavior.

### Zero-shot vs one-shot vs few-shot

| Style | Examples | Best for | Trade-off |
|---|---|---|---|
| Zero-shot | 0 | Simple, common tasks | Format may vary |
| One-shot | 1 | Showing a format | May over-copy the one example |
| Few-shot | 2–10 | Custom labels, strict formats, tone | Uses more tokens per request |

## Real-World Examples

- **Support ticket routing:** classify tickets as *Billing*, *Technical* or *Sales* using your company's own definitions.
- **E-commerce:** convert messy product titles into a clean `{brand, product, size}` structure.
- **Brand voice:** show three sample replies so every generated reply sounds like your brand.

## Practical Applications

Use few-shot prompting for classification, extraction, rewriting, tone matching and any output with a fixed template. If you'd need more than ~10 examples, consider [fine-tuning](/topics/advanced-ai/fine-tuning-ai-models) or retrieving relevant examples dynamically.

## Code Examples

A few-shot sentiment classifier using the chat message format. The examples are provided as previous conversation turns:

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic();

const response = await client.messages.create({
  model: "claude-haiku-5-5",
  max_tokens: 10,
  // Instruction: constrain the output so it is easy to parse.
  system: "Classify the customer review as exactly one word: positive, negative, or neutral.",
  messages: [
    // Example 1
    { role: "user", content: "Review: Arrived early and works perfectly!" },
    { role: "assistant", content: "positive" },
    // Example 2
    { role: "user", content: "Review: Stopped working after two days." },
    { role: "assistant", content: "negative" },
    // Example 3 (an edge case: mixed feelings)
    { role: "user", content: "Review: Fine for the price, nothing special." },
    { role: "assistant", content: "neutral" },
    // The real input
    { role: "user", content: "Review: Packaging was damaged but the product is great." },
  ],
});

console.log(response.content[0].type === "text" ? response.content[0].text.trim() : "");
```

Step by step: the system prompt defines the task, the three user/assistant pairs are the examples, and the last user message is the new case. Because every example answer is a single lowercase word, the model answers the same way.

## Related Terminology

- **In-context learning** — learning a task from the prompt only.
- **Demonstration** — another word for an example.
- **Label** — the category or answer in an example.
- **Prompt bias** — the model leaning toward the label that appears most (or last) in the examples.

## Common Mistakes

- Using examples that are all the same label, which biases the model.
- Inconsistent formatting between examples.
- Too many long examples that waste tokens and crowd out the real input.
- Including sensitive real customer data in examples.

## Related Topics

[Zero-Shot Prompting](/topics/prompt-engineering/zero-shot-prompting), [One-Shot Prompting](/topics/prompt-engineering/one-shot-prompting), [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output), [Prompt Templates](/topics/prompt-engineering/prompt-templates).

## Summary

- Few-shot prompting = a handful of examples inside the prompt.
- It improves consistency and teaches custom behavior with no training.
- Keep examples diverse, correct and identically formatted.
- Watch the token cost; move to retrieval or fine-tuning if examples pile up.
