---
description: Measure how close in meaning two texts are using embeddings. Learn scores, thresholds, ranking and why similarity is not the same as correctness.
difficulty: intermediate
keywords: semantic similarity, similarity score, threshold, ranking, paraphrase, duplicates, embeddings
related: embeddings/cosine-similarity, embeddings/text-embeddings, embeddings/vector-search, embeddings/semantic-search-vs-keyword-search
---

## Introduction

"Reset my password" and "I forgot my login" share no important words, yet they mean nearly the same thing. **Semantic similarity** is the score that captures this. With embeddings, you can compute it for any two pieces of text in a fraction of a millisecond.

## Simple Definition

> **Semantic similarity** is a number describing how close in meaning two items are, usually computed as how close their embedding vectors are.

## Why Is It Important?

It is the core operation behind search by meaning, duplicate detection, recommendations, clustering and the retrieval step of RAG. Everything that asks "which of these is most like that?" uses it.

## How Does It Work?

```mermaid
%% title: Computing similarity between two texts
flowchart TD
    A["Text A"]:::client --> EA["Embed with the same model"]:::ai
    B["Text B"]:::client --> EB["Embed with the same model"]:::ai
    EA -- "Vector A" --> S["Similarity function: cosine"]:::service
    EB -- "Vector B" --> S
    S --> R(["One score"]):::ok
```

1. Embed both texts with the **same model**.
2. Apply a similarity function. The usual one is [cosine similarity](/topics/embeddings/cosine-similarity), which gives a score from -1 to 1 (for text, usually between 0 and 1).
3. Compare the score against other scores or a threshold.

A tiny example with 2D vectors:

| Pair | Vectors | Score (cosine) |
|---|---|---|
| "cat" vs "kitten" | `[0.9, 0.1]` vs `[0.85, 0.2]` | about 0.99 |
| "cat" vs "invoice" | `[0.9, 0.1]` vs `[0.1, 0.9]` | about 0.22 |

**Ranking beats absolute scores.** A 0.62 may be an excellent match with one model and a poor one with another, because each model spreads scores differently. The reliable approach is to score all candidates and sort. If you need a cutoff ("show only relevant results"), choose a threshold by testing on real examples from your data.

| Use | What you do |
|---|---|
| Search | Rank documents by score against the query |
| Duplicate detection | Flag pairs above a high threshold |
| Classification | Pick the label whose description scores highest |
| Clustering | Group items whose scores are mutually high |

## Real-World Examples

- A Q&A site shows "similar questions" as you type your own.
- A support tool auto-links a new ticket to an existing known issue.
- A content team finds near-duplicate blog posts before publishing.

## Practical Applications

- Related-content sections.
- FAQ matching and chatbot retrieval.
- Grouping survey answers into themes.
- Detecting plagiarism or paraphrased copies.

## Code Examples

```python
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

pairs = [
    ("How do I reset my password?", "I forgot my login details"),
    ("How do I reset my password?", "What is the weather in Paris?"),
]

for a, b in pairs:
    va, vb = model.encode([a, b])         # embed both sentences
    score = util.cos_sim(va, vb).item()   # similarity as a float
    print(f"{score:.2f}  {a!r} vs {b!r}")
```

The first pair should score clearly higher than the second. The exact numbers depend on the model, so only compare scores produced by the same one.

## Related Terminology

- **Threshold:** the score above which you call two items "similar".
- **Top-k:** the k highest-scoring results.
- **Paraphrase:** same meaning, different words.
- **Relatedness vs similarity:** "doctor" and "hospital" are related but not synonyms.

## Common Mistakes / Limitations

- Treating the score as a percentage of "sameness". It is not.
- Using one fixed threshold across different models or content types.
- Assuming similar means correct. "The product is safe" and "The product is not safe" can score very high.
- Comparing very short text (single words) against long passages, which skews scores.
- Skipping evaluation. Test with a dozen real queries and check the top results by eye.

## Related Topics

[Cosine Similarity](/topics/embeddings/cosine-similarity), [Vector Search](/topics/embeddings/vector-search), [Semantic Search vs Keyword Search](/topics/embeddings/semantic-search-vs-keyword-search), [Text Embeddings](/topics/embeddings/text-embeddings).

## Summary

- Semantic similarity scores how close two meanings are.
- Embed both texts with the same model, then apply cosine similarity.
- Rank candidates; set thresholds only after testing on your data.
- High similarity does not guarantee agreement or correctness.
