---
description: LlamaIndex is a framework focused on connecting LLMs to your own data through loading, indexing and querying. Learn the core pipeline and when to pick it.
difficulty: intermediate
keywords: LlamaIndex, documents, nodes, index, query engine, retriever, RAG, data connectors, LlamaHub
related: ai-frameworks/langchain, ai-frameworks/introduction-to-ai-frameworks, rag/introduction-to-rag, rag/building-a-rag-pipeline, rag/how-rag-works
---

## Introduction

LLMs do not know your private documents, your product manuals or last week's reports. **LlamaIndex** is an open-source framework (Python and TypeScript) built around one job: getting your data into a form an LLM can use, and then answering questions over it. It is most often used for [retrieval-augmented generation (RAG)](/topics/rag/introduction-to-rag).

Its APIs have changed across releases, so this article focuses on the lasting concepts. Check the official docs for current imports and settings.

## Simple Definition

> **LlamaIndex** is a data framework that loads your documents, organizes them into an **index**, and gives you a **query engine** that retrieves relevant pieces and asks the LLM to answer from them.

## Why Is It Important?

- **Data-first design.** The hard part of most business AI apps is the data (PDFs, wikis, databases), not the prompt.
- **Many connectors.** Readers exist for files, web pages, databases and SaaS tools.
- **Good defaults.** A few lines can produce a working question-answering system, which is great for learning.
- **Room to grow.** You can customize chunking, retrieval, reranking and response style as quality demands increase.

## How Does It Work?

The pipeline is documents, then an index, then a query engine.

```mermaid
%% title: LlamaIndex: build the index, then query it
flowchart TD
    subgraph BUILD["Build the index"]
        direction TB
        SRC["Files, APIs, databases"]:::external --> DOC["Documents"]:::service
        DOC --> ND["Nodes (chunks)"]:::service
        ND --> IDX[("Index: embeddings and store")]:::store
    end
    subgraph QUERY["Query engine"]
        direction TB
        UQ(["User question"]):::client --> RET["Retriever"]:::service
        RET --> TC["Top chunks"]:::service
        TC --> LLM["LLM"]:::ai
        LLM --> ANS(["Answer with sources"]):::ok
    end
    IDX -. "searched by" .-> RET
```

| Concept | Meaning |
|---|---|
| **Document** | A source item such as a PDF or web page, plus metadata |
| **Node** | A chunk of a document; the unit that is embedded and retrieved |
| **Index** | A structure that makes nodes searchable, commonly a vector index built from [embeddings](/topics/embeddings/vector-embeddings) |
| **Retriever** | Finds the nodes most relevant to a question |
| **Response synthesizer** | Combines retrieved nodes and the question into a prompt for the LLM |
| **Query engine** | Retriever plus synthesizer: ask a question, get an answer |
| **Chat engine** | A query engine that also keeps conversation history |

Under the hood this is the same loop described in [How RAG Works](/topics/rag/how-rag-works): retrieve, augment, generate. LlamaIndex also supports agents that treat query engines as tools, and it offers workflow features for multi-step logic, but its identity remains data connection.

## Real-World Examples

- **HR policy bot:** index handbooks and policy PDFs, then answer employee questions with the source page.
- **Developer docs assistant:** index a documentation site so users ask questions in plain English.
- **Contract search:** split contracts into clauses, attach metadata such as date and party, and filter during retrieval.

## Practical Applications

- Question answering over private documents.
- Summarizing large collections of files.
- Combining several data sources (documents plus a SQL database) behind one question interface.
- Building the retrieval layer that another agent framework calls as a tool.

## Code Examples

The classic minimal example. The pattern of loading, indexing and querying is stable; verify import paths and how your model and embedding provider are configured in the current docs, since defaults depend on your setup and keys.

```python
from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

# 1. Load: read every file in ./data into Document objects
documents = SimpleDirectoryReader("data").load_data()

# 2. Index: chunk, embed and store them (needs a configured embedding model)
index = VectorStoreIndex.from_documents(documents)

# 3. Query: retrieve relevant chunks and ask the LLM to answer
query_engine = index.as_query_engine()
response = query_engine.query("What is our refund policy?")
print(response)
```

For production you would typically persist the index or use an external vector database rather than rebuilding it on every start. Also make sure to review where your document text is sent, since embedding and answering normally call external model APIs.

## When to Choose It (and When Not To)

| Choose LlamaIndex when | Look elsewhere when |
|---|---|
| Your core problem is "answer questions over my data" | You mostly need agent control flow (see [LangGraph](/topics/ai-frameworks/langgraph)) |
| You want a quick working RAG baseline | You only have a few short documents that fit in the prompt |
| You have many document types and sources | You want full manual control of every retrieval step |
| You plan to tune chunking and retrieval | Your app is a simple chatbot with no private data |

LlamaIndex and [LangChain](/topics/ai-frameworks/langchain) overlap and are sometimes used together. It is not an either-or choice.

## Related Terminology

- **RAG**: giving a model retrieved context at question time.
- **Chunking**: splitting documents into pieces.
- **Vector store**: a database of embeddings.
- **Reranking**: reordering retrieved chunks by relevance.
- **Metadata filtering**: restricting retrieval by attributes such as date.

## Common Mistakes / Limitations

- Trusting defaults for chunk size without testing on your own questions.
- Rebuilding the index on every run instead of persisting it.
- Skipping evaluation: a fluent answer is not necessarily a faithful one.
- Indexing sensitive documents without checking where text is sent.
- Using old tutorials; module paths have moved between versions.

## Related Topics

[Introduction to RAG](/topics/rag/introduction-to-rag), [How RAG Works](/topics/rag/how-rag-works), [Building a RAG Pipeline](/topics/rag/building-a-rag-pipeline), [LangChain](/topics/ai-frameworks/langchain), [Introduction to AI Frameworks](/topics/ai-frameworks/introduction-to-ai-frameworks).

## Summary

LlamaIndex turns your documents into something an LLM can answer from: load documents, build an index, query through an engine. It is strongest when your data is the main challenge. Learn the pipeline, keep an eye on chunking and evaluation, and rely on the official docs for current code.
