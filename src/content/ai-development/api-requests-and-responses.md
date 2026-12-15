---
description: The anatomy of a chat request, the response that comes back, and the usage data that tells you what each call cost.
difficulty: beginner
keywords: request, response, messages, roles, system prompt, stop reason, usage, input tokens, output tokens, max_tokens
related: ai-development/understanding-ai-apis, ai-development/rest-apis-for-ai-applications, ai-development/rate-limits-and-token-limits, ai-development/pricing-and-cost
---

## Introduction

Every chat-style AI call has the same structure: a request listing the conversation so far, and a response containing the model's next message plus metadata. Reading these fields well is how you control quality, length and cost.

## Simple Definition

> A **request** says which model to use and what the conversation is; a **response** returns the model's reply, why it stopped, and how many tokens were used.

## Why Is It Important?

- The request is your steering wheel: model, instructions, limits.
- The response tells you if the answer was **cut off** and what it cost.
- Bugs often hide in message order or ignored stop reasons.

## How Does It Work?

```flow
title: Anatomy
Request: model, system, messages[], max_tokens, temperature
-> Model generates
-> Response: content, stop reason, usage
```

One request and response, with the fields each side carries:

```mermaid
%% title: Request and response fields
sequenceDiagram
    autonumber
    participant A as Your app
    participant P as Provider API
    A->>P: model, system, messages[], max_tokens, temperature
    Note over P: Model generates the reply
    P-->>A: content, stop reason, usage
    Note over A: Input + output tokens = cost
```

### Request fields

| Field | Purpose |
|---|---|
| `model` | Which model runs |
| `system` / system message | Standing instructions (tone, rules, role) |
| `messages` | Ordered list of turns, each with a `role` (`user` or `assistant`) and `content` |
| `max_tokens` | Hard cap on output length |
| `temperature` | Randomness; lower is steadier |
| `stream` | Whether to stream the reply |

Where the system prompt goes varies: Anthropic has a top-level `system` field; OpenAI chat completions uses a message with role `system`.

### Response fields

| Field | Meaning |
|---|---|
| content | The generated text (in blocks for Anthropic, `choices[0].message.content` for OpenAI) |
| stop reason | Why it ended: natural finish, hit `max_tokens`, requested a tool, etc. |
| usage | Input tokens (what you sent) and output tokens (what it wrote) |

Input plus output tokens determine cost. Roles must alternate sensibly: user, assistant, user, ...

## Real-World Examples

- A truncated blog draft: stop reason says it hit the max token limit, so you raise `max_tokens` or ask for shorter output.
- A dashboard summing usage per user to enforce monthly quotas.

## Practical Applications

Log usage on every call, check the stop reason before showing or parsing output, and keep system prompts short since they are re-sent each time.

## Code Examples

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic();

const res = await client.messages.create({
  model: process.env.MODEL_ID!,
  max_tokens: 150,
  system: "You answer in one short paragraph.",
  messages: [
    { role: "user", content: "What is a token?" },
    { role: "assistant", content: "A small chunk of text the model reads." },
    { role: "user", content: "Why does it matter for cost?" },
  ],
});

// 1. The text
const text = res.content
  .filter((b) => b.type === "text")
  .map((b) => (b as { text: string }).text)
  .join("");

// 2. Was it cut off?
if (res.stop_reason === "max_tokens") console.warn("Answer truncated");

// 3. What did it cost in tokens?
console.log({
  inputTokens: res.usage.input_tokens,
  outputTokens: res.usage.output_tokens,
});
console.log(text);
```

The same checks with OpenAI:

```ts
const r = await openai.chat.completions.create({
  model: process.env.MODEL_ID!,
  max_tokens: 150,
  messages: [
    { role: "system", content: "You answer in one short paragraph." },
    { role: "user", content: "What is a token?" },
  ],
});
console.log(r.choices[0].message.content);
console.log(r.choices[0].finish_reason);        // "stop" or "length"
console.log(r.usage?.prompt_tokens, r.usage?.completion_tokens);
```

## Related Terminology

- **Role** — who spoke: system, user or assistant.
- **Stop reason / finish reason** — why generation ended.
- **Input / output tokens** — sent versus generated; usually priced differently. See [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).
- **Truncation** — output cut off by the limit.

## Common Mistakes

- Ignoring the stop reason and parsing truncated JSON.
- Assuming the reply is always a single text block.
- Setting `max_tokens` too low or leaving it unbounded.
- Re-sending huge history with no trimming.

## Related Topics

[Understanding AI APIs](/topics/ai-development/understanding-ai-apis), [Rate Limits and Token Limits](/topics/ai-development/rate-limits-and-token-limits), [AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost).

## Summary

- Requests: model, system, ordered messages, limits.
- Responses: content, stop reason, usage.
- Check truncation and log token usage every call.
- Field names vary slightly by provider; the structure does not.
