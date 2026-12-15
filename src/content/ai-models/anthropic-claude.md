---
description: Anthropic's Claude model family: what it is known for, how developers access it, strengths, limitations and how it compares with other providers.
difficulty: beginner
keywords: Anthropic, Claude, Messages API, long context, tool use, coding, safety, Haiku, Sonnet, Opus
related: ai-models/openai-gpt, ai-models/google-gemini, ai-models/comparing-different-ai-models, ai-development/streaming-responses
---

## Introduction

Claude is a family of language models made by Anthropic, an AI safety company. It is available through a chat app, an API, and several cloud platforms. Developers often associate Claude with careful instruction following, strong writing and coding help, and handling of long documents.

## Simple Definition

> **Claude** is Anthropic's family of large language models, accessed through the Claude apps or the Anthropic API. **Anthropic** is the company that builds and trains them.

## Why Is It Important?

- It is one of the major proprietary model families, so it appears in most model comparisons.
- It is widely used in coding tools and agent products, which are central to AI application development.
- It is offered on multiple routes (Anthropic directly and large cloud providers), which helps teams that must stay inside an existing cloud.

## How Does It Work?

Claude models are Transformer-based language models trained on large datasets, then tuned to be helpful and to follow safety guidelines. Anthropic describes methods such as training with human feedback and a written set of principles, but you do not need those details to use the API.

### Model tiers

Anthropic has organised Claude into tiers that trade capability against speed and cost. Historically the names have been Haiku (small and fast), Sonnet (balanced), and Opus (most capable), though version numbers and naming have changed over time.

| Tier idea | Good for |
|---|---|
| Small and fast | Classification, routing, high-volume simple tasks |
| Balanced | Most production apps, everyday coding and writing |
| Most capable | Hard reasoning, complex multi-step work |

Check Anthropic's official documentation for the current model names, context sizes and pricing.

### Ways to access Claude

```flow
title: Access routes
Claude app -> Chat in browser, desktop or mobile -> Individuals and teams
Anthropic API -> Your backend with an API key -> Your application
Cloud platforms -> Provider's own auth and billing -> Enterprise setups
```

## Real-World Examples

- A coding assistant reads several files and proposes a change.
- A legal or research tool summarises long documents and answers questions about them.
- A support system drafts replies in a consistent brand tone.
- An agent calls your tools (search, database, calendar) to finish a task.

## Practical Applications

Claude suits writing and editing, code generation and review, document analysis, data extraction, and **tool use**, where the model asks your code to run functions and uses the results. It also supports image input, and features like streaming and prompt caching to cut latency and cost. Confirm current feature availability in the docs.

## Code Examples

A minimal server-side call with the official TypeScript SDK:

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const message = await client.messages.create({
  model: "claude-sonnet-5-5", // verify current model IDs in the official docs
  max_tokens: 500,
  messages: [{ role: "user", content: "Explain CSS specificity in three sentences." }],
});

console.log(message.content[0].type === "text" ? message.content[0].text : "");
```

Note that `max_tokens` is required, and the key must stay on the server.

## Strengths and Limitations

| Strengths | Limitations |
|---|---|
| Good instruction following and writing quality | Proprietary; no self-hosting of the weights |
| Strong coding and agent/tool-use reputation | Costs scale with token use |
| Long-context handling | May decline some requests on safety grounds |
| Available via multiple cloud routes | No native image generation or embeddings model of its own; use other services |

Treat these as general tendencies, not guarantees. Always test on your own tasks.

## Related Terminology

- **Messages API:** Anthropic's main request format, a list of user and assistant messages.
- **System prompt:** instructions that set role and rules.
- **Tool use:** the model requests that your code run a function.
- **Prompt caching:** reusing a repeated prompt prefix at lower cost.
- **Context window:** how much text fits in one request.

## Common Mistakes

- Leaving out `max_tokens` or setting it too low, which truncates answers.
- Hard-coding outdated model IDs; older models are retired on a schedule.
- Putting the API key in browser code.
- Assuming Claude never makes things up. It can hallucinate like any model.

## Related Topics

- [OpenAI and GPT Models](/topics/ai-models/openai-gpt)
- [Google Gemini](/topics/ai-models/google-gemini)
- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)
- [Streaming AI Responses](/topics/ai-development/streaming-responses)

## Summary

Claude is Anthropic's tiered model family, accessed through apps, the API and cloud platforms. It is popular for writing, coding, long documents and tool use. Keep keys server-side, keep model IDs configurable, and use Anthropic's documentation for current models and pricing.
