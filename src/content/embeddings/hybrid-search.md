---
description: Hybrid search blends keyword search and semantic vector search so you catch both exact terms and related meanings. Learn how scores are combined, including reciprocal rank fusion.
difficulty: intermediate
keywords: hybrid search, BM25, keyword search, semantic search, reciprocal rank fusion, RRF, sparse, dense, alpha
related: embeddings/semantic-search-vs-keyword-search, embeddings/vector-search, embeddings/reranking, embeddings/weaviate, embeddings/metadata-filtering
---

## Introduction

Keyword search is great at exact matches like error codes, product names and rare terms. Semantic search is great at meaning: "cheap laptop" finds "budget notebook". Each has blind spots the other covers. **Hybrid search** runs both and merges the results.

## Simple Definition

> **Hybrid search** combines a keyword (lexical, "sparse") retrieval method such as BM25 with a vector (semantic, "dense") method, then fuses the two ranked lists into one.

## Why Is It Important?

- **Fewer misses.** Embeddings can blur exact identifiers like `ERR_4021` or a person's name. Keywords nail them.
- **Better in practice.** Many production RAG systems report better retrieval with hybrid than with either alone.
- **Robust to query style.** Short exact queries and long natural questions both work.

## How Does It Work?

```mermaid
%% title: Hybrid search: two searches fused into one ranking
flowchart TD
    Q(["User query"]):::client --> K["Keyword search (BM25)"]:::service
    Q --> E["Embed the query"]:::ai
    E --> V["Vector search"]:::store
    K --> A["Ranked list A"]:::neutral
    V --> B["Ranked list B"]:::neutral
    A --> F["Fusion: weighted score or RRF"]:::service
    B --> F
    F --> M["Merged ranking"]:::neutral
    M --> RR["Optional: reranker"]:::ai
    RR --> OUT(["Final results"]):::ok
```

**BM25** is a classic formula that scores documents by how often query words appear, how rare those words are, and document length. "Sparse" refers to how such systems represent text: mostly zeros with a few non-zero entries per word. Embeddings are "dense": every number is filled in.

### Ways to fuse results

**1. Weighted score.** Normalize both scores to a common range, then compute `alpha * semantic + (1 - alpha) * keyword`. Scores from different systems are on different scales, so normalizing matters.

**2. Reciprocal Rank Fusion (RRF).** Ignore scores and use only ranks. Each document gets `1 / (k + rank)` from every list it appears in (k is commonly 60), and the contributions are added. Documents ranked high in both lists rise to the top. It needs no tuning of score scales, which is why it is popular.

| Method | Pros | Cons |
|---|---|---|
| Weighted score | Fine control | Needs normalization and tuning |
| RRF | Simple, robust | Ignores how big score gaps are |

## Real-World Examples

- Searching documentation for `ECONNRESET` (exact) and "connection drops randomly" (meaning).
- A shop searching "Nike Pegasus 41 for flat feet".
- Legal and medical search, where exact terms and concepts both matter.

## Practical Applications

- First-stage retrieval for RAG before [reranking](/topics/embeddings/reranking).
- Site search with typo tolerance plus synonyms.
- Support ticket matching.

## Code Examples

A self-contained RRF function:

```python
def rrf(rank_lists, k=60):
    scores = {}
    for ranking in rank_lists:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

keyword_results = ["d3", "d1", "d7"]
vector_results = ["d1", "d5", "d3"]
print(rrf([keyword_results, vector_results]))  # d1 and d3 rise to the top
```

## Related Terminology

| Term | Meaning |
|---|---|
| Lexical search | Matching on actual words |
| Dense vector | Embedding with all values filled |
| Sparse vector | Mostly zeros, e.g. keyword weights |
| Fusion | Merging several ranked lists |
| Alpha | Keyword-versus-vector weight |

## Common Mistakes/Limitations

- **Adding scores directly** without normalizing.
- **Never testing keyword-only or vector-only baselines**, so you cannot tell if hybrid helps.
- **Ignoring tokenization** differences (stemming, language) in the keyword side.
- **Assuming it replaces reranking.** It improves candidates; it does not judge final relevance.

## Related Topics

- [Semantic Search vs Keyword Search](/topics/embeddings/semantic-search-vs-keyword-search)
- [Vector Search](/topics/embeddings/vector-search)
- [Reranking](/topics/embeddings/reranking)
- [Weaviate](/topics/embeddings/weaviate)

## Summary

Hybrid search pairs keyword matching with semantic matching and merges the results, usually by weighted scores or reciprocal rank fusion. It is a dependable upgrade for retrieval whenever queries mix exact terms and natural language.
