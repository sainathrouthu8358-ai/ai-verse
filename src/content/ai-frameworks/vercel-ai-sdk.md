---
description: The Vercel AI SDK is a TypeScript toolkit for calling models, streaming responses and building chat interfaces in web apps. Learn its core ideas and when it fits.
difficulty: intermediate
keywords: Vercel AI SDK, streamText, generateText, useChat, streaming, TypeScript, Next.js, React, provider, tools
related: ai-development/streaming-responses, ai-development/server-sent-events, ai-development/function-calling, ai-frameworks/introduction-to-ai-frameworks, ai-frameworks/copilotkit
---

## Introduction

If you build websites, the hard parts of AI are often not the model but the web plumbing: streaming text to the browser, updating the UI as chunks arrive, handling errors and switching providers. The **Vercel AI SDK** is an open-source TypeScript toolkit aimed at exactly this. It works with frameworks such as Next.js, and also with other JavaScript environments, and is not limited to apps hosted on Vercel.

This SDK has had major version changes, and function names, hook options and message formats have shifted between them. This article covers the concepts; confirm current details in the official docs.

## Simple Definition

> The **Vercel AI SDK** gives TypeScript developers a consistent way to call many AI providers, stream results, define tools, and connect it all to chat UIs.

## Why Is It Important?

- **Web-first.** It is designed around the browser-and-server flow that frontend developers already know.
- **Streaming made simple.** Streaming is a first-class feature, building on [SSE-style streaming](/topics/ai-development/streaming-responses).
- **Provider-agnostic.** One API surface for several model providers, so switching models is mostly a configuration change.
- **Typed.** Good TypeScript support, including schemas for structured output and tool inputs.
- **UI helpers.** Ready-made hooks reduce chat-interface boilerplate.

## How Does It Work?

The SDK is usually described in two layers.

| Layer | Purpose |
|---|---|
| **Core (server side)** | Functions to generate text, stream text, produce structured objects and call tools |
| **UI (client side)** | Hooks and helpers for frameworks like React that manage messages, input and streaming state |

```mermaid
%% title: Streaming chat with the AI SDK
sequenceDiagram
    autonumber
    participant B as Browser UI
    participant R as API route and SDK core
    participant P as Provider
    B->>R: Send messages
    R->>P: streamText sends the prompt
    loop While the model generates
        P-->>R: Next chunk
        R-->>B: Stream part
        Note over B: Live update
    end
```

### Key concepts

- **`generateText`**: send a prompt, wait, get the full text back. Good for background jobs and short outputs.
- **`streamText`**: returns a stream so text can be shown as it is produced. Good for chat.
- **Structured output**: describe the shape you want with a schema (commonly with a validation library such as Zod) and receive typed data. See [Structured Output](/topics/prompt-engineering/structured-output).
- **Tools**: you define functions with a description and an input schema, and the model can request them, following the general [function calling](/topics/ai-development/function-calling) pattern. The SDK can run a multi-step loop where the model calls a tool, receives the result, and continues.
- **Providers**: small adapter packages that connect the SDK to a specific model service.
- **Chat UI hooks**: client-side helpers that keep the message list, the input value and the loading state in sync with the stream.

## Real-World Examples

- **Support chat widget:** a React component shows answers appearing word by word, with a stop button.
- **Content tool:** a form that streams a draft product description into a text area.
- **Assistant with tools:** a chat that can call "get order status" in your backend and explain the result.

## Practical Applications

- Chat interfaces and writing assistants in Next.js or other JavaScript apps.
- Swapping between providers for cost or quality testing.
- Extracting structured data (such as a JSON record) from user text.
- Adding AI features to an existing frontend codebase without learning a Python stack.

## Code Examples

A server-side sketch of the two core calls. The function names `generateText` and `streamText` are core to the SDK, but how you specify the model (provider package or model string) and how you convert a stream into an HTTP response have changed across versions, so those parts are left as placeholders. Follow the current official docs for them.

```ts
import { generateText, streamText } from "ai";

// `model` comes from a provider package or configuration, per the docs.
declare const model: any;

// 1. One-shot: wait for the full answer
const { text } = await generateText({
  model,
  prompt: "Give me three names for a developer newsletter.",
});
console.log(text);

// 2. Streaming: handle chunks as they arrive
const result = streamText({
  model,
  prompt: "Explain embeddings to a frontend developer.",
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk); // in a web app, forward chunks to the browser instead
}
```

Keep API keys on the server. Never call the provider directly from browser code.

## When to Choose It (and When Not To)

| Choose the AI SDK when | Choose something else when |
|---|---|
| You build in TypeScript and care about streaming UIs | Your backend is Python-only (use the provider SDK or a Python framework) |
| You want to switch providers easily | You need heavy RAG tooling (consider [LlamaIndex](/topics/ai-frameworks/llamaindex)) |
| You need typed tools and structured output | You need complex stateful agent graphs ([LangGraph](/topics/ai-frameworks/langgraph)) |
| You want less chat-UI boilerplate | You need a full in-app copilot with deep UI actions ([CopilotKit](/topics/ai-frameworks/copilotkit)) |

## Related Terminology

- **Streaming**: sending output in small pieces as it is generated.
- **Provider**: a company or service that hosts models.
- **Schema**: a description of the required shape of data.
- **Tool call**: a model's request for your function to run.
- **Edge / serverless function**: short-lived server code often used to host AI routes.

## Common Mistakes / Limitations

- Exposing API keys to the client.
- Copying examples from a different major version of the SDK.
- Forgetting serverless time limits on long generations.
- Trusting model-produced JSON without validating it.
- Expecting the SDK to supply retrieval, memory or evaluation; it focuses on calls, streaming and UI.

## Related Topics

[Streaming AI Responses](/topics/ai-development/streaming-responses), [Server-Sent Events (SSE)](/topics/ai-development/server-sent-events), [Function Calling](/topics/ai-development/function-calling), [CopilotKit](/topics/ai-frameworks/copilotkit), [Introduction to AI Frameworks](/topics/ai-frameworks/introduction-to-ai-frameworks).

## Summary

The Vercel AI SDK is a TypeScript toolkit for web developers: a provider-neutral core for generating, streaming and tool calling, plus UI helpers for chat. It is a natural fit for frontend-leaning teams, and less suited to heavy RAG or complex agent orchestration. Keep keys server-side, validate structured output, and rely on the official docs for current syntax.
