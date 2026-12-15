---
description: How developers call OpenAI models from their own applications, what the API offers, how billing works, and the mistakes to avoid.
difficulty: intermediate
keywords: OpenAI API, SDK, API key, Responses API, chat completions, tokens, structured output, tool calling
related: ai-models/openai-gpt, ai-models/chatgpt, ai-development/understanding-ai-apis, ai-development/api-keys-and-authentication, ai-development/streaming-responses
---

## Introduction

The OpenAI API lets your own code use OpenAI's models. You send a request containing instructions and input, and you get generated output back. It is the route to put AI features inside a website, plugin or backend, as opposed to chatting in the [ChatGPT](/topics/ai-models/chatgpt) app.

## Simple Definition

> The **OpenAI API** is a web service. Your server sends an authenticated HTTPS request naming a model and an input, and receives the model's output as JSON.

## Why Is It Important?

- It is one of the most widely used model APIs, so examples and libraries are everywhere.
- Many other providers offer **OpenAI-compatible** endpoints, so code you write here can often be pointed at another service by changing a base URL and key.
- It covers more than text: images, speech, embeddings and moderation are available as separate capabilities.

## How Does It Work?

```mermaid
%% title: One API call
sequenceDiagram
    autonumber
    participant F as Frontend
    participant B as Backend (holds key)
    participant O as OpenAI API
    participant M as Model
    F->>B: User request
    B->>O: HTTPS request: key, model, input
    O->>M: Run the model
    M-->>O: Generated tokens
    O-->>B: JSON: output and usage
    B-->>F: Result for the user
```

1. You create an account and an **API key** in the OpenAI dashboard, and add billing.
2. Your **backend** sends a request with the key in an `Authorization` header (the official SDKs do this for you).
3. The request names a **model**, gives **input** (and optional instructions), and sets options.
4. The response contains the generated output plus **usage** information: how many input and output tokens were used.

### Main capabilities

| Capability | What it gives you |
|---|---|
| Text generation | Answers, summaries, rewriting, code |
| Image input | Ask questions about uploaded pictures |
| Structured outputs | Responses that follow a JSON schema |
| Tool / function calling | The model asks your code to run a function |
| Streaming | Output arrives piece by piece |
| Embeddings | Vectors for semantic search |
| Audio | Speech to text and text to speech |

OpenAI has offered more than one endpoint style over time (an older chat-completions style and a newer responses style). Read the official docs to see which is recommended for new projects.

## Real-World Examples

- A help-desk app summarises a ticket and drafts a reply.
- An e-commerce site extracts structured attributes from messy product text.
- A search feature creates embeddings of articles to find similar ones.

## Code Examples

A minimal server-side call using the official Node SDK. The key stays in an environment variable.

```ts
import OpenAI from "openai";

const client = new OpenAI(); // reads OPENAI_API_KEY from the environment

const response = await client.responses.create({
  model: process.env.OPENAI_MODEL!, // pick a current model from the official docs
  instructions: "You are a concise assistant for a WordPress help site.",
  input: "Explain what a custom post type is in two sentences.",
});

console.log(response.output_text);
```

Never place the key in browser code. Anyone could copy it and spend your money.

## Practical Applications

Keep the model name in configuration, log token usage per request, set `max` output limits, and add timeouts and retries. For chat UIs, stream the output (see [Streaming AI Responses](/topics/ai-development/streaming-responses)).

## Related Terminology

- **API key:** a secret string that identifies and bills your account.
- **Token:** the unit of billing for input and output text.
- **Rate limit:** a cap on requests or tokens per minute.
- **System/developer instructions:** high-priority guidance for the model.
- **Temperature:** a setting for how random the output is (not available on every model).

## Common Mistakes/Limitations

- **Exposing the key** in frontend code or a public repository.
- **No spending controls.** Set usage limits and alerts in the dashboard.
- **Assuming the API is stateless-free.** You must resend conversation history yourself unless you use a feature that stores it.
- **Copying old examples** with retired models or deprecated endpoints.
- **Skipping error handling** for rate limits and timeouts.
- **Sending sensitive data** without reviewing OpenAI's current data-use terms.

## Related Topics

- [OpenAI and GPT Models](/topics/ai-models/openai-gpt)
- [ChatGPT](/topics/ai-models/chatgpt)
- [Understanding AI APIs](/topics/ai-development/understanding-ai-apis)
- [API Keys and Authentication](/topics/ai-development/api-keys-and-authentication)
- [Streaming AI Responses](/topics/ai-development/streaming-responses)

## Summary

The OpenAI API is a pay-per-token web service for calling GPT and related models from your backend. It supports text, images, structured output, tool calling, streaming, embeddings and audio. Keep keys server-side, keep models configurable, monitor usage, and consult the official docs for current models, endpoints and pricing.
