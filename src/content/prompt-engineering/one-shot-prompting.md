---
description: Show the model exactly one example of the input and output you want, and learn when that single example is enough and when it backfires.
difficulty: beginner
keywords: one-shot, example, format, prompting, demonstration, pattern, over-copying
related: prompt-engineering/zero-shot-prompting, prompt-engineering/few-shot-prompting, prompt-engineering/structured-output, prompt-engineering/anatomy-of-a-good-prompt
---

## Introduction

Imagine asking a new teammate to format product listings. You could write a paragraph of rules, or you could say "make them look like this one" and hand over a finished listing. The second is often faster and clearer. That is one-shot prompting: a single example that shows the pattern.

## Simple Definition

> **One-shot prompting** means including exactly **one** example (an input and its desired output) in your prompt before giving the real input.

It sits between [zero-shot](/topics/prompt-engineering/zero-shot-prompting) (no examples) and [few-shot](/topics/prompt-engineering/few-shot-prompting) (several examples).

## Why Is It Important?

Some things are hard to describe but easy to show: a particular layout, a tone, a field order, the level of detail. One example conveys all of that at once.

- **Cheap:** one example adds few tokens.
- **Format control:** the model copies the structure closely.
- **Less writing:** you skip long explanations of formatting rules.

## How Does It Work?

The model treats your example as a pattern to continue. This ability to pick up a task from the prompt alone is called **in-context learning**: nothing is trained, and the model's internal settings do not change. The example only guides this one response.

```flow
title: One-shot prompt layout
Instruction -> Example input -> Example output -> Real input -> Model writes matching output
```

### Zero-shot vs one-shot

**Zero-shot:**

```text
Turn this product note into a listing: "red mug, 350ml, dishwasher safe, $12"
```

The listing could come back as a paragraph, a table, bullets or a headline, depending on the model's guess.

**One-shot:**

```text
Turn product notes into listings using exactly this format.

Note: blue backpack, 20L, waterproof, $45
Listing:
Title: Blue Waterproof Backpack (20L)
Price: $45
Highlights: Waterproof, 20L capacity

Note: red mug, 350ml, dishwasher safe, $12
Listing:
```

Now the model completes the pattern with a `Title`, `Price` and `Highlights` structure. Ending the prompt at "Listing:" nudges it to continue right there.

## Real-World Examples

- **E-commerce:** turning supplier notes into a consistent listing layout.
- **Support:** showing one model reply so the bot copies its warmth and length.
- **WordPress:** drafting alt text in a particular style after one sample.
- **Business software:** converting messy meeting notes into a fixed "Decision / Owner / Due date" line.

## Practical Applications

Use one-shot when the main challenge is format or style rather than judgment. It works well for extraction templates, rewriting in a given voice, and generating consistent snippets. When the task has several categories or edge cases, one example is rarely enough, and you should move to [few-shot prompting](/topics/prompt-engineering/few-shot-prompting).

## Code Examples

Here the example is supplied as a previous user and assistant turn, which is a natural way to express it with a chat API:

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // API key from environment, server-side only

export async function makeListing(note: string) {
  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 150,
    system: "Convert product notes into listings using exactly the format shown in the example.",
    messages: [
      // The single example
      { role: "user", content: "Note: blue backpack, 20L, waterproof, $45" },
      {
        role: "assistant",
        content: "Title: Blue Waterproof Backpack (20L)\nPrice: $45\nHighlights: Waterproof, 20L capacity",
      },
      // The real input
      { role: "user", content: `Note: ${note}` },
    ],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}
```

Step by step: the system message states the task, the first user and assistant pair demonstrates one perfect answer, and the last user message is the real note. The model follows the demonstrated format.

## Related Terminology

- **Demonstration:** another word for an example.
- **In-context learning:** learning a task from the prompt only.
- **Over-copying (anchoring):** repeating details of the example in places where they do not belong.
- **Template:** a fixed structure the output should follow.

## Common Mistakes / Limitations

- **Over-copying.** If your one example is a backpack with three highlights, the model may force three highlights onto everything, or even reuse words like "waterproof". Choose an example whose details you are happy to see echoed, and say that the format is what matters.
- **A bad or quirky example.** With only one, any flaw becomes the rule.
- **A single example for a multi-category task.** It cannot show the other categories.
- **Inconsistent instructions and example.** If the text says "under 50 words" and the example is 90, the example usually wins.
- **Putting real customer data in the example.** Use fictional data.

## Related Topics

[Zero-Shot Prompting](/topics/prompt-engineering/zero-shot-prompting), [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting), [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt), [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output).

## Summary

- One-shot = one input and output example in the prompt.
- Great for locking in format and style cheaply.
- The risk is over-copying a single, possibly flawed, sample.
- Need more variety or edge cases? Move to few-shot.
