---
description: What a vector database is, why you might need one, and how it stores embeddings with metadata and searches them fast. A beginner's overview.
difficulty: beginner
keywords: vector database, vector store, index, metadata, ANN, Pinecone, Chroma, Qdrant, Weaviate, pgvector
related: embeddings/vector-search, embeddings/introduction-to-embeddings, embeddings/chromadb, embeddings/metadata-filtering, rag/storing-vectors
---

## Introduction

You have turned thousands of documents into embeddings. Where do you keep them, and how do you search them quickly? A **vector database** is a system built for exactly that job.

## Simple Definition

> A **vector database** stores embeddings together with their original content and metadata, and can quickly return the items nearest to a query vector.

Think of a normal database as a filing cabinet organised by labels, and a vector database as a map room where you ask "what is closest to this spot?"

## Why Is It Important?

- **Speed at scale.** Comparing a query to millions of vectors one by one is too slow. Vector databases use indexes for fast [approximate search](/topics/embeddings/vector-search).
- **Persistence.** Embeddings cost time and money to produce; you want to save them, not recompute them.
- **Convenience.** They handle storage, updates, filtering and sometimes embedding creation for you.
- **RAG backbone.** Most [RAG](/topics/rag/storing-vectors) systems store their chunks here.

## How Does It Work?

```mermaid
%% title: Life of data in a vector database
flowchart LR
    subgraph IDX["Index time"]
        direction TB
        D1["Documents"]:::client --> D2["Split into chunks"]:::service
        D2 --> D3["Embed each chunk"]:::ai
        D3 --> D4[("Store vector, text, metadata")]:::store
        D4 --> D5["Build index"]:::service
    end
    subgraph QRY["Query time"]
        direction TB
        Q1(["Query"]):::client --> Q2["Embed the query"]:::ai
        Q2 --> Q3["Search index"]:::store
        Q3 --> Q4["Apply filters"]:::service
        Q4 --> Q5(["Return top matches"]):::ok
    end
```

Each stored record usually has four parts:

| Part | Example |
|---|---|
| ID | `doc42-chunk3` |
| Vector | `[0.12, -0.53, ...]` |
| Payload (original content) | "To reset your password, go to..." |
| Metadata | `{"category": "billing", "year": 2026}` |

At query time, you embed the question with the **same model**, ask for the top *k* neighbours, and optionally narrow results with [metadata filtering](/topics/embeddings/metadata-filtering), for example "only billing articles from 2026".

**Options in broad terms:**

| Kind | Examples | Good for |
|---|---|---|
| Embedded / local library | [ChromaDB](/topics/embeddings/chromadb), [FAISS](/topics/embeddings/faiss) | Prototypes, small apps, learning |
| Managed cloud service | [Pinecone](/topics/embeddings/pinecone) | Minimal operations work |
| Open-source server | [Qdrant](/topics/embeddings/qdrant), [Weaviate](/topics/embeddings/weaviate) | Control, self-hosting, scale |
| Extension to an existing database | PostgreSQL with pgvector | Keeping everything in one system |

You do not always need a dedicated one. For a few thousand vectors, a NumPy array or an extension on your existing database can be enough.

## Real-World Examples

- A company chatbot stores 200,000 policy paragraphs and retrieves the best 5 per question.
- A media site stores article vectors and finds "more like this" in milliseconds.
- A store keeps product vectors with price and stock metadata, filtering "in stock under 50 dollars" while searching by meaning.

## Practical Applications

- Knowledge-base chatbots.
- Semantic site search.
- Recommendations and personalisation.
- Long-term memory for AI agents.

## Code Examples

A minimal example with the open-source ChromaDB library, which runs locally:

```python
import chromadb

client = chromadb.Client()                    # in-memory database
collection = client.create_collection("help") # like a table

# Add documents; Chroma embeds them with its default embedding model
collection.add(
    ids=["1", "2", "3"],
    documents=[
        "How to reset your account password",
        "Our refund policy for annual plans",
        "Setting up two-factor authentication",
    ],
    metadatas=[{"topic": "account"}, {"topic": "billing"}, {"topic": "account"}],
)

# Search by meaning, restricted to the "account" topic
results = collection.query(
    query_texts=["I forgot my login"],
    n_results=2,
    where={"topic": "account"},
)
print(results["documents"])
```

Steps: create a client, create a collection, add text with IDs and metadata, then query with plain text. The first run may download a default embedding model. The collection embeds both the documents and the query consistently, which avoids the classic model-mismatch mistake. See [ChromaDB](/topics/embeddings/chromadb) for more.

## Related Terminology

- **Collection / index / namespace:** a group of vectors searched together.
- **Payload:** stored content returned with a match.
- **Upsert:** insert or update a record.
- **ANN index:** structure enabling fast approximate search.
- **Hybrid search:** combining keyword and vector scores.

## Common Mistakes / Limitations

- Adopting a heavy database for a tiny dataset.
- Using different embedding models for storing and querying.
- Not storing original text and metadata, then being unable to show or filter results.
- Never re-embedding after a model change.
- Treating the database as the whole solution. Chunking quality and reranking often matter more.

## Related Topics

[Vector Search](/topics/embeddings/vector-search), [Metadata Filtering](/topics/embeddings/metadata-filtering), [ChromaDB](/topics/embeddings/chromadb), [Storing Vectors](/topics/rag/storing-vectors).

## Summary

- A vector database stores embeddings plus content and metadata.
- It uses indexes to find nearest neighbours quickly.
- Choose by scale and operations needs: local library, managed service, self-hosted server, or database extension.
- Always embed queries with the same model as the stored data.
- Start simple; add infrastructure when you need it.
