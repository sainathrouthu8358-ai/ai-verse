---
description: LangChain is a popular open-source framework for composing LLM applications from models, prompts, tools and retrievers. Learn its core concepts and when to use it.
difficulty: intermediate
keywords: LangChain, chains, runnables, LCEL, prompt templates, retrievers, tools, output parsers, LangSmith
related: ai-frameworks/introduction-to-ai-frameworks, ai-frameworks/langgraph, ai-frameworks/llamaindex, prompt-engineering/prompt-templates, prompt-engineering/prompt-chaining
---

## Introduction

**LangChain** is an open-source framework (available for Python and JavaScript/TypeScript) for building applications on top of LLMs. Its idea is simple: most LLM apps are made of the same parts, such as a model, a prompt, some data, some tools, so it provides standard interfaces for each part and ways to connect them.

LangChain changes quickly. Package layout, import paths and recommended patterns have shifted several times, so treat this article as a map of concepts and check the official documentation for the current code.

## Simple Definition

> **LangChain** is a toolkit of standard building blocks (models, prompts, parsers, retrievers, tools) that you connect into a pipeline, called a chain, to build an LLM application.

## Why Is It Important?

- **One interface, many providers.** You can write against a common chat-model interface and swap providers with small changes.
- **Large integration catalog.** Connectors exist for many vector databases, document loaders and tools.
- **Common patterns included.** RAG, tool-using agents and structured output are well-documented use cases.
- **Tooling for debugging.** Its companion tracing platform, LangSmith, records each step of a run so you can inspect it.
- **Widely used, so lots of examples exist.** That helps when learning, though older examples may be outdated.

## How Does It Work?

A chain passes data through a series of steps, each step's output becoming the next one's input.

```mermaid
%% title: A LangChain pipeline, with an optional retriever
flowchart TD
    Q(["User question"]):::client --> RT["Retriever (optional)"]:::service
    RT -- "search" --> VS[("Vector store")]:::store
    VS -- "relevant chunks" --> PT["Prompt template"]:::service
    Q -- "question" --> PT
    PT -- "filled prompt" --> CM["Chat model"]:::ai
    CM -- "model text" --> OP["Output parser"]:::service
    OP --> ANS(["Answer"]):::ok
```

### Core concepts

| Concept | Meaning |
|---|---|
| Chat model | A wrapper around an LLM provider |
| Prompt template | A prompt with placeholders filled at runtime (see [Prompt Templates](/topics/prompt-engineering/prompt-templates)) |
| Output parser | Turns model text into structured data such as JSON |
| Document loader | Reads files, web pages or databases into documents |
| Text splitter | Cuts long documents into chunks |
| Embeddings and vector store | Make chunks searchable by meaning |
| Retriever | Returns the most relevant chunks for a query |
| Tool | A function the model may ask to call |
| Runnable | A component with a common interface (invoke, stream, batch) that can be composed |
| Agent | A loop where the model decides which tools to call |

Recent LangChain versions compose steps using the **LangChain Expression Language (LCEL)**, where components are joined with a pipe operator. Chaining prompts this way follows the idea in [Prompt Chaining](/topics/prompt-engineering/prompt-chaining).

For agents that need loops, branching and persistent state, the LangChain team recommends the separate [LangGraph](/topics/ai-frameworks/langgraph) library, so check current docs on which to use.

## Real-World Examples

- **Company knowledge assistant:** load internal docs, split, embed, store in a vector database, and answer questions with retrieved context.
- **Data extraction:** a prompt plus an output parser turns messy emails into structured records.
- **Support triage:** a chain classifies a ticket, then routes it to a different prompt per category.

## Practical Applications

- Building [RAG](/topics/rag/introduction-to-rag) systems with ready-made loaders and retrievers.
- Prototyping tool-using assistants.
- Standardizing code across a team that uses more than one model provider.
- Tracing and evaluating prompts during development.

## Code Examples

A minimal prompt, model and parser pipeline. Import paths and model-wrapper package names have changed between releases, so verify against the current official docs before copying.

```python
# Package names and imports shown here may differ in current versions.
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
# Import a chat model class for your chosen provider, per the docs, e.g.:
# from langchain_<provider> import Chat<Provider>

prompt = ChatPromptTemplate.from_template(
    "Explain {topic} to a frontend developer in two sentences."
)
model = ...  # create your provider's chat model here, per the docs
parser = StrOutputParser()

chain = prompt | model | parser      # the pipe connects the steps
print(chain.invoke({"topic": "embeddings"}))
```

The shape (template, model, parser, joined by `|`) is the stable idea. The surrounding imports are what tend to change.

## When to Choose It (and When Not To)

| Choose LangChain when | Avoid or reconsider when |
|---|---|
| You want many ready-made integrations | Your app is one prompt and one model call |
| You are prototyping RAG or agents fast | You need to see and control every request detail |
| Your team uses several providers | You dislike heavy abstraction layers |
| You want built-in tracing options | You mainly need data indexing (consider [LlamaIndex](/topics/ai-frameworks/llamaindex)) |

## Related Terminology

- **Chain**: a fixed sequence of steps.
- **Agent**: a model-driven loop that picks tools dynamically.
- **LCEL**: the pipe-based way to compose runnables.
- **Retriever**: a component that fetches relevant documents.
- **LangSmith**: LangChain's tracing and evaluation platform.

## Common Mistakes / Limitations

- Copying old tutorials whose imports no longer exist. Check the docs and your installed version.
- Using an agent when a fixed chain would be simpler and more predictable.
- Not logging the final prompt, which hides why an answer was wrong.
- Layering abstractions you do not understand; debugging becomes harder.
- Assuming it is required. Many production apps use the provider SDK directly.

## Related Topics

[Introduction to AI Frameworks](/topics/ai-frameworks/introduction-to-ai-frameworks), [LangGraph](/topics/ai-frameworks/langgraph), [LlamaIndex](/topics/ai-frameworks/llamaindex), [Prompt Templates](/topics/prompt-engineering/prompt-templates), [Building a RAG Pipeline](/topics/rag/building-a-rag-pipeline).

## Summary

LangChain provides standard parts (models, prompts, parsers, retrievers, tools) and a way to connect them into pipelines. It is strong for prototypes, RAG and multi-provider code, but it moves fast and can hide details. Learn the concepts, verify current syntax in the official docs, and use it only where it saves you real work.
