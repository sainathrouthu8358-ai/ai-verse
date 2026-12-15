---
description: A practical guide to choosing between AI frameworks, platforms and local tools, with a decision table by use case and the advice to start without a framework.
difficulty: intermediate
keywords: compare frameworks, LangChain, LlamaIndex, LangGraph, CrewAI, Vercel AI SDK, n8n, Dify, Ollama, choosing tools
related: ai-frameworks/introduction-to-ai-frameworks, ai-frameworks/langchain, ai-frameworks/llamaindex, ai-frameworks/vercel-ai-sdk
---

## Introduction

There are many AI frameworks and new ones keep appearing. Picking by hype leads to regret. A better approach is to start from your problem, then choose the lightest tool that solves it. This article gives a way to do that.

## Simple Definition

> **Comparing frameworks** means matching a tool's strengths (data handling, agents, UI, visual building, local running) to what your project actually needs.

## Why Is It Important?

- A framework adds a layer you must learn, debug and keep up to date.
- Tools in this field change quickly, so a heavy dependency can age badly.
- The wrong choice can mean rewriting later.

## How Does It Work?

First ask the questions in order:

```mermaid
%% title: Choosing a tool
flowchart TD
    S(["New AI project"]):::client --> Q1{"Can a direct API call do it?"}
    Q1 -- "Yes" --> SDK(["Start with the provider SDK, no framework"]):::ok
    Q1 -- "No" --> Q2{"What is the main need?"}
    Q2 -- "Web chat UI" --> V["Vercel AI SDK"]:::service
    Q2 -- "Your documents" --> L["LlamaIndex"]:::service
    Q2 -- "Stateful agents" --> G["LangGraph"]:::service
    Q2 -- "App automation" --> N["n8n"]:::service
```

### Decision table by use case

| Use case | Good candidates | Notes |
|---|---|---|
| Single prompt, summarising, classifying | Provider SDK, no framework | Simplest, easiest to debug |
| Streaming chat in a TypeScript web app | [Vercel AI SDK](/topics/ai-frameworks/vercel-ai-sdk) | Fits frontend developers |
| In-app assistant that edits UI state | [CopilotKit](/topics/ai-frameworks/copilotkit) | React-centred |
| Q&A over your documents | [LlamaIndex](/topics/ai-frameworks/llamaindex) or a hosted RAG platform | Data connectors and retrieval focus |
| General composition of model calls and tools | [LangChain](/topics/ai-frameworks/langchain) | Broad, many integrations |
| Long-running, stateful, controllable agents | [LangGraph](/topics/ai-frameworks/langgraph) | Explicit graph of steps |
| Role-based agent teams | [CrewAI](/topics/ai-frameworks/crewai) or [AutoGen](/topics/ai-frameworks/autogen) | Easy to over-use |
| Enterprise app in .NET or Java | [Semantic Kernel](/topics/ai-frameworks/semantic-kernel) | Fits those ecosystems |
| Automating work across services | [n8n](/topics/ai-frameworks/n8n) | Visual, many integrations |
| Quick visual LLM apps for teams | [Dify](/topics/ai-frameworks/dify) or [Flowise](/topics/ai-frameworks/flowise) | Prototypes and internal tools |
| Private or offline experiments | [Ollama](/topics/ai-frameworks/ollama) or [LM Studio](/topics/ai-frameworks/lm-studio) | Limited by your hardware |
| Running and tuning open models in Python | [Hugging Face Transformers](/topics/ai-frameworks/hugging-face-transformers) | Most control |
| Sharing tools across AI apps | [MCP](/topics/ai-frameworks/mcp) | A protocol, not a framework |

## Start Without a Framework

For a first project, call the model API directly, stream the response, and write your own small functions for retrieval and tools. You will understand every line, errors are easier to trace, and you will learn what a framework would actually be saving you. Add a framework when you feel a specific pain, such as repeating the same retrieval code, needing durable agent state, or wanting many integrations.

## Real-World Examples

- A WordPress developer adds an AI summary button: a direct API call from a server route is enough.
- A company wants a policy chatbot quickly: a visual platform or a RAG-focused library saves time.
- A team builds a multi-step research agent with retries and human approval: a graph-based framework starts to pay off.

## Practical Applications

Before adopting a tool, check: how actively it is maintained, how good its documentation is, whether it locks you into a vendor, how easy it is to test and observe, and how hard it would be to remove.

## Related Terminology

- **Abstraction:** a layer that hides detail; useful until it hides something you need.
- **Vendor lock-in:** difficulty moving away from a provider or platform.
- **Observability:** the ability to see what happened inside a run: prompts, tool calls and costs.

## Common Mistakes and Limitations

- **Adopting a framework on day one** for a simple task.
- **Choosing by popularity.** Fit matters more than buzz.
- **Stacking several frameworks** that overlap.
- **Following outdated tutorials.** APIs change often; read current documentation.
- **Ignoring that things change.** Features, names and the landscape shift, so any comparison, including this one, is a starting point.

## Related Topics

- [Introduction to AI Frameworks](/topics/ai-frameworks/introduction-to-ai-frameworks)
- [LangChain](/topics/ai-frameworks/langchain)
- [LlamaIndex](/topics/ai-frameworks/llamaindex)
- [Vercel AI SDK](/topics/ai-frameworks/vercel-ai-sdk)

## Summary

Choose by problem, not popularity. Begin with a plain API call, and add a framework only when a concrete need appears. Use the table above as a map, and expect the landscape to keep changing.
