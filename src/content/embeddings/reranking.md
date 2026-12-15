---
description: Reranking is a second pass that reorders retrieved results using a more accurate model. Learn bi-encoders versus cross-encoders, the retrieve-then-rerank pattern, and trade-offs.
difficulty: advanced
keywords: reranking, reranker, cross-encoder, bi-encoder, retrieve and rerank, two-stage retrieval, relevance, top-k, RAG
related: embeddings/hybrid-search, embeddings/vector-search, embeddings/semantic-similarity, rag/advanced-rag-techniques, rag/retrieving-relevant-information
---

## Introduction

Vector search is fast but rough. It compares a query to documents using vectors computed separately, so it can return results that are "about the same topic" but do not actually answer the question. **Reranking** adds a careful second look: a stronger model rereads the best candidates and puts the truly relevant ones first.

## Simple Definition

> **Reranking** takes the top results from a fast first-stage search and reorders them with a slower, more accurate relevance model.

## Why Is It Important?

- **Precision where it counts.** An LLM sees only a handful of chunks. Having the best ones on top matters a lot.
- **Better RAG answers.** Irrelevant context distracts the model and invites mistakes.
- **Cheap quality gain.** You can add it without re-embedding anything.

## How Does It Work?

The pattern is **retrieve, then rerank**:

```mermaid
%% title: Retrieve, then rerank
flowchart TD
    Q(["Query"]):::client --> S1["Stage 1: vector or hybrid search"]:::store
    S1 -- "50 to 100 candidates" --> S2["Stage 2: reranker scores each query and document pair"]:::ai
    S2 --> L["Reordered list"]:::neutral
    L -- "Top 3 to 5" --> P["Prompt for the LLM"]:::ai
```

### Why two stages?

It is a speed versus accuracy trade.

| | Bi-encoder (embeddings) | Cross-encoder (reranker) |
|---|---|---|
| Input | Query and document encoded separately | Query and document read together |
| Precompute documents? | Yes | No, must run per pair |
| Speed | Very fast over millions | Slow; only for dozens |
| Accuracy | Good | Higher |

A **bi-encoder** turns each text into one vector ahead of time, so search is just a nearest-neighbor lookup. A **cross-encoder** feeds the query and one document into a model together, letting every query word interact with every document word. That yields a sharper relevance score but cannot be precomputed, so you use it only on a short candidate list.

### Types of rerankers

- **Cross-encoder models**, open-source or from hosted APIs (several vendors offer rerank endpoints).
- **LLM-as-reranker:** ask a language model to score or order passages. Flexible but costly and slower.
- **Rule-based boosts:** recency, source authority, or popularity combined with relevance.

### Choosing the sizes

Retrieve generously (for example 50 candidates) so the right answer is likely in the pool, then keep only a few after reranking. If the correct document is not in the candidates, no reranker can rescue it, so check first-stage recall.

## Real-World Examples

- A documentation chatbot retrieves 40 chunks and reranks to the best 4.
- E-commerce search reorders matching products by predicted relevance and click behavior.

## Practical Applications

- RAG pipelines (see [Advanced RAG Techniques](/topics/rag/advanced-rag-techniques)).
- Question answering over long manuals.
- Combining with [hybrid search](/topics/embeddings/hybrid-search) for strong candidate generation.

## Code Examples

The sentence-transformers library provides cross-encoders. The model name below is a commonly used public one.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

query = "How do I reset my password?"
candidates = [
    "Our office is open Monday to Friday.",
    "To reset your password, click 'Forgot password' on the login page.",
    "Password rules require at least 12 characters.",
]

scores = model.predict([(query, doc) for doc in candidates])
ranked = sorted(zip(candidates, scores), key=lambda x: x[1], reverse=True)
for doc, score in ranked:
    print(round(float(score), 2), doc)
```

## Related Terminology

| Term | Meaning |
|---|---|
| First-stage retrieval | The fast search that produces candidates |
| Candidate pool | Results passed to the reranker |
| Relevance score | The reranker's rating of a query-document pair |
| Latency budget | Time you can afford per query |

## Common Mistakes/Limitations

- **Reranking too many candidates**, making responses slow.
- **Reranking too few**, so the right answer was never in the pool.
- **Truncated text.** Rerankers have input limits; overly long chunks get cut.
- **Skipping evaluation.** Measure before and after on real queries.
- **Domain mismatch.** A general reranker may underperform on specialist text.

## Related Topics

- [Hybrid Search](/topics/embeddings/hybrid-search)
- [Vector Search](/topics/embeddings/vector-search)
- [Semantic Similarity](/topics/embeddings/semantic-similarity)
- [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information)
- [Advanced RAG Techniques](/topics/rag/advanced-rag-techniques)

## Summary

Reranking trades a little time for much better ordering. Use fast retrieval to gather a generous candidate pool, then let a cross-encoder or similar model reorder it so the few passages that reach your LLM are the best ones.
