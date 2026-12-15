---
description: Compare search by meaning with search by exact words. Learn how each works, where each fails, and why many products combine them.
difficulty: beginner
keywords: semantic search, keyword search, BM25, lexical search, full-text search, hybrid search, relevance
related: embeddings/hybrid-search, embeddings/vector-search, embeddings/semantic-similarity, embeddings/vector-databases
---

## Introduction

If you have built a WordPress site, you know the default search: type a word, get posts containing that word. That is **keyword search**. **Semantic search** instead finds content that *means* what you asked, even with different words. Each has strengths, and knowing which to use is a practical skill.

## Simple Definition

> **Keyword search** matches the exact words in a query against words in documents. **Semantic search** matches the *meaning* of the query against the meaning of documents, using [embeddings](/topics/embeddings/introduction-to-embeddings).

## Why Is It Important?

Users rarely guess the exact words your content uses. Searching "cheap flights" should find "budget airfare". But they also type exact things, like error codes and product SKUs, where precise matching matters. Choosing the wrong approach gives frustrating results.

## How Does It Work?

```mermaid
%% title: Keyword search versus semantic search
flowchart TD
    Q(["User query"]):::client --> W{"Which kind of match matters?"}
    W -- "Exact words, names, codes" --> K1["Look up words in inverted index"]:::service
    K1 --> K2["Score by word frequency (BM25)"]:::service
    W -- "Meaning, synonyms" --> S1["Embed the query"]:::ai
    S1 --> S2["Find nearest document vectors"]:::store
    K2 --> R(["Ranked results"]):::ok
    S2 --> R
```

**Keyword search** builds an *inverted index*, like the index at the back of a book that maps each word to the pages containing it. Results are scored by how often and how rarely the words appear, with BM25 being the popular formula. It is fast, transparent and needs no AI model.

**Semantic search** embeds every document once, embeds each query at search time, and returns the nearest vectors using [vector search](/topics/embeddings/vector-search).

| Query | Document | Keyword | Semantic |
|---|---|---|---|
| "fix slow website" | "Speed up your WordPress site" | Misses (no shared words) | Finds it |
| "ERR_CONNECTION_RESET" | Page containing that exact code | Finds it | May return vaguely related errors |
| "python" | Article about snakes and an article about code | Matches both | Depends on context in query |
| "not refundable" | "Refunds are available" | Matches "refund" | May score high despite opposite meaning |

| Aspect | Keyword | Semantic |
|---|---|---|
| Handles synonyms | No | Yes |
| Exact names, IDs, codes | Excellent | Weak |
| Setup | Simple | Needs embeddings and an index |
| Explainability | Easy: highlight matched words | Harder |
| Cost | Low | Embedding and storage cost |
| Multilingual | Per language | Often works across languages |

## Real-World Examples

- A docs site using semantic search so "how to log out everywhere" finds "Sign out of all devices".
- A code repository using keyword search for a function name, where exactness is everything.
- An e-commerce site blending both: exact SKUs by keyword, vague descriptions by meaning.

## Practical Applications

- Choose **keyword** for IDs, legal citations, code, and small simple sites.
- Choose **semantic** for natural-language questions, FAQs and support content.
- Choose **both** ([hybrid search](/topics/embeddings/hybrid-search)) for most serious products.

## Code Examples

A side-by-side demo, with a simple word-overlap check standing in for keyword search:

```python
from sentence_transformers import SentenceTransformer, util

docs = ["Speed up your WordPress site", "Our refund policy", "Contact the sales team"]
query = "fix slow website"

# Keyword: count shared words
q_words = set(query.lower().split())
for d in docs:
    shared = q_words & set(d.lower().split())
    print("keyword", len(shared), d)

# Semantic: compare embeddings
model = SentenceTransformer("all-MiniLM-L6-v2")
scores = util.cos_sim(model.encode(query), model.encode(docs))[0]
for d, s in zip(docs, scores):
    print("semantic", round(float(s), 2), d)
```

The keyword scores are all 0 because no words overlap, while the semantic score singles out the WordPress speed article. Real keyword search uses a proper engine (database full-text search, Elasticsearch, etc.) rather than this toy count.

## Related Terminology

- **Lexical search:** another name for keyword search.
- **BM25:** a standard keyword ranking formula.
- **Inverted index:** word-to-documents lookup table.
- **Recall and precision:** finding everything relevant versus returning only relevant things.

## Common Mistakes / Limitations

- Replacing keyword search entirely and breaking exact-match lookups.
- Assuming semantic search never needs tuning. Chunking and model choice matter a lot.
- Forgetting that semantic results can be confident and wrong.
- Not testing with real user queries.

## Related Topics

[Hybrid Search](/topics/embeddings/hybrid-search), [Vector Search](/topics/embeddings/vector-search), [Semantic Similarity](/topics/embeddings/semantic-similarity), [Introduction to Vector Databases](/topics/embeddings/vector-databases).

## Summary

- Keyword search matches words; semantic search matches meaning.
- Keyword wins on exact terms and simplicity; semantic wins on synonyms and natural questions.
- Each fails where the other succeeds.
- Combining them is the common production answer.
