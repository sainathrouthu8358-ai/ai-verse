---
description: Combine meaning-based search with exact conditions like date, category or user. Learn how metadata filtering works, pre-filter versus post-filter, and common pitfalls.
difficulty: intermediate
keywords: metadata filtering, pre-filtering, post-filtering, payload, where clause, vector search filter, access control, multi-tenant
related: embeddings/vector-search, embeddings/vector-databases, embeddings/hybrid-search, embeddings/qdrant, embeddings/chromadb
---

## Introduction

Vector search answers "what is similar in meaning?" But real questions also have hard rules: "only documents from 2026", "only this customer's files", "only English". These rules are not about meaning, so you handle them with **metadata filtering**.

## Simple Definition

> **Metadata filtering** restricts a vector search to records whose structured fields (metadata) match conditions, such as `category = "billing"` or `year >= 2025`.

## Why Is It Important?

- **Correctness.** A semantically close result from the wrong product version is still wrong.
- **Security.** Multi-user apps must never retrieve another user's documents. A filter on `user_id` enforces that.
- **Efficiency.** Narrowing candidates can speed search and improve quality.

## How Does It Work?

Each stored vector carries **metadata**, key-value fields you attach when saving it (source, date, author, tags). At query time you pass the query vector plus a filter.

```mermaid
%% title: Post-filter versus filter during search
flowchart TD
    Q(["Query and filter"]):::client --> E["Embed the query"]:::ai
    E --> W{"When is the filter applied?"}
    W -- "After the search" --> P1["Search top-k in vector index"]:::store
    P1 --> P2["Drop non-matching results"]:::service
    P2 --> P3(["May return fewer than k"]):::fail
    W -- "During the search" --> F1["Index traversal skips non-matches"]:::store
    F1 --> F2(["Full top-k of matching results"]):::ok
```

### Pre-filter vs post-filter

| Approach | How | Problem |
|---|---|---|
| Post-filter | Search for top-k, then drop non-matching | May return fewer than k, or none |
| Pre-filter | Restrict to matching records first, then search | Can be slow if the index is not built for it |
| Filter during search | Index traversal skips non-matches | Best, but needs database support |

Example of the post-filter failure: you ask for 10 results, 9 of them belong to the wrong tenant and get dropped, so you return only 1. Good vector databases apply the filter inside the search so you still receive 10 valid results.

### Typical filter operators

- Equality: `source == "faq"`
- Range: `date >= 2026-01-01`
- Set membership: `tag in ["billing", "refunds"]`
- Combinations with AND, OR, NOT

### Design tips

- Store small, filterable fields as metadata, not long text.
- Keep field names and types consistent.
- Create indexes on fields you filter by often, if your database supports it.

## Real-World Examples

- A help center chatbot filtering by product and language.
- An enterprise assistant filtering by department permissions.
- A news search restricted to the last 30 days.

## Practical Applications

- Access control in RAG.
- Versioned documentation (only retrieve docs for version 3).
- Multi-tenant SaaS, one filter or namespace per customer.

## Code Examples

With ChromaDB:

```python
import chromadb

client = chromadb.Client()
col = client.create_collection(name="docs")
col.add(
    ids=["a", "b"],
    documents=["Refund policy for annual plans", "Refund policy for monthly plans"],
    metadatas=[{"plan": "annual"}, {"plan": "monthly"}],
)

res = col.query(
    query_texts=["how do refunds work?"],
    n_results=1,
    where={"plan": "annual"},
)
print(res["documents"])
```

## Related Terminology

| Term | Meaning |
|---|---|
| Payload / metadata | Structured fields stored with a vector |
| Selectivity | Fraction of records a filter keeps |
| Namespace / tenant | Hard partition of data per customer |
| Predicate | A single condition in a filter |

## Common Mistakes/Limitations

- **Relying on post-filtering** and getting empty results.
- **Using the model to enforce permissions.** Filter in the database, not in the prompt.
- **Inconsistent metadata** (`"2026"` text in some records, numbers in others).
- **Very restrictive filters** can slow some approximate indexes or reduce recall.
- **Forgetting to update metadata** when source documents change.

## Related Topics

- [Vector Search](/topics/embeddings/vector-search)
- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [Hybrid Search](/topics/embeddings/hybrid-search)
- [Qdrant](/topics/embeddings/qdrant)

## Summary

Metadata filtering lets semantic search obey hard rules. Attach structured fields to every vector, filter inside the database search rather than afterward, and always enforce security with filters, never with prompts.
