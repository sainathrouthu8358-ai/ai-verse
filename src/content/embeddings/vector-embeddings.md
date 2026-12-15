---
description: Vectors are points in space. Learn how embeddings place meaning at coordinates, what dimensions are, and how distance becomes similarity.
difficulty: beginner
keywords: vector, dimension, embedding space, distance, coordinates, high-dimensional, norm
related: embeddings/introduction-to-embeddings, embeddings/text-embeddings, embeddings/cosine-similarity, embeddings/semantic-similarity
---

## Introduction

In [Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings) we saw that embeddings are lists of numbers. This article looks at the "list of numbers" part more closely: what a **vector** is, why we call it a point in space, and why having many dimensions is useful.

## Simple Definition

> A **vector embedding** is a point in a many-dimensional space, written as a list of numbers, where nearby points represent similar things.

## Why Is It Important?

Once meaning is a point in space, questions about meaning become questions about geometry:

- "Are these two sentences similar?" becomes "Are these points close?"
- "Find related articles" becomes "Find the nearest points."
- "Group similar feedback" becomes "Find clusters of points."

Geometry is something computers do extremely well and quickly.

## How Does It Work?

**1 dimension** is a number line. **2 dimensions** is a flat map, with `[x, y]`. **3 dimensions** is a room, with `[x, y, z]`. Embeddings simply keep going: a vector with 384 numbers is a point in a 384-dimensional space. You cannot picture it, but the maths works the same.

Here are tiny 3D vectors for fruit and tech words:

| Item | Sweet | Edible | Electronic |
|---|---|---|---|
| apple | 0.8 | 0.9 | 0.1 |
| banana | 0.9 | 0.9 | 0.0 |
| laptop | 0.0 | 0.0 | 1.0 |

"apple" and "banana" are close. "laptop" is far from both. The distance between two points `a` and `b` is the straight-line (Euclidean) distance:

```
distance(apple, banana) = sqrt((0.8-0.9)^2 + (0.9-0.9)^2 + (0.1-0.0)^2) ≈ 0.14
distance(apple, laptop) = sqrt((0.8-0.0)^2 + (0.9-0.0)^2 + (0.1-1.0)^2) ≈ 1.5
```

Small distance means similar. In practice we often measure the *angle* between vectors instead, which is [cosine similarity](/topics/embeddings/cosine-similarity).

**Why so many dimensions?** Meaning has countless aspects: topic, tone, formality, place, time. More dimensions give the model more room to separate and organise them. Too many costs storage and speed; this is a trade-off, not a "more is always better" rule.

```flow
title: From meaning to geometry
A sentence -> Model outputs a vector -> A point in space -> Nearby points = similar meaning
```

## Real-World Examples

- A music app places each song at a point; "chill acoustic" songs cluster together.
- An e-commerce site places each product description as a point and recommends the nearest ones.
- A famous demo shows that in a good space, the direction from "king" to "queen" roughly matches the direction from "man" to "woman".

## Practical Applications

- Nearest-neighbour lookups ([vector search](/topics/embeddings/vector-search)).
- Visualising your data by squashing many dimensions down to 2D (tools such as PCA or UMAP).
- Clustering topics in a pile of support tickets.

## Code Examples

Compute distance between vectors with NumPy:

```python
import numpy as np

apple  = np.array([0.8, 0.9, 0.1])
banana = np.array([0.9, 0.9, 0.0])
laptop = np.array([0.0, 0.0, 1.0])

def distance(a, b):
    # Subtract, square, sum, square root: straight-line distance
    return np.linalg.norm(a - b)

print(distance(apple, banana))  # small: similar
print(distance(apple, laptop))  # large: different
```

`np.linalg.norm` computes the length of a vector. Subtracting two points gives the arrow between them; its length is the distance.

## Related Terminology

- **Dimensionality:** the number of values in each vector.
- **Euclidean distance:** straight-line distance.
- **Norm / magnitude:** the length of a vector.
- **Normalised vector:** a vector scaled to length 1, which makes comparisons simpler.
- **Embedding space:** the whole collection of possible points.

## Common Mistakes / Limitations

- Comparing vectors of different lengths. They must come from the same model.
- Trusting 2D plots too much. Squashing hundreds of dimensions into two distorts distances.
- Assuming distance has an absolute meaning. A "small" distance in one model may be "large" in another; only compare within one model.
- Believing each dimension stands for a single concept.

## Related Topics

[Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings), [Text Embeddings](/topics/embeddings/text-embeddings), [Cosine Similarity](/topics/embeddings/cosine-similarity), [Vector Search](/topics/embeddings/vector-search).

## Summary

- A vector is a list of numbers; an embedding is a vector that encodes meaning.
- Think of it as a point on a many-dimensional map.
- Close points mean similar items; distance turns meaning into maths.
- Dimensions are a size-versus-detail trade-off.
- Only compare vectors from the same model.
