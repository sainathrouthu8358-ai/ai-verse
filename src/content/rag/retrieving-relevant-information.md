---
description: Retrieval is the step where a RAG system finds the handful of chunks that can answer a question. Learn top-k search, similarity scores, filters and how to tune what comes back.
difficulty: intermediate
keywords: retrieval, top-k, similarity search, nearest neighbor, score threshold, metadata filter, recall, RAG retriever
related: rag/how-rag-works, rag/storing-vectors, rag/context-injection, embeddings/vector-search, embeddings/metadata-filtering, embeddings/hybrid-search
---

## Introduction

In a RAG system the model can only answer well if it is shown the right text. **Retrieval** is the step that picks that text. Think of a librarian: you ask a question, and instead of handing you the whole library, they return three or four pages that probably contain the answer. If they pick the wrong pages, even the smartest reader will give a wrong or vague answer.

## Simple Definition

> **Retrieval** is searching your stored chunks for the ones most relevant to the user's question, and returning the best few (called the **top-k**) to feed into the prompt.

## Why Is It Important?

- **It caps answer quality.** The model cannot use a fact it was never shown. Most "bad RAG answers" are actually bad retrieval.
- **It controls cost and speed.** Fewer, better chunks mean fewer tokens to pay for and read.
- **It reduces noise.** Irrelevant chunks distract the model and can lead to confident mistakes.

## How Does It Work?

```flow
title: Retrieval at question time
User question -> Embed question -> Search vector store
Search vector store -> Top-k chunks + scores -> Filter / rerank -> Chunks go to the prompt
```

1. **Embed the question.** The same embedding model used for your documents turns the question into a vector (a list of numbers capturing meaning). Using a different model here is a classic bug, because the two vector spaces would not match.
2. **Search.** The vector store finds the stored vectors closest to the question vector, usually by [cosine similarity](/topics/embeddings/cosine-similarity). See [Vector Search](/topics/embeddings/vector-search).
3. **Take the top-k.** Return the k best matches. A typical k is 3 to 8.
4. **Filter.** Optionally keep only chunks that match metadata (say, `product = "billing"`) or drop chunks below a similarity threshold.
5. **Hand off.** The chunks move on to [Context Injection](/topics/rag/context-injection).

```mermaid
%% title: Retrieval at question time
flowchart TD
    Q(["User question"]):::client --> E["Embed question<br/>same model as chunks"]:::ai
    E --> S["Similarity search<br/>with optional metadata filter"]:::service
    VS[("Vector store<br/>built during indexing")]:::store -- "nearest chunks + scores" --> S
    S --> K["Take top-k<br/>typically 3 to 8"]:::service
    K --> T{"Any chunk above<br/>score threshold?"}
    T -- "No: low confidence" --> NF(["Nothing relevant<br/>say so or ask to rephrase"]):::fail
    T -- "Yes" --> RR["Optional: rerank<br/>for example 20 candidates to 5"]:::service
    RR --> OUT(["Chunks go to context injection"]):::ok
```

### The knobs you can tune

| Setting | Too low | Too high |
|---|---|---|
| **k** (chunks returned) | Misses the answer | Adds noise, cost, and slower answers |
| **Score threshold** | Weak matches slip in | Good questions return nothing |
| **Chunk size** (set earlier) | Fragments lack context | Chunks mix many topics |

### Beyond pure vector search

Semantic search is great at meaning but can miss exact strings like product codes or error numbers. [Hybrid Search](/topics/embeddings/hybrid-search) blends it with keyword search, and [Reranking](/topics/embeddings/reranking) re-sorts the candidates with a more careful model. A common pattern is to fetch 20 candidates cheaply, then rerank down to 5.

## Real-World Examples

- **HR policy bot:** "How many sick days do I get?" retrieves the leave-policy chunk, filtered to the employee's country.
- **Developer docs assistant:** a question containing `ERR_4021` needs keyword matching, or the right page may never surface.
- **Support assistant:** filters by product version so users never get instructions for an older release.

## Practical Applications

Retrieval is the heart of document Q&A, support bots, internal search, and any assistant that must quote your data. Start with k around 4, log what gets retrieved for each question, and read those logs. Looking at real retrieved chunks teaches you more than any setting.

## Code Examples

A small retriever using ChromaDB (see [ChromaDB](/topics/embeddings/chromadb)) and an embeddings API. Run it on the server so keys stay private.

```python
import chromadb
from openai import OpenAI

oai = OpenAI()  # reads OPENAI_API_KEY from the environment
db = chromadb.PersistentClient(path="./kb")
collection = db.get_or_create_collection("docs", metadata={"hnsw:space": "cosine"})

def embed(texts: list[str]) -> list[list[float]]:
    resp = oai.embeddings.create(model="text-embedding-3-small", input=texts)
    return [item.embedding for item in resp.data]

def retrieve(question: str, k: int = 4, max_distance: float = 0.6, where: dict | None = None):
    result = collection.query(
        query_embeddings=embed([question]),
        n_results=k,
        where=where,  # e.g. {"product": "billing"}
    )
    hits = []
    for doc, meta, dist in zip(result["documents"][0], result["metadatas"][0], result["distances"][0]):
        if dist <= max_distance:  # cosine distance: smaller means closer
            hits.append({"text": doc, "meta": meta, "distance": dist})
    return hits

for h in retrieve("How do I get a refund?"):
    print(round(h["distance"], 3), h["meta"], h["text"][:80])
```

Step by step: embed the question, ask Chroma for the k nearest chunks (optionally restricted by metadata), then drop any whose **distance** is too large. Chroma reports distance, not similarity, so lower is better. The right threshold depends on your embedding model, so measure it on real questions.

## Related Terminology

- **Top-k:** the number of best matches returned.
- **Recall:** whether the correct chunk appears among the results at all.
- **Precision:** how much of what you returned is actually relevant.
- **ANN (approximate nearest neighbor):** fast search that trades a little accuracy for speed.
- **Retriever:** the component, or function, that performs retrieval.

## Common Mistakes

- Embedding questions with a different model than the documents.
- Setting k to 20 "to be safe", which floods the prompt with noise.
- Never inspecting retrieved chunks, so failures are blamed on the LLM.
- Ignoring exact-match needs (codes, names) and using vectors alone.
- Short, vague questions ("and the price?") in chat: rewrite them into standalone questions first (see [Advanced RAG Techniques](/topics/rag/advanced-rag-techniques)).

## Related Topics

[How RAG Works](/topics/rag/how-rag-works), [Storing Vectors](/topics/rag/storing-vectors), [Context Injection](/topics/rag/context-injection), [Metadata Filtering](/topics/embeddings/metadata-filtering), [Hybrid Search](/topics/embeddings/hybrid-search).

## Summary

- Retrieval finds the few chunks most relevant to a question; it sets the ceiling on answer quality.
- Embed the question with the same model as the documents, search, take top-k, then filter.
- Tune k, thresholds and chunk size by inspecting real results.
- Add hybrid search and reranking when pure vector search misses exact terms or ordering.
