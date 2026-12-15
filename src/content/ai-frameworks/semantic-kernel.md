---
description: Microsoft Semantic Kernel is an SDK for adding AI capabilities to .NET, Python and Java applications through plugins, prompts and planning. Learn when it fits.
difficulty: intermediate
keywords: Semantic Kernel, Microsoft, SDK, plugins, kernel, .NET, C#, Java, function calling, enterprise
related: ai-frameworks/introduction-to-ai-frameworks, ai-frameworks/autogen, ai-frameworks/langchain, ai-development/function-calling, ai-agents/tool-calling
---

## Introduction

Many companies run their software on .NET or Java, not Python or JavaScript. **Semantic Kernel** is an open-source SDK from Microsoft that brings LLM features to those ecosystems (it supports C#/.NET, Python and Java), with an eye on enterprise needs such as dependency injection, telemetry and security.

Its API has evolved, including how agents are built on top of it, and Microsoft's wider agent tooling has been changing. Check the official docs for current package names and recommended patterns.

## Simple Definition

> **Semantic Kernel** is an SDK where a central **kernel** object holds your AI services and **plugins** (your existing code exposed as functions), so a model can call your business logic safely.

## Why Is It Important?

- **Fits existing stacks.** You add AI into an existing C# or Java application using patterns your team already knows.
- **Your code as tools.** Ordinary methods become callable by the model through [function calling](/topics/ai-development/function-calling).
- **Provider flexibility.** A common interface covers several model providers, including cloud and local options.
- **Enterprise features.** Logging, filters and integration with common application frameworks suit larger teams.

## How Does It Work?

| Concept | Meaning |
|---|---|
| **Kernel** | The central object that holds AI services, plugins and settings |
| **AI service / connector** | A connection to a chat or embedding model provider |
| **Plugin** | A group of functions the model can use, such as `OrderPlugin.GetStatus` |
| **Function** | Either native code or a prompt-based function (a templated prompt) |
| **Prompt template** | A prompt with variables and optional function calls |
| **Filters** | Hooks that run before or after function calls, useful for logging and approvals |
| **Memory / vector store** | Abstractions for storing embeddings for retrieval |
| **Agents** | Higher-level components that use the kernel to pursue goals (check docs for current status) |

```mermaid
%% title: Plugin-based request flow
sequenceDiagram
    autonumber
    participant K as Kernel
    participant M as Model
    participant P as Plugin code
    Note over K: User request arrives
    K->>M: Prompt, functions
    M-->>K: Call function X
    K->>P: Invoke the function
    P-->>K: Result
    K->>M: Result
    M-->>K: Final answer
    Note over K: Answer returned to user
```

This is the standard [tool calling](/topics/ai-agents/tool-calling) loop. The kernel handles the function descriptions sent to the model and invokes your code when the model requests it. Older versions of Semantic Kernel included separate "planner" components that asked the model to design a multi-step plan; modern guidance has largely favored built-in function calling, so check the current docs before relying on planners.

## Real-World Examples

- **Internal operations assistant:** an ASP.NET service exposes plugins for "look up invoice", "create ticket" and "check inventory", and employees ask in natural language.
- **Java backend enhancement:** a bank adds a summarization feature to an existing service, using filters to log every model call for compliance.
- **Hybrid app:** prompt functions handle writing tasks while native functions handle calculations.

## Practical Applications

- Adding chat or summarization to existing enterprise applications.
- Exposing internal APIs to an LLM with controlled permissions.
- Teams in Microsoft-centric environments using Azure-hosted models.

## Code Examples

The stable idea is "build a kernel, register a plugin, let the model call it". Exact class, attribute and method names differ by language and version, so this outline is deliberately conceptual:

```text
1. Create a kernel and register a chat-model service (provider + key).
2. Write a plugin class whose methods are annotated with descriptions
   (the descriptions are what the model reads to decide when to call them).
3. Add the plugin to the kernel.
4. Send a chat request with automatic function calling enabled.
5. The model may request your function; the kernel runs it and returns the
   result to the model, which writes the final answer.
```

Follow the official quick-start for your language for working code. Write clear descriptions for each function, because the model chooses tools based on them.

## When to Choose It (and When Not To)

| Choose Semantic Kernel when | Choose something else when |
|---|---|
| Your app is in .NET or Java | You work in Python or TypeScript and want the biggest example pool ([LangChain](/topics/ai-frameworks/langchain)) |
| You want enterprise patterns and telemetry | You are building a quick personal prototype |
| You are in the Azure/Microsoft ecosystem | You mainly need multi-agent conversation ([AutoGen](/topics/ai-frameworks/autogen)) |
| You expose existing business logic as tools | A simple direct API call is enough |

## Related Terminology

- **Plugin**: a collection of functions available to the model.
- **Connector**: an integration with a model or data service.
- **Dependency injection**: a pattern for supplying services to code, common in .NET and Java.
- **Filter**: middleware around function calls.
- **Function calling**: the model asking your code to run a function.

## Common Mistakes / Limitations

- Exposing destructive functions (delete, pay, send) without approval filters.
- Writing vague function descriptions, so the model picks the wrong tool.
- Depending on older planner APIs that may be deprecated.
- Mixing code samples from different languages or versions, since feature parity between languages can vary.
- Sending sensitive data to a provider without checking data-handling terms.

## Related Topics

[Introduction to AI Frameworks](/topics/ai-frameworks/introduction-to-ai-frameworks), [AutoGen](/topics/ai-frameworks/autogen), [LangChain](/topics/ai-frameworks/langchain), [Function Calling](/topics/ai-development/function-calling), [Tool Calling](/topics/ai-agents/tool-calling).

## Summary

Semantic Kernel brings LLM features into .NET, Python and Java applications by combining a kernel, model connectors and plugins that wrap your existing code. It suits enterprise teams and Microsoft-centric stacks. Write good function descriptions, guard risky actions with filters, and confirm current APIs in the official docs.
