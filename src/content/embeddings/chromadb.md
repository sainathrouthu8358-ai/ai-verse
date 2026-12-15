---
description: ChromaDB is a lightweight, open-source vector store that runs inside your Python app. Learn when to use it, how it is deployed, and run a working quickstart.
difficulty: beginner
keywords: ChromaDB, Chroma, vector store, open source, collection, add, query, embeddings, local, prototype
related: embeddings/vector-databases, embeddings/vector-database-architecture, embeddings/pinecone, embeddings/qdrant, embeddings/metadata-filtering
---

## Introduction

Most vector databases feel heavy when you just want to try an idea. **ChromaDB** (often just "Chroma") is the opposite: install a Python package, write five lines, and you have a working semantic search. That is why it is a favorite for learning, prototypes and small apps.

## Simple Definition

> **ChromaDB** is an open-source vector database designed for developer simplicity. It can run inside your own Python process, or as a separate server.

## Why Is It Important?

- **Lowest barrier to entry.** No accounts, no servers, no config.
- **Batteries included.** It can create embeddings for you with a default model, or accept ones you made.
- **Easy path to RAG.** Many tutorials and frameworks support it out of the box.

## How Does It Work?

You work with **collections**, similar to tables. Each item has an ID, a document (text), optional metadata, and an embedding. When you add text without embeddings, Chroma embeds it using its default embedding function. Queries take text, embed it the same way, and return the nearest items.

```mermaid
%% title: Chroma workflow
sequenceDiagram
    autonumber
    participant App as Your code
    participant C as Chroma
    App->>C: Create client
    App->>C: Create collection
    App->>C: Add ids, documents, metadata
    C->>C: Embed documents (default function)
    App->>C: Query with text and n_results
    C->>C: Embed query text the same way
    C-->>App: Nearest documents and distances
```

### Deployment options

| Mode | What it is | Good for |
|---|---|---|
| In-memory client | Data lives in RAM, lost on exit | Experiments, tests |
| Persistent client | Saves to a folder on disk | Local apps, notebooks |
| Client-server | Chroma runs as a server you connect to | Small production, shared use |
| Hosted cloud | Managed offering from the Chroma team | No-ops hosting |

### When to choose it

- Learning, prototyping, demos and internal tools.
- Small to medium collections where simplicity matters most.

### When to look elsewhere

- Very large scale or strict high-availability needs: consider [Qdrant](/topics/embeddings/qdrant), [Weaviate](/topics/embeddings/weaviate) or [Pinecone](/topics/embeddings/pinecone).

## Real-World Examples

- A developer indexes their blog posts to build "ask my site" search.
- A team prototypes a RAG chatbot over PDFs before choosing a production database.

## Practical Applications

- Local RAG demos and notebooks.
- Semantic search over notes or documentation.
- Unit tests that need a real vector store without infrastructure.

## Code Examples

Install with `pip install chromadb`. The first query may download a small default embedding model.

```python
import chromadb

client = chromadb.Client()  # in-memory
collection = client.create_collection(name="articles")

collection.add(
    ids=["1", "2", "3"],
    documents=[
        "How to speed up a WordPress site with caching",
        "Introduction to neural networks for beginners",
        "Best practices for responsive CSS layouts",
    ],
    metadatas=[{"topic": "wp"}, {"topic": "ai"}, {"topic": "css"}],
)

results = collection.query(
    query_texts=["making my website load faster"],
    n_results=2,
)
print(results["documents"])
print(results["distances"])
```

Filtering by metadata:

```python
collection.query(
    query_texts=["machine learning"],
    n_results=1,
    where={"topic": "ai"},
)
```

For data that survives restarts, use `chromadb.PersistentClient(path="./chroma_data")` instead of `Client()`.

## Related Terminology

| Term | Meaning |
|---|---|
| Collection | A named group of embeddings and documents |
| Embedding function | Code that turns text into vectors |
| Distance | Lower means more similar (the metric depends on settings) |
| `where` filter | Restricts results by metadata |

## Common Mistakes/Limitations

- **Using the in-memory client and expecting persistence.** Data vanishes when the program ends.
- **Changing the embedding function later.** Old and new vectors will not match; rebuild the collection.
- **Reading distance as similarity.** Smaller distance is better.
- **Assuming it fits every scale.** It is excellent for small projects, but evaluate carefully for huge, high-traffic workloads.

## Related Topics

- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [Pinecone](/topics/embeddings/pinecone)
- [Qdrant](/topics/embeddings/qdrant)
- [Metadata Filtering](/topics/embeddings/metadata-filtering)

## Summary

ChromaDB is the fastest way to get a working vector store: create a collection, add text, query. Use it to learn and prototype, and move to a heavier database only when your scale or operations needs demand it.
