---
description: FAISS is Meta's library for fast similarity search over vectors. Learn how it differs from a full vector database, its main index types, and a working quickstart.
difficulty: advanced
keywords: FAISS, Facebook AI Similarity Search, IndexFlatL2, IVF, HNSW, product quantization, GPU, similarity search library
related: embeddings/vector-database-architecture, embeddings/vector-search, embeddings/vector-databases, embeddings/chromadb, embeddings/qdrant
---

## Introduction

Most tools in this section are databases: they store data, handle updates and run as services. **FAISS** is different. It is a **library**, a toolbox of fast algorithms you call from your own code. It comes from Meta's research team and is the engine many other systems are built on or compared against.

## Simple Definition

> **FAISS** (Facebook AI Similarity Search) is an open-source library, written in C++ with Python bindings, for efficient similarity search and clustering of dense vectors.

## Why Is It Important?

- **Raw speed.** Highly optimized, with optional GPU support for very large workloads.
- **Many index types.** Flat, IVF, HNSW, and compressed variants to fit memory limits.
- **Total control.** Good for research, benchmarks and custom pipelines.
- **Foundation.** It teaches the concepts in [Vector Database Architecture](/topics/embeddings/vector-database-architecture) in their purest form.

## How Does It Work?

You create an **index**, **add** vectors, then **search** with query vectors. FAISS returns distances and the positions (row numbers) of the neighbors.

```mermaid
%% title: FAISS workflow
sequenceDiagram
    autonumber
    participant App as Your code
    participant F as FAISS index
    App->>F: Build index (for example IndexFlatL2)
    App->>F: index.add(float32 vectors)
    App->>F: index.search(queries, k)
    F-->>App: Distances and positions
    Note over App: You map positions back to your documents
```

Notice what is missing: FAISS stores only vectors. It does not store your text, metadata, or IDs beyond position numbers. You keep a separate list or database mapping positions back to documents.

### Common index types

| Index | Idea | Trade-off |
|---|---|---|
| `IndexFlatL2` | Exact brute force with Euclidean distance | Exact, slow at huge scale |
| `IndexFlatIP` | Exact with inner product (cosine if vectors are normalized) | Same |
| `IndexIVFFlat` | Cluster, search a few clusters (needs training) | Faster, approximate |
| `IndexHNSWFlat` | Graph-based search | Fast, more memory |
| `IndexIVFPQ` | IVF plus product quantization | Very compact, lower precision |

### FAISS vs a vector database

| | FAISS | Vector database |
|---|---|---|
| Form | Library in your process | Service or embedded store |
| Metadata and filtering | You build it | Built in |
| Persistence and updates | Manual (save to file) | Managed |
| Scaling across machines | You build it | Often built in |

### When to choose it

- Research, experiments and benchmarks.
- Fixed datasets that rarely change.
- You need GPU speed or full control over index details.

## Real-World Examples

- Large-scale image or text deduplication run as a batch job.
- A recommendation system whose index is rebuilt nightly and loaded into memory.

## Practical Applications

- Prototyping retrieval for RAG on a laptop.
- Testing recall of approximate indexes against an exact flat index.
- Embedding clustering.

## Code Examples

Install with `pip install faiss-cpu numpy`.

```python
import numpy as np
import faiss

d = 64                      # vector dimension
rng = np.random.default_rng(0)
data = rng.random((10_000, d), dtype="float32")   # must be float32

index = faiss.IndexFlatL2(d)
index.add(data)
print(index.ntotal)         # 10000

query = data[:1]            # use the first vector as the query
distances, ids = index.search(query, 5)
print(ids)                  # first id is 0, the vector itself
print(distances)
```

To save and reload: `faiss.write_index(index, "my.index")` and `faiss.read_index("my.index")`.

## Related Terminology

| Term | Meaning |
|---|---|
| Training | Learning cluster centers or codebooks before adding (IVF, PQ) |
| `nprobe` | Number of clusters searched in IVF |
| Product quantization | Compressing vectors into short codes |
| L2 distance | Euclidean distance; smaller is closer |

## Common Mistakes/Limitations

- **Using float64.** FAISS expects `float32` arrays.
- **Forgetting to train** IVF indexes before adding.
- **Expecting metadata.** It only returns positions; you map them yourself.
- **Cosine confusion.** Normalize vectors and use inner product to get cosine similarity.
- **Weak update support.** Some indexes handle deletes and incremental updates poorly.

## Related Topics

- [Vector Database Architecture](/topics/embeddings/vector-database-architecture)
- [Vector Search](/topics/embeddings/vector-search)
- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [ChromaDB](/topics/embeddings/chromadb)

## Summary

FAISS is a high-performance similarity-search library, not a database. It gives you exact and approximate indexes with great speed and control, but you supply storage, metadata and scaling yourself. Use it for research and custom pipelines; use a vector database when you want those features built in.
