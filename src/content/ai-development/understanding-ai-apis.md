---
description: What an AI API offers, the main kinds of endpoints, and how your code talks to one.
difficulty: beginner
keywords: ai api, llm api, endpoint, chat completions, messages api, embeddings api, provider, model parameter
related: ai-development/rest-apis-for-ai-applications, ai-development/using-ai-sdks, ai-development/api-requests-and-responses, ai-development/api-keys-and-authentication
---

## Introduction

You cannot run a large model on a normal web server, since it needs expensive specialised hardware. So providers host models and let you use them through an **API** (Application Programming Interface): you send a request over the internet and get a result back. You pay for what you use.

## Simple Definition

> An **AI API** is a web service that runs a model for you: you send input (text, images, audio) and receive generated output.

## Why Is It Important?

It is the main way developers add AI to apps. Understanding what is on offer lets you pick the right call for the job instead of forcing everything through a chat box.

## How Does It Work?

```mermaid
%% title: Calling an AI API
sequenceDiagram
    autonumber
    participant S as Your server
    participant P as Provider endpoint
    participant M as Model
    S->>P: HTTPS request: model, input, parameters, API key
    P->>M: Run the model
    M-->>P: Generated output
    P-->>S: JSON response (or stream)
```


Typical capabilities:

| Capability | What you send | What you get |
|---|---|---|
| Text generation / chat | Messages | Generated text |
| Embeddings | Text | A list of numbers representing meaning (for search) |
| Image input (vision) | Image + question | Description or answer |
| Speech-to-text / text-to-speech | Audio or text | Text or audio |
| Image generation | Prompt | An image |
| Moderation | Text | Safety labels |

Every request has the same ingredients:

- **Model** — which model to use (bigger = smarter, slower, costlier).
- **Input** — the messages or content.
- **Parameters** — such as `max_tokens` (output cap) and `temperature` (how random the output is; lower = more predictable).
- **Authentication** — an API key.

Providers differ in details, but the shape is similar, which is why a thin wrapper makes switching easy.

## Real-World Examples

- Chat endpoint powering a support bot.
- Embeddings endpoint powering "search by meaning" on a blog.
- Speech endpoint transcribing uploaded meetings.

## Practical Applications

Pick the cheapest model that does the job; use embeddings for search, chat for generation, and moderation as a safety check.

## Code Examples

Two well-known shapes. First Anthropic's Messages API:

```ts
import Anthropic from "@anthropic-ai/sdk";
const anthropic = new Anthropic();

const r = await anthropic.messages.create({
  model: process.env.MODEL_ID!,
  max_tokens: 200,
  temperature: 0.2,
  messages: [{ role: "user", content: "Name three uses of an API." }],
});
```

And OpenAI's chat completions:

```ts
import OpenAI from "openai";
const openai = new OpenAI();

const r = await openai.chat.completions.create({
  model: process.env.MODEL_ID!,
  max_tokens: 200,
  messages: [{ role: "user", content: "Name three uses of an API." }],
});
console.log(r.choices[0].message.content);
```

The idea is identical: model + messages + limits in, text out. Only the field names for the result differ (`content[0].text` vs `choices[0].message.content`).

## Related Terminology

- **Endpoint** — a URL that performs one kind of task.
- **Temperature** — randomness setting.
- **Max tokens** — cap on output length.
- **Provider** — the company hosting the model.

## Common Mistakes

- Using the largest model for every task.
- Forgetting `max_tokens`/limits, allowing long expensive replies.
- Calling the API from the browser.
- Coding directly against one provider's response shape in many files.

## Related Topics

[REST APIs for AI Applications](/topics/ai-development/rest-apis-for-ai-applications), [Using AI SDKs](/topics/ai-development/using-ai-sdks), [API Requests and Responses](/topics/ai-development/api-requests-and-responses), [API Keys and Authentication](/topics/ai-development/api-keys-and-authentication).

## Summary

- An AI API hosts models; you send input and get output, paid per use.
- Different endpoints cover chat, embeddings, vision, audio and moderation.
- Requests carry a model, input, parameters and a key.
- Wrap the provider so you can change it later.
