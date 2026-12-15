---
description: The standard way to compare embeddings. Learn the cosine similarity formula with small worked numbers and implement it in NumPy.
difficulty: intermediate
keywords: cosine similarity, dot product, angle, normalisation, euclidean distance, NumPy, embeddings
related: embeddings/semantic-similarity, embeddings/vector-embeddings, embeddings/vector-search, embeddings/vector-databases
---

## Introduction

To compare two embeddings you need a single number. The most widely used choice is **cosine similarity**. It looks at the *direction* two vectors point in, ignoring how long they are, which is a good match for meaning.

## Simple Definition

> **Cosine similarity** is the cosine of the angle between two vectors: 1 means same direction, 0 means unrelated (at right angles), -1 means opposite.

Picture two arrows from the same starting point. If they point the same way, they are similar, even if one is longer.

## Why Is It Important?

- It is the default metric for most text embedding models and [vector databases](/topics/embeddings/vector-databases).
- It ignores vector length, so a long document and a short query can still be compared fairly.
- It is cheap: just multiplications and additions.

## How Does It Work?

The formula:

```
cosine(a, b) = (a · b) / (|a| × |b|)
```

- `a · b` is the **dot product**: multiply matching positions and add them up.
- `|a|` is the **length** of a: the square root of the sum of its squares.

Worked example with `a = [1, 2]` and `b = [2, 3]`:

| Step | Calculation | Result |
|---|---|---|
| Dot product | 1×2 + 2×3 | 8 |
| Length of a | sqrt(1 + 4) | 2.236 |
| Length of b | sqrt(4 + 9) | 3.606 |
| Cosine | 8 / (2.236 × 3.606) | 0.992 |

Almost the same direction, so very similar. Now `a = [1, 0]` and `c = [0, 1]`: dot product is 0, so cosine is 0. They are unrelated.

```mermaid
%% title: Computing cosine similarity
flowchart TD
    A(["Two vectors a and b"]):::client --> N{"Already scaled<br/>to length 1?"}
    N -- "Yes" --> D["Dot product only"]:::service
    N -- "No" --> D2["Dot product"]:::service
    D2 --> L["Divide by both lengths"]:::service
    D --> S["Score from -1 to 1"]:::neutral
    L --> S
    S -- "Near 1" --> P["Same direction: similar"]:::ok
    S -- "Near 0" --> Z["Right angle: unrelated"]:::neutral
    S -- "Near -1" --> O["Opposite direction"]:::fail
```

**Shortcut: normalise first.** If every vector is scaled to length 1, the lengths in the formula become 1, so cosine similarity equals the plain dot product. Many embedding models and databases do this for speed.

| Metric | Measures | Higher means |
|---|---|---|
| Cosine similarity | Angle | More similar |
| Dot product | Angle and length | More similar (if unnormalised, length matters) |
| Euclidean distance | Straight-line gap | **Less** similar |

For normalised vectors, all three give the same ranking.

## Real-World Examples

- A search box scores a query against thousands of stored article vectors and returns the highest cosine scores.
- A recommendation widget compares the current post with all others and shows the top three.

## Practical Applications

- Ranking search results.
- Finding near-duplicates above a threshold.
- Configuring the "distance metric" of a vector index; pick the one your embedding model recommends.

## Code Examples

```python
import numpy as np

def cosine_similarity(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    # Dot product divided by the product of the vector lengths
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

print(cosine_similarity([1, 2], [2, 3]))   # about 0.992
print(cosine_similarity([1, 0], [0, 1]))   # 0.0
print(cosine_similarity([1, 2], [-1, -2])) # -1.0 (opposite)
```

Step by step: convert inputs to NumPy arrays, `np.dot` gives the top of the formula, `np.linalg.norm` gives each length, and dividing yields the score.

Comparing one query against many documents at once:

```python
import numpy as np

docs = np.array([[1.0, 2.0], [0.0, 1.0], [2.0, 3.0]])
query = np.array([2.0, 3.0])

# Normalise each row to length 1, then a matrix product gives every score
docs_n = docs / np.linalg.norm(docs, axis=1, keepdims=True)
query_n = query / np.linalg.norm(query)
scores = docs_n @ query_n

print(scores)             # one score per document
print(scores.argmax())    # index of the best match
```

## Related Terminology

- **Dot product:** sum of element-wise products.
- **Unit vector:** a vector of length 1.
- **Cosine distance:** `1 - cosine similarity`, so smaller means closer.
- **Magnitude:** vector length.

## Common Mistakes / Limitations

- Mixing up similarity (higher is closer) and distance (lower is closer).
- Dividing by zero when a vector is all zeros.
- Using a different metric than the model was trained for.
- Thinking 0.8 means "80% similar". Scores are only meaningful relative to each other within one model.
- Comparing vectors from different models.

## Related Topics

[Semantic Similarity](/topics/embeddings/semantic-similarity), [What Are Vector Embeddings?](/topics/embeddings/vector-embeddings), [Vector Search](/topics/embeddings/vector-search).

## Summary

- Cosine similarity compares the direction of two vectors.
- Formula: dot product divided by the product of lengths.
- Range is -1 to 1; higher is more similar.
- With normalised vectors it equals the dot product.
- Rank by score; do not read it as a percentage.
