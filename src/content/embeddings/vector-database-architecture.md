---
description: Look inside a vector database. Learn how flat, IVF and HNSW indexes work, why search is approximate, and how sharding and storage let it scale.
difficulty: advanced
keywords: vector database architecture, HNSW, IVF, flat index, ANN, approximate nearest neighbor, sharding, quantization, recall
related: embeddings/vector-databases, embeddings/vector-search, embeddings/faiss, embeddings/metadata-filtering, embeddings/hybrid-search
---

## Introduction

When you search a vector database, an answer comes back in milliseconds even if it holds hundreds of millions of vectors. That speed is not magic. It comes from a few clever data structures called **indexes**, plus ways to split data across machines. Understanding them helps you pick settings, predict cost, and debug results that look "almost right".

## Simple Definition

> A **vector database architecture** is the set of parts that store vectors on disk and in memory, organize them with an **index** for fast nearest-neighbor lookup, and spread them across **shards** (pieces) so the system can grow.

## Why Is It Important?

- **Speed at scale.** Comparing a query against every vector is fine for 10,000 items and painful for 100 million.
- **Cost control.** Memory is the main expense. Index choice decides how much RAM you need.
- **Quality trade-offs.** Faster indexes may miss the true best match. You should know when and by how much.
- **Reliability.** Replication and sharding decide what happens when a machine fails.

## How Does It Work?

A typical database has these layers:

```mermaid
%% title: Inside a vector database
flowchart TD
    Q(["Query vector"]):::client --> RT["Router"]:::service
    RT --> S1["Shard 1"]:::store
    RT --> S2["Shard 2"]:::store
    RT --> S3["Shard 3"]:::store
    S1 --> I1["Index: flat, IVF or HNSW"]:::service
    S2 --> I2["Index: flat, IVF or HNSW"]:::service
    S3 --> I3["Index: flat, IVF or HNSW"]:::service
    I1 -- "local top-k" --> M["Merge"]:::service
    I2 -- "local top-k" --> M
    I3 -- "local top-k" --> M
    M --> R(["Final results"]):::ok
    ST[("Storage on disk with memory cache: vectors and metadata")]:::store -.- S1
```

### Index type 1: Flat (brute force)

A **flat index** stores all vectors in a list and compares the query to every one. It is exact: you always get the true nearest neighbors. It is simple and great up to roughly hundreds of thousands of vectors, but cost grows linearly with data size.

### Index type 2: IVF (inverted file)

Imagine a library sorted into sections. **IVF** first groups vectors into clusters (using k-means, a method that finds group centers). Each cluster has a center point. At query time you:

1. Find the few cluster centers closest to the query.
2. Search only the vectors inside those clusters.

The setting usually called `nprobe` is how many clusters to check. Higher means better recall and slower search. The risk: the true best match may sit in a cluster you skipped.

### Index type 3: HNSW (graph)

**HNSW** (Hierarchical Navigable Small World) links each vector to a handful of near neighbors, forming a graph with several layers. The top layer is sparse, like a highway map; lower layers are denser, like street maps. Search starts at the top, hops greedily toward the query, and drops down a layer at a time.

It is very fast and has high recall, which is why it is the default in many databases. The cost is memory (the links are stored too) and slower inserts.

### ANN: approximate nearest neighbor

IVF and HNSW are **ANN** methods. They trade a tiny amount of accuracy for a huge speed gain. The measure of accuracy is **recall**: of the true top 10, how many did the index return? A recall of 0.95 means about 9.5 of 10.

| Index | Accuracy | Speed at scale | Memory | Best for |
|---|---|---|---|---|
| Flat | Exact | Slow | Low (just vectors) | Small data, ground truth |
| IVF | Approximate | Fast | Low to medium | Large data, tight RAM |
| HNSW | Approximate, high recall | Very fast | High | Low latency, most apps |

Use this decision aid to pick an index type. It restates the table above (flat for small data or exact answers, IVF when RAM is tight, HNSW for low latency) and adds one inference: because HNSW inserts are slower, a write-heavy system may prefer IVF, but test that on your own workload.

```mermaid
%% title: Which index type should I use?
flowchart TD
    S(["Choosing an index"]):::client --> Q1{"Need exact results<br/>or ground truth?"}
    Q1 -- "Yes" --> FL["Flat index"]:::ok
    Q1 -- "No" --> Q2{"Is the data small?"}
    Q2 -- "Yes" --> FL
    Q2 -- "No" --> Q3{"Is memory tight?"}
    Q3 -- "Yes" --> IV["IVF, plus quantization"]:::ok
    Q3 -- "No" --> Q4{"Are HNSW's slower inserts<br/>a problem for you?"}
    Q4 -- "Yes: consider IVF" --> IV
    Q4 -- "No" --> HN["HNSW: low latency, high recall"]:::ok
```

### Compression: quantization

**Quantization** shrinks each vector, for example from 32-bit floats to 8-bit numbers (scalar quantization) or to short codes (product quantization). You use much less memory and accept a small accuracy loss. Many systems then re-score the top candidates with the full vectors to recover quality.

### Sharding and replication

A **shard** is a slice of the data living on one node. The router sends a query to all shards, each returns its local top-k, and a merge step picks the global top-k. **Replicas** are copies of shards that add fault tolerance and more read capacity.

### Storage and metadata

Vectors are stored alongside **metadata** (fields like author or date) and often the original text. Filtering by metadata is its own challenge, covered in [Metadata Filtering](/topics/embeddings/metadata-filtering).

## Real-World Examples

- A support-chat app with 50,000 articles uses a flat or small HNSW index on a single machine.
- A product search over 200 million items uses sharded, quantized HNSW or IVF with replicas.
- A mobile or desktop app embeds a small index in-process, with no server at all.

## Practical Applications

- Choosing `HNSW` for a low-latency RAG backend.
- Using IVF plus quantization when memory is the limit.
- Running a flat index in tests to measure the recall of your approximate index.

## Code Examples

Measuring recall: compare an approximate result list with an exact one.

```python
def recall_at_k(approx_ids, exact_ids):
    """Fraction of the true top-k that the approximate search found."""
    return len(set(approx_ids) & set(exact_ids)) / len(exact_ids)

# Example: true top 5 vs what the ANN index returned
exact = [4, 9, 12, 7, 31]
approx = [4, 9, 7, 31, 88]
print(recall_at_k(approx, exact))  # 0.8
```

## Related Terminology

| Term | Meaning |
|---|---|
| Recall | Share of true nearest neighbors found |
| Latency | Time for one query to return |
| Build time | Time to construct the index |
| `ef_search` / `nprobe` | Search-time knobs trading speed for recall |
| Segment | A chunk of an index merged in the background |

## Common Mistakes/Limitations

- **Assuming results are exact.** ANN can miss the true best match. Measure recall.
- **Ignoring memory.** HNSW with high-dimensional vectors can need far more RAM than expected.
- **Tuning on too little data.** Settings that work for 10k vectors may not hold for 10M.
- **Forgetting re-indexing.** Changing the embedding model means re-embedding everything; old and new vectors are not comparable.
- **Over-sharding.** Too many small shards add merge overhead.

## Related Topics

- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [Vector Search](/topics/embeddings/vector-search)
- [FAISS](/topics/embeddings/faiss)
- [Metadata Filtering](/topics/embeddings/metadata-filtering)

## Summary

Vector databases pair storage with an index. Flat is exact but slow; IVF narrows search to clusters; HNSW walks a layered graph for top speed. All fast options are approximate, so track recall. Quantization saves memory, and sharding plus replication provide scale and resilience.
