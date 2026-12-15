---
description: Why AI frameworks exist, what they give you, and how to decide whether your project needs one at all.
difficulty: beginner
keywords: AI frameworks, LangChain, LlamaIndex, SDK, orchestration, abstraction, LLM application, build vs buy
related: ai-development/understanding-ai-apis, ai-agents/introduction-to-ai-agents, ai-frameworks/langchain, ai-frameworks/llamaindex, ai-frameworks/comparing-ai-frameworks
---

## Introduction

Calling an LLM API is easy: send text, get text back. Building a real application is harder. You need to manage prompts, remember conversation history, search your documents, call tools, retry failures, and stream answers to a browser. An **AI framework** is a library that packages solutions to these repeating problems so you do not rebuild them for every project.

If you come from frontend or WordPress work, think of frameworks like React or a WordPress plugin ecosystem: they save time on common patterns, but they also add concepts to learn and a dependency to maintain.

## Simple Definition

> An **AI framework** is a code library (or platform) that gives you ready-made building blocks for LLM applications: model calls, prompts, data retrieval, tools, memory, and workflows.

## Why Is It Important?

- **Less boilerplate.** Common tasks such as splitting documents, calling tools in a loop, or switching between model providers come built in.
- **Shared vocabulary.** Teams and tutorials use the same terms (chains, agents, retrievers, nodes), which makes onboarding easier.
- **Faster prototypes.** You can reach a working demo in an afternoon.
- **Ecosystem.** Integrations with vector databases, model providers and monitoring tools are often already written.

## How Does It Work?

Most frameworks sit between your application code and the model provider, adding layers of convenience.

```mermaid
%% title: Where a framework sits in an AI app
flowchart TD
    APP(["Your app"]):::client --> FW["AI framework"]:::service
    FW -- "prompts and responses" --> MP["Model provider API"]:::external
    FW -- "embeddings and search" --> VDB[("Vector database")]:::store
    FW -- "function calls" --> TL["Tools, APIs and functions"]:::external
```

Frameworks generally offer some mix of these building blocks:

| Building block | What it does |
|---|---|
| Model wrapper | One interface for many providers |
| Prompt templates | Reusable prompts with variables |
| Retrieval | Load, split, index and search your documents |
| Tools | Let the model call your functions |
| Memory / state | Keep conversation or task data between steps |
| Orchestration | Control the order of steps, loops and branches |
| Observability | Trace what happened in each step |

### Kinds of tools

Not everything labeled "framework" is the same kind of thing:

| Kind | Examples | Best for |
|---|---|---|
| General orchestration libraries | LangChain, LangGraph | Chains and agent workflows |
| Data-focused libraries | LlamaIndex | Connecting an LLM to your documents |
| Multi-agent libraries | CrewAI, AutoGen | Several agents collaborating |
| Enterprise SDKs | Semantic Kernel | Adding AI to existing .NET, Python or Java apps |
| Web UI toolkits | Vercel AI SDK | Streaming AI into web apps |
| Visual platforms | n8n, Dify, Flowise | Low-code workflows |
| Local runtimes | Ollama, LM Studio | Running open models yourself |

## Real-World Examples

- A team building a document Q&A bot uses a data-focused framework to load PDFs, build an index and answer questions with citations.
- A startup building a research agent uses a graph-based library to model steps such as "search", "read", "draft" and "review", with explicit state.
- A Next.js developer uses a web toolkit just to stream chat responses into a React component, and nothing else.
- A solo developer writes plain `fetch` calls to one provider because the app only needs a single prompt and a single answer.

## Practical Applications

- Prototyping a retrieval-augmented generation ([RAG](/topics/rag/introduction-to-rag)) app quickly.
- Building agents that use [tool calling](/topics/ai-agents/tool-calling).
- Swapping model providers without rewriting application code.
- Adding tracing so you can debug why an agent made a decision.

## When You Do Not Need a Framework

A framework is optional. Strongly consider calling the provider's SDK directly when:

- Your app makes one or two model calls with a fixed prompt.
- You want to fully understand and control every request.
- Your needs are mostly [streaming](/topics/ai-development/streaming-responses) and simple [function calling](/topics/ai-development/function-calling).
- You are still learning: raw API calls teach you what frameworks hide.

A common path is to start with direct API calls, notice which parts you keep rewriting, and only then adopt a framework for those parts.

## Code Examples

The "no framework" baseline is just an HTTP request. This shows how little is needed for a basic call. The URL, headers and body shape differ by provider, so check your provider's docs for the exact format.

```js
// Generic pattern: send messages to a provider's chat endpoint.
// Replace the URL, auth header and body fields with your provider's documented ones.
const res = await fetch(PROVIDER_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.API_KEY}`,
  },
  body: JSON.stringify({
    model: "your-model-name",
    messages: [{ role: "user", content: "Explain RAG in one sentence." }],
  }),
});
const data = await res.json();
console.log(data);
```

Frameworks wrap this pattern, then add retrieval, tools and workflows on top.

## Related Terminology

- **SDK** (software development kit): a library for calling one service, such as a model provider.
- **Orchestration**: controlling the order and flow of multiple AI steps.
- **Abstraction**: a simpler interface that hides details underneath.
- **Vendor lock-in**: being tied to one provider or library because switching is costly.
- **Observability**: tools to see what your AI app did and why.

## Common Mistakes / Limitations

- **Adopting a framework too early**, before you know what your app needs.
- **Fast-changing APIs.** Many AI libraries have had breaking changes, so tutorials go stale quickly. Always check the official docs for current imports and versions.
- **Hidden behavior.** Abstractions can hide the real prompt being sent, making bugs harder to find. Log the final prompts.
- **Too many layers.** Stacking several frameworks multiplies complexity.
- **Assuming a framework makes the AI smarter.** It organizes your code; the model's quality is unchanged.

## Related Topics

[LangChain](/topics/ai-frameworks/langchain), [LlamaIndex](/topics/ai-frameworks/llamaindex), [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks), [Introduction to AI Agents](/topics/ai-agents/introduction-to-ai-agents), [Understanding AI APIs](/topics/ai-development/understanding-ai-apis).

## Summary

AI frameworks package repeating needs: model access, prompts, retrieval, tools, state and workflows. They speed up prototypes and give teams shared concepts, but they add dependencies and move quickly. For simple apps, direct API calls are often enough. Learn the raw pattern first, then adopt a framework where it removes real repetition.
