---
description: Learn what Dify is, an open-source platform for building LLM apps visually, including its workflows, knowledge bases and when to use it.
difficulty: beginner
keywords: Dify, LLM app platform, workflow, knowledge base, RAG, chatbot, low-code, open source
related: ai-frameworks/flowise, ai-frameworks/n8n, ai-frameworks/langchain, ai-frameworks/comparing-ai-frameworks
---

## Introduction

Building an AI app usually involves the same parts: prompts, a model, some documents to search, and an interface or API for users. **Dify** is an open-source platform that gives you these as a ready-made visual environment, so you can assemble and ship an LLM app without writing the plumbing.

## Simple Definition

> **Dify** is a platform with a web interface for designing, testing and publishing LLM applications such as chatbots, document Q&A and multi-step workflows.

## Why Is It Important?

- **Everything in one place.** Prompt editing, model selection, document upload, testing and deployment live in one tool.
- **Non-developers can contribute.** A teammate can tune prompts or update documents without touching code.
- **Fast RAG.** Upload documents and get a working question-answering app, a pattern covered under Retrieval-Augmented Generation (RAG: letting a model look up your documents before answering).
- **Developer access.** Apps are typically exposed through an API, so your own frontend can call them.

## How Does It Work?

You choose an app type and configure it. Typical building blocks:

| Block | Purpose |
|---|---|
| Model provider settings | Connect hosted or local models; swap one for another |
| Prompt editor | Write system instructions with variables |
| Knowledge base | Upload documents; the platform splits, embeds and indexes them |
| Workflow canvas | Chain nodes: LLM call, retrieval, conditions, code, HTTP request |
| Tools | Let the model call outside services |
| Publishing | Share a web page, embed a widget, or call an API |

```mermaid
%% title: Document Q&A app built visually in Dify
flowchart TD
    Q(["User question"]):::client --> KR["Knowledge retrieval node"]:::service
    KB[("Your uploaded files")]:::store -- "matching passages" --> KR
    KR --> LN["LLM node: prompt plus passages"]:::ai
    LN --> AN["Answer with sources"]:::service
    AN --> PUB(["Published web app or API"]):::ok
```

You can self-host it or use a hosted offering; check the project's current documentation and licence for details.

## Real-World Examples

- An internal HR assistant answering from policy documents.
- A support bot grounded in a product manual.
- A workflow that takes a product description and produces marketing variants for review.

## Practical Applications

1. Create an app and select a model.
2. Upload a small, clean set of documents to a knowledge base.
3. Write a prompt that tells the model to answer only from retrieved text and say when it does not know.
4. Test with real questions, including ones the documents cannot answer.
5. Publish, then review logs to find weak answers.

## Related Terminology

- **Knowledge base:** the indexed collection of your documents.
- **Chunking:** splitting documents into pieces small enough to retrieve.
- **Workflow node:** one step on the canvas.
- **LLMOps:** the practice of monitoring and improving LLM apps in production; platforms like this include logs and annotations for it.

## Common Mistakes and Limitations

- **Poor source documents.** Messy or outdated files give poor answers regardless of the tool.
- **Expecting full control.** A platform fixes certain design choices; unusual retrieval or agent logic may need code.
- **Skipping evaluation.** A demo that works on three questions is not a tested app.
- **Ignoring hosting and security.** Self-hosting means you own updates, backups and access control.
- **Lock-in.** Workflows live in the platform's format; moving them to a code framework later means rebuilding.

## Related Topics

- [Flowise](/topics/ai-frameworks/flowise)
- [n8n](/topics/ai-frameworks/n8n)
- [LangChain](/topics/ai-frameworks/langchain)
- [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks)

## Summary

Dify bundles prompts, models, knowledge bases and workflows into one visual platform. It is a good fit for quickly shipping document Q&A and simple LLM workflows, and for teams mixing technical and non-technical members. When you need fine-grained custom logic, a code framework gives more control.
