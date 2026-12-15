---
description: Learn how K-Means groups unlabeled data into k clusters by repeatedly moving cluster centers, and how to choose k.
difficulty: intermediate
keywords: k-means, clustering, centroid, inertia, elbow method, silhouette score, unsupervised
related: machine-learning/clustering, machine-learning/unsupervised-learning, machine-learning/k-nearest-neighbors, machine-learning/features-and-labels
---

## Introduction

Imagine pouring a bag of mixed buttons onto a table and sorting them into piles by similarity, without anyone telling you the categories. **K-Means** does this automatically for data. It is the most popular [clustering](/topics/machine-learning/clustering) algorithm because it is simple, fast and often good enough.

## Simple Definition

> **K-Means** splits data into **k** groups (clusters) by placing k center points (**centroids**) and assigning each data point to its nearest centroid, repeating until the centers stop moving.

You choose k; the algorithm finds the groups. No labels are required, so it is [unsupervised learning](/topics/machine-learning/unsupervised-learning).

## Why Is It Important?

It reveals natural groupings you did not know existed, such as customer types, and is cheap enough to run on large datasets. It is also a common step for compressing data or creating features.

## How Does It Work?

```mermaid
%% title: The K-Means loop
flowchart TD
    A(["Choose k"]):::client --> B["Initialize k centroids<br/>(k-means++)"]:::service
    B --> C["Assign each point to<br/>the nearest centroid"]:::service
    C --> D["Move each centroid to the<br/>mean of its points"]:::service
    D --> E{"Assignments stopped<br/>changing?"}
    E -- "No: repeat" --> C
    E -- "Yes" --> F(["Final clusters"]):::ok
```

1. **Choose k**, the number of clusters you want.
2. **Initialize** k centroids. Scikit-learn uses **k-means++**, a smart start that spreads the initial centroids apart.
3. **Assign** every point to its nearest centroid using Euclidean (straight-line) distance.
4. **Update** each centroid to the average position of the points assigned to it.
5. **Repeat** steps 3 and 4 until assignments stop changing.

The algorithm minimizes **inertia**: the sum of squared distances from each point to its centroid. Because the result depends on the starting positions, it is run several times with different starts and the best result is kept.

### Choosing k

| Method | Idea |
|---|---|
| **Elbow method** | Plot inertia for several k; pick the point where improvement flattens like an elbow |
| **Silhouette score** | Measures how well each point fits its own cluster versus others (ranges -1 to 1; higher is better) |
| **Domain knowledge** | Sometimes the business needs, say, exactly 4 segments |

## Real-World Examples

- Customer segmentation: "bargain hunters", "loyal big spenders", "occasional visitors".
- Grouping news articles by topic.
- Colour quantization: reducing an image to its k dominant colours.

## Practical Applications

Marketing segmentation, document grouping, image compression, sensor and anomaly analysis, and generating starting labels for later supervised work.

## Code Examples

```python
from sklearn.datasets import make_blobs
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

X, _ = make_blobs(n_samples=600, centers=4, cluster_std=1.0, random_state=7)
X = StandardScaler().fit_transform(X)

for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=7).fit(X)
    print(f"k={k}  inertia={km.inertia_:8.1f}  silhouette={silhouette_score(X, km.labels_):.3f}")

final = KMeans(n_clusters=4, n_init=10, random_state=7).fit(X)
print("cluster sizes:", [int((final.labels_ == i).sum()) for i in range(4)])
print("centroids:\n", final.cluster_centers_.round(2))
print("new point cluster:", final.predict([[0.0, 0.0]]))
```

Step by step: `make_blobs` creates points around 4 centers (we ignore the true labels with `_`). We scale features because K-Means relies on distance. The loop tries k from 2 to 7 and prints inertia (look for the elbow) and silhouette score (should peak near 4). We then fit k=4, inspect cluster sizes and centroids, and use `predict` to assign a new point. `n_init=10` runs ten different starts and keeps the best.

## Related Terminology

- **Centroid:** the mean position of a cluster.
- **Inertia:** total squared distance to centroids; lower means tighter clusters.
- **k-means++:** a smarter initialization.
- **Hard assignment:** each point belongs to exactly one cluster.

## Common Mistakes and Limitations

- Not scaling features, so large-valued features dominate.
- Assuming clusters exist: K-Means will always return k groups, even in random data.
- It prefers round, similarly sized clusters; it struggles with elongated, ring-shaped or very uneven groups (consider DBSCAN or Gaussian mixtures).
- Sensitive to outliers, since means get pulled.
- Works on numeric data; categorical features need encoding or a different method.
- Inertia always falls as k grows, so never choose k by minimizing inertia alone.

## Related Topics

- [Clustering](/topics/machine-learning/clustering)
- [Unsupervised Learning](/topics/machine-learning/unsupervised-learning)
- [K-Nearest Neighbors](/topics/machine-learning/k-nearest-neighbors)
- [Features and Labels](/topics/machine-learning/features-and-labels)

## Summary

K-Means groups unlabeled data by alternating between assigning points to the nearest centroid and moving centroids to the cluster average. It is fast and intuitive, but you must choose k, scale features, and remember it assumes compact, roughly round clusters.
