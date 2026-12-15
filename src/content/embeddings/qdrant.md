---
description: Qdrant is a fast open-source vector database written in Rust with strong filtering. Learn when to choose it, how to deploy it, and run a working in-memory quickstart.
difficulty: intermediate
keywords: Qdrant, vector database, Rust, payload filtering, collection, points, upsert, query_points, qdrant-client
related: embeddings/vector-databases, embeddings/vector-database-architecture, embeddings/metadata-filtering, embeddings/chromadb, embeddings/weaviate
---

## Introduction

**Qdrant** (say "quadrant") is a vector database written in Rust, a language known for speed and low memory overhead. It is popular for production search because it is fast, supports rich filtering, and is easy to run either locally or in the cloud.

## Simple Definition

> **Qdrant** is an open-source vector database that stores **points** (an ID, a vector and a JSON **payload**) in **collections** and finds the nearest ones quickly, with filters on the payload.

## Why Is It Important?

- **Performance.** Efficient Rust core and HNSW indexing.
- **Strong filtering.** Payload filters are applied during the search rather than as an afterthought, which keeps results accurate.
- **Flexible deployment.** Same API in memory, in Docker, or in the cloud.
- **Memory options.** Supports quantization and on-disk storage to reduce RAM.

## How Does It Work?

```mermaid
%% title: Qdrant basics
sequenceDiagram
    autonumber
    participant App as Your code
    participant Q as Qdrant
    App->>Q: Create collection (vector size and distance)
    App->>Q: Upsert points (id, vector, payload)
    App->>Q: Query vector, limit, optional filter
    Q->>Q: HNSW search
    Q-->>App: Scored points
```

A collection is configured with the vector size (must match your embedding model) and a distance function such as cosine.

### Deployment options

| Option | Notes |
|---|---|
| Local mode (`:memory:` or a folder path) | Great for tests and prototypes, in Python |
| Docker | Single server, simple production |
| Distributed cluster | Sharding and replication for scale |
| Managed cloud | Hosted by the vendor |

### When to choose it

- You need fast search with heavy metadata filtering.
- You want an open-source database you can self-host.
- You want to prototype locally and deploy the same code later.

### When to look elsewhere

- You want built-in keyword search as a headline feature: see [Weaviate](/topics/embeddings/weaviate).
- You want a no-operations hosted service only: see [Pinecone](/topics/embeddings/pinecone).

## Real-World Examples

- A marketplace searching listings by meaning while restricting to a category, price range and country.
- A RAG backend where each user may only retrieve their own documents (filter on `user_id`).

## Practical Applications

- Semantic search with access control.
- Recommendations.
- Image similarity search.

## Code Examples

Install with `pip install qdrant-client`. The vectors here are tiny and hand-made so you can run it without a model.

```python
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

client = QdrantClient(":memory:")

client.create_collection(
    collection_name="demo",
    vectors_config=VectorParams(size=4, distance=Distance.COSINE),
)

client.upsert(
    collection_name="demo",
    points=[
        PointStruct(id=1, vector=[0.9, 0.1, 0.0, 0.0], payload={"topic": "wp"}),
        PointStruct(id=2, vector=[0.0, 0.9, 0.1, 0.0], payload={"topic": "ai"}),
        PointStruct(id=3, vector=[0.1, 0.8, 0.2, 0.0], payload={"topic": "ai"}),
    ],
)

result = client.query_points(
    collection_name="demo",
    query=[0.0, 1.0, 0.1, 0.0],
    limit=2,
)
for p in result.points:
    print(p.id, p.score, p.payload)
```

## Related Terminology

| Term | Meaning |
|---|---|
| Point | One record: ID, vector, payload |
| Payload | JSON metadata attached to a point |
| Collection | A set of points with the same vector size |
| Score | Similarity score; higher is better for cosine |

## Common Mistakes/Limitations

- **Wrong vector size.** It must exactly match the collection setup.
- **Expecting `:memory:` to persist.** It is lost on exit; use a path or a server.
- **Unindexed filter fields.** Filtering on large collections is faster when you create payload indexes.
- **Old client examples.** `search` is older; newer clients prefer `query_points`.

## Related Topics

- [Metadata Filtering](/topics/embeddings/metadata-filtering)
- [Vector Database Architecture](/topics/embeddings/vector-database-architecture)
- [ChromaDB](/topics/embeddings/chromadb)
- [Weaviate](/topics/embeddings/weaviate)

## Summary

Qdrant combines Rust speed, strong payload filtering and flexible deployment. Prototype with the in-memory client, then run it in Docker or the cloud with the same code.
