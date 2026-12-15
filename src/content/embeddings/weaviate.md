---
description: Weaviate is an open-source vector database with built-in hybrid search and modules for embedding data. Learn when to choose it, how it is deployed, and how it compares.
difficulty: intermediate
keywords: Weaviate, vector database, hybrid search, BM25, schema, collections, GraphQL, open source, self-hosted
related: embeddings/vector-databases, embeddings/hybrid-search, embeddings/vector-database-architecture, embeddings/qdrant, embeddings/metadata-filtering
---

## Introduction

Many real searches need both meaning and exact words: "red running shoes size 42" has a concept (running shoes) and precise terms (42). **Weaviate** is a vector database built with that in mind. It combines vector search with classic keyword search in one system.

## Simple Definition

> **Weaviate** is an open-source vector database that stores objects (data plus vectors), supports filtering, and offers **hybrid search** that blends keyword and semantic results.

## Why Is It Important?

- **Hybrid search built in.** You do not need to bolt on a separate keyword engine.
- **Objects, not just vectors.** You store structured properties alongside embeddings, like a document store.
- **Flexible vectorizing.** It can call embedding providers for you through modules or accept vectors you supply.
- **Open source with managed hosting**, so you can start free and self-host or pay for a cloud service later.

## How Does It Work?

You define a **collection** (formerly called a class) with properties such as title, body and category. Weaviate stores each object with its vector, builds an HNSW index (see [Vector Database Architecture](/topics/embeddings/vector-database-architecture)) and an inverted index for keywords.

```mermaid
%% title: Weaviate hybrid query
flowchart TD
    Q(["Query"]):::client --> V["Vector search (meaning)"]:::service
    Q --> K["Keyword search (BM25)"]:::service
    V -- "Ranked list A" --> F["Fusion with alpha weight"]:::service
    K -- "Ranked list B" --> F
    F --> R(["Final results"]):::ok
```

The **alpha** setting controls the blend: closer to 0 favors keywords, closer to 1 favors vectors. Details of the idea are in [Hybrid Search](/topics/embeddings/hybrid-search).

### Deployment options

| Option | Notes |
|---|---|
| Docker | Quick local or server install |
| Kubernetes | Clustered, multi-node production |
| Managed cloud | Hosted by the vendor |
| Embedded | Run inside a script for small tests, in supported languages |

### When to choose it

- You want keyword plus semantic search in one place.
- You prefer open source and the option to self-host.
- Your data is rich with properties that you want to filter on.

### When to look elsewhere

- You only need a tiny local prototype: [ChromaDB](/topics/embeddings/chromadb) is simpler.
- You want zero operations: consider a fully managed service like [Pinecone](/topics/embeddings/pinecone).

## Real-World Examples

- An online store searching products by description and exact SKU or brand.
- A legal research tool where case names (keywords) and topics (meaning) both matter.

## Practical Applications

- RAG with better recall on names, codes and acronyms.
- Site search for documentation.
- Recommendation by similar objects.

## Code Examples

Weaviate's Python client has changed substantially between major versions, so this article does not show runnable calls that may be outdated. The conceptual steps are stable:

```python
# Conceptual steps (use the current official client docs for exact syntax)
# 1. Connect to a local Docker instance or a cloud cluster
# 2. Create a collection with properties and a vectorizer (or "none" for your own vectors)
# 3. Insert objects (batch for many)
# 4. Run a hybrid query: text + alpha + limit
```

## Related Terminology

| Term | Meaning |
|---|---|
| BM25 | A classic keyword-ranking formula |
| Alpha | Weight between keyword and vector scores in hybrid search |
| Vectorizer module | Plug-in that creates embeddings for you |
| Multi-tenancy | Isolating data per customer |

## Common Mistakes/Limitations

- **Assuming hybrid is always better.** Tune alpha with real queries.
- **Skipping schema design.** Decide which properties are searchable or filterable up front.
- **Following old tutorials.** The client API changed across versions; check dates.
- **Under-sizing memory.** HNSW indexes need RAM.

## Related Topics

- [Hybrid Search](/topics/embeddings/hybrid-search)
- [Vector Database Architecture](/topics/embeddings/vector-database-architecture)
- [Qdrant](/topics/embeddings/qdrant)
- [Metadata Filtering](/topics/embeddings/metadata-filtering)

## Summary

Weaviate is an open-source vector database that treats data as objects and makes hybrid search a first-class feature. Choose it when you need meaning plus exact-term matching, with flexible self-hosted or managed deployment.
