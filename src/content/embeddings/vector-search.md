---
description: How to find the nearest vectors to a query quickly. Covers brute-force search, approximate nearest neighbour indexes, and the speed versus accuracy trade-off.
difficulty: intermediate
keywords: vector search, nearest neighbour, kNN, ANN, HNSW, IVF, recall, top-k, index
related: embeddings/cosine-similarity, embeddings/vector-databases, embeddings/semantic-search-vs-keyword-search, embeddings/semantic-similarity
---

## Introduction

Once your content is embedded, a user types a query and you need the closest vectors. With a few hundred items you can compare against all of them. With millions, you need something smarter. That is **vector search**.

## Simple Definition

> **Vector search** is finding the stored vectors that are closest to a query vector, usually the top *k* most similar ones.

## Why Is It Important?

It is the "retrieve" step in [RAG](/topics/rag/introduction-to-rag), the engine of semantic search and the basis of recommendations. Done naively it becomes too slow as data grows, so understanding the options matters.

## How Does It Work?

```mermaid
%% title: A vector search request
flowchart TD
    Q(["User query"]):::client --> E["Embed the query"]:::ai
    E -- "query vector" --> I{"Dataset size"}
    I -- "Small: exact search" --> X["Compare with every stored vector"]:::service
    I -- "Large: ANN index" --> N["Index skips most vectors"]:::store
    X --> T["Top-k nearest vectors"]:::neutral
    N --> T
    T --> R(["Return matching items"]):::ok
```

**Exact (brute-force) search.** Compare the query with every stored vector using [cosine similarity](/topics/embeddings/cosine-similarity) and sort. It is perfectly accurate, and fine up to roughly tens of thousands of vectors. The cost grows linearly: 10 times more data means about 10 times more work.

**Approximate nearest neighbour (ANN).** At large scale, you accept a tiny chance of missing the true best match in exchange for huge speed. ANN builds an **index**, a data structure that lets you skip most vectors. Common ideas:

| Approach | Idea | Analogy |
|---|---|---|
| Graph (e.g. HNSW) | Link each vector to its neighbours; hop along links toward the query | Asking a friend who points you to a closer friend |
| Clustering (e.g. IVF) | Group vectors into buckets; search only the nearest few buckets | Checking only the right shelves in a library |
| Compression (e.g. quantisation) | Store shorter, rougher vectors | Using thumbnails to shortlist |

**The trade-off.** *Recall* is the fraction of true nearest neighbours the index actually returns. Tuning settings for higher recall costs speed and memory; lower recall is faster. Many apps are happy at 95 to 99 percent recall.

A tiny example in 2D: stored points are `A[0.9,0.1]`, `B[0.8,0.3]`, `C[0.1,0.9]`. The query is `[0.85,0.2]`. Top-2 are A and B; C is skipped. An index would avoid even looking at C by recognising it lies in a different region.

## Real-World Examples

- An online shop finds the 10 products nearest to a shopper's description.
- A chatbot retrieves the 5 most relevant help paragraphs from 2 million.
- A photo app finds similar images to a given one.

## Practical Applications

- Retrieval for RAG chatbots.
- "More like this" recommendations.
- Anomaly detection: a vector far from all others is unusual.
- Combining with [metadata filters](/topics/embeddings/metadata-filtering) such as language or date.

## Code Examples

Exact top-k search in plain NumPy:

```python
import numpy as np

# Pretend these are 4 stored document embeddings (already normalised)
docs = np.array([
    [0.9, 0.1],
    [0.8, 0.3],
    [0.1, 0.9],
    [0.2, 0.8],
])
docs = docs / np.linalg.norm(docs, axis=1, keepdims=True)

query = np.array([0.85, 0.2])
query = query / np.linalg.norm(query)

scores = docs @ query                 # cosine similarity with every doc
k = 2
top_idx = np.argsort(scores)[::-1][:k]  # indices of the k best, highest first

for i in top_idx:
    print(f"doc {i} score {scores[i]:.3f}")
```

This brute-force approach is exactly what a vector database replaces with an index once the collection gets big. Real data would come from `model.encode(...)` as in [Text Embeddings](/topics/embeddings/text-embeddings).

## Related Terminology

- **kNN:** exact k nearest neighbours.
- **ANN:** approximate nearest neighbours.
- **Index:** structure that speeds up search.
- **Top-k:** how many results you ask for.
- **Recall:** how many true neighbours are found.
- **Latency:** time per query.

## Common Mistakes / Limitations

- Jumping to a vector database when 5,000 vectors in memory would do.
- Using ANN settings you never tested; check recall against brute force on a sample.
- Changing the embedding model but keeping the old index.
- Expecting the nearest vector to be the right answer. Add a [reranking](/topics/embeddings/reranking) step if precision matters.
- Forgetting that updates and deletes can be costly for some index types.

## Related Topics

[Cosine Similarity](/topics/embeddings/cosine-similarity), [Introduction to Vector Databases](/topics/embeddings/vector-databases), [Semantic Search vs Keyword Search](/topics/embeddings/semantic-search-vs-keyword-search), [FAISS](/topics/embeddings/faiss).

## Summary

- Vector search finds the nearest stored vectors to a query vector.
- Brute force is exact but slows as data grows.
- ANN indexes trade a little accuracy for large speedups.
- Measure recall and latency on your own data.
- Often paired with filters and reranking.
