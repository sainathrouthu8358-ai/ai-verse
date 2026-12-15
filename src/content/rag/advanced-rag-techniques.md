---
description: Go beyond basic RAG with query rewriting, HyDE, multi-query, hybrid search, reranking, parent-child chunks and agentic RAG. Learn what each fixes and when it is worth the cost.
difficulty: advanced
keywords: advanced RAG, query rewriting, HyDE, multi-query, hybrid search, reranking, parent-child chunks, agentic RAG, BM25
related: rag/retrieving-relevant-information, rag/rag-evaluation, rag/building-a-rag-pipeline, embeddings/hybrid-search, embeddings/reranking, embeddings/metadata-filtering
---

## Introduction

A basic RAG pipeline (embed, search, answer) works surprisingly well, then plateaus. Users ask vague follow-ups, documents use different words than questions, and the right chunk sits at rank 9 instead of rank 2. **Advanced RAG techniques** are targeted fixes for those specific failures. The key habit: find the failure first, then pick the technique that addresses it.

## Simple Definition

> **Advanced RAG** is a set of add-ons that improve what you search for (query side), how you search (retrieval side), and what you keep (post-retrieval side).

## Why Is It Important?

Retrieval quality limits answer quality. Each technique below can lift it, but each adds latency, cost and complexity. Use them because evaluation shows a problem, not because they sound impressive.

## How Does It Work?

```flow
title: Where each technique plugs in
Query side: rewrite / HyDE / multi-query
Search side: hybrid search / parent-child chunks / metadata filters
After search: rerank -> trim -> prompt
```

```mermaid
%% title: Advanced RAG: where each technique plugs in
flowchart TD
    Q(["User question + chat history"]):::client --> QS["Query side<br/>rewrite, multi-query, HyDE"]:::ai
    QS --> RS["Retrieval side<br/>metadata filters"]:::service
    RS --> V["Vector search"]:::service
    RS --> K["Keyword search (BM25)"]:::service
    VS[("Vector store<br/>small chunks + parent sections")]:::store --> V
    V -- "ranked ids" --> F["Merge with reciprocal<br/>rank fusion"]:::service
    K -- "ranked ids" --> F
    F -- "20 to 50 candidates" --> RR["Rerank<br/>keep best 5"]:::ai
    RR --> CC["Optional: compress<br/>or return parent sections"]:::service
    CC --> P["Build prompt"]:::service
    P --> L["LLM answer"]:::ai
```

### Query-side techniques

- **Query rewriting.** Users write "and what about the premium one?" in a chat. A rewrite step uses an LLM to turn it into a standalone question ("What does the premium plan cost?") using the conversation history.
- **Multi-query.** Ask the LLM for 3 to 5 paraphrases of the question, search with each, and merge the results. This helps when wording varies.
- **HyDE (Hypothetical Document Embeddings).** Have the model write a short *fake answer*, then embed that and search with it. A fake answer often looks more like a real document passage than a question does, so it lands closer in vector space. Risk: a wrong fake answer can steer the search wrongly.

### Retrieval-side techniques

- **Hybrid search.** Combine meaning-based vectors with keyword scoring such as BM25 (a classic word-frequency ranking formula). Catches product codes and rare names. See [Hybrid Search](/topics/embeddings/hybrid-search). A common merge method is **reciprocal rank fusion**, which adds `1 / (60 + rank)` from each list.
- **Parent-child chunks.** Search over small chunks (precise matching), but return the larger *parent* section they came from (enough context to answer). Small for finding, large for reading.
- **Metadata filtering.** Restrict by product, date or language before searching. See [Metadata Filtering](/topics/embeddings/metadata-filtering).

### Post-retrieval techniques

- **Reranking.** Fetch 20 to 50 candidates cheaply, then score each (question, chunk) pair with a more accurate model and keep the best 5. See [Reranking](/topics/embeddings/reranking).
- **Context compression.** Remove sentences irrelevant to the question to save tokens.

### Agentic RAG

Instead of a fixed pipeline, an **agent** (an LLM that can call tools in a loop) decides whether to search, what to search for, whether the results are good enough, and whether to search again with a different query or source. It handles multi-step questions ("compare the 2024 and 2025 policies") well, at the price of more calls, slower answers, and less predictable behaviour.

```mermaid
%% title: Agentic RAG loop
flowchart TD
    Q(["User question"]):::client --> A["Agent decides<br/>whether to search, and for what"]:::ai
    A --> D1{"Need more<br/>information?"}
    D1 -- "Yes" --> S["Search tool<br/>pick query and source"]:::service
    S --> VS[("Vector store<br/>or other sources")]:::store
    VS -- "results" --> J["Agent judges results"]:::ai
    J --> D1
    D1 -- "No: enough evidence" --> G["Write grounded answer"]:::ai
    G --> ANS(["Answer with sources"]):::ok
    D1 -- "Step limit reached" --> STOP(["Stop: answer with what was found<br/>or say I don't know"]):::fail
```

| Technique | Fixes | Cost |
|---|---|---|
| Query rewriting | Vague chat follow-ups | 1 extra LLM call |
| Multi-query | Wording mismatch | Several searches |
| HyDE | Short questions, sparse matches | 1 extra LLM call |
| Hybrid search | Exact terms, codes | Keyword index |
| Reranking | Right chunk ranked too low | Latency |
| Parent-child | Fragments lacking context | More storage logic |
| Agentic RAG | Multi-hop questions | Most calls, least predictable |

## Real-World Examples

- **Support bot:** rewriting plus a product-version filter stops "how do I reset it?" from retrieving the wrong device.
- **Legal search:** hybrid search matches exact clause numbers; reranking orders results by true relevance.
- **Research assistant:** an agent searches, reads, notices a gap, and runs a second query.

## Practical Applications

A sensible order of adoption: (1) fix chunking and metadata, (2) add hybrid search, (3) add reranking, (4) add query rewriting for chat, (5) only then consider HyDE, multi-query or agents.

## Code Examples

Query rewriting plus reciprocal rank fusion, both short enough to drop into a pipeline.

```python
import anthropic

claude = anthropic.Anthropic()

def rewrite(history: list[str], question: str) -> str:
    convo = "\n".join(history[-6:])
    msg = claude.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=100,
        temperature=0,
        system="Rewrite the user's last message as a standalone search query. Output only the query.",
        messages=[{"role": "user", "content": f"Conversation:\n{convo}\n\nLast message: {question}"}],
    )
    return msg.content[0].text.strip()

def rrf(rankings: list[list[str]], k: int = 60) -> list[str]:
    """Merge several ranked lists of chunk ids (e.g. vector + keyword)."""
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank, chunk_id in enumerate(ranking, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

# vector_ids and keyword_ids are lists of chunk ids, best first
merged = rrf([["a", "b", "c"], ["c", "a", "d"]])
print(merged)  # ['a', 'c', 'b', 'd']
```

Step by step: `rewrite` feeds the recent conversation to the model and asks for one standalone query. `rrf` gives each chunk a score of `1/(60+rank)` from every list it appears in, so chunks ranked well by both methods rise to the top.

## Related Terminology

- **BM25:** keyword ranking by term frequency and rarity.
- **Cross-encoder:** a model that reads question and chunk together, used for reranking.
- **Reciprocal rank fusion (RRF):** a simple way to merge ranked lists.
- **Multi-hop question:** one needing several facts combined.
- **Latency budget:** the delay users will tolerate.

## Common Mistakes

- Adding techniques without a before/after measurement.
- Stacking everything and ending up with slow, costly answers.
- Trusting HyDE blindly when the model lacks domain knowledge.
- Reranking only 5 candidates; it needs a wider pool to help.
- Giving an agent unlimited loops (set a step cap).

## Related Topics

[Retrieving Relevant Information](/topics/rag/retrieving-relevant-information), [RAG Evaluation](/topics/rag/rag-evaluation), [Hybrid Search](/topics/embeddings/hybrid-search), [Reranking](/topics/embeddings/reranking).

## Summary

- Advanced RAG fixes specific retrieval failures, on the query, search and post-search sides.
- Rewriting, multi-query and HyDE improve the query; hybrid search and parent-child chunks improve matching; reranking improves order.
- Agentic RAG adds decision-making for multi-step questions at higher cost.
- Measure each change before keeping it.
