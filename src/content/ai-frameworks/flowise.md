---
description: Learn what Flowise is, a drag-and-drop builder for LLM flows, how chatflows and agentflows work, and when to use it instead of code.
difficulty: beginner
keywords: Flowise, drag and drop, chatflow, agentflow, LangChain, low-code, visual builder, RAG
related: ai-frameworks/dify, ai-frameworks/n8n, ai-frameworks/langchain, ai-frameworks/comparing-ai-frameworks
---

## Introduction

Code frameworks such as [LangChain](/topics/ai-frameworks/langchain) let you chain a model, a prompt, a memory and a document search together. But reading about those pieces is different from seeing them. **Flowise** turns those same kinds of pieces into boxes you drag onto a canvas and connect with lines, so the structure of your app is visible at a glance.

## Simple Definition

> **Flowise** is an open-source visual builder where you assemble LLM applications by connecting components on a canvas, then expose the result as a chat widget or API.

## Why Is It Important?

- **Learning tool.** Seeing a model, memory and retriever wired together makes framework concepts concrete before you write code.
- **Fast prototypes.** Try a different model or vector store by swapping one node.
- **Easy sharing.** A flow can be called from a website through an embeddable chat widget or an HTTP endpoint.
- **Familiar to web developers.** Calling a flow from your own frontend is just a request to an API.

## How Does It Work?

Each node represents a component: a chat model, a prompt template, a document loader, a text splitter, an embedding model, a vector store, a memory, or a tool. Many of these correspond to ideas from code frameworks, and the project has historically been closely associated with the LangChain ecosystem. Flowise generally describes flows in two styles: simpler chat-oriented flows, and more agent-oriented flows where a model decides which tools to use. Check the current documentation for how these are named and organised.

```mermaid
%% title: Chat with your PDF in Flowise
flowchart TD
    subgraph ING["Indexing flow"]
        direction TB
        DL["Document loader: PDF"]:::service --> TS["Text splitter"]:::service
        TS --> EM["Embedding model"]:::ai
        EM --> VS[("Vector store")]:::store
    end
    subgraph CHAT["Question flow"]
        direction TB
        UQ(["User question"]):::client --> RTV["Retriever"]:::service
        RTV --> CM["Chat model with prompt"]:::ai
        CM --> ANS(["Answer in chat widget or API"]):::ok
    end
    VS -. "searched by" .-> RTV
```

Concepts to know:

| Concept | Meaning |
|---|---|
| Node | A single component on the canvas |
| Edge | A line carrying output of one node into another |
| Credential | A stored API key used by nodes |
| Memory | Keeps earlier messages so conversation continues |
| Prediction API | The endpoint through which your app sends a question to a flow |

## Real-World Examples

- A website helper answering questions from a company's FAQ pages.
- An internal tool that searches a folder of meeting notes.
- A small agent that can call a weather or calendar tool and reply in chat.

## Practical Applications

1. Start a new flow and add a chat model node with your credentials.
2. Add a prompt template giving the assistant a clear role.
3. Add memory so follow-up questions work.
4. For document Q&A, add loader, splitter, embeddings and a vector store.
5. Test in the built-in chat panel, then embed the widget or call the API from your site.

## Related Terminology

- **Canvas:** the drag-and-drop workspace.
- **Embedding:** a list of numbers capturing the meaning of text, used for similarity search.
- **Vector store:** a database that finds similar embeddings.
- **Self-hosting:** running the tool on your own machine or server.

## Common Mistakes and Limitations

- **Exposing a flow publicly without protection.** An open endpoint can run up model costs; use authentication and rate limits.
- **Assuming visual means simple.** Large canvases become hard to read and debug.
- **Weak retrieval settings.** Poor chunk sizes or too few retrieved passages cause weak answers.
- **Version drift.** Components and options change between releases; keep notes on what your flow depends on.
- **Production needs.** Testing, logging and access control still need planning.

## Related Topics

- [Dify](/topics/ai-frameworks/dify)
- [n8n](/topics/ai-frameworks/n8n)
- [LangChain](/topics/ai-frameworks/langchain)
- [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks)

## Summary

Flowise lets you build LLM flows by connecting components visually. It is excellent for learning how the parts fit together and for quick prototypes. For long-lived products with custom logic and automated tests, you will likely move to code.
