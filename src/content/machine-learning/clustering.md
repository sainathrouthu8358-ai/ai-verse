---
description: Clustering groups similar items together without being told the groups in advance. Learn how it works, where it is used, and see it in Python.
difficulty: beginner
keywords: clustering, groups, segments, similarity, k-means, DBSCAN, hierarchical, unsupervised, customer segmentation
related: machine-learning/unsupervised-learning, machine-learning/k-means-clustering, machine-learning/classification, machine-learning/features-and-labels
---

## Introduction

Walk into a library where the books have been dumped on the floor with no catalog. Without anyone telling you the categories, you would still start making piles: cooking books here, travel guides there, children's stories in a third pile. You grouped by *similarity*. A computer can do the same with data, and that is **clustering**.

## Simple Definition

> **Clustering** is an unsupervised learning technique that automatically groups data points so that items in the same group (a **cluster**) are more similar to each other than to items in other groups.

The important word is *automatically*. In [classification](/topics/machine-learning/classification) you supply the categories and labeled examples. In clustering there are **no labels**: the algorithm discovers the groups itself, and you interpret what they mean afterwards.

## Why Is It Important?

Most real-world data has no labels, because labeling is slow and expensive. Clustering lets you extract structure from it anyway:

- Discover customer segments you did not know existed.
- Organize thousands of documents or support tickets by topic.
- Compress or summarize data by working with groups instead of individual items.
- Spot unusual items that fit no group (a form of anomaly detection).

## How Does It Work?

All clustering algorithms need a way to measure **similarity**, usually the *distance* between two items described by their [features](/topics/machine-learning/features-and-labels). Close together means similar.

```flow
title: A generic clustering workflow
Choose features -> Scale the features -> Pick an algorithm -> Run it to get groups -> Inspect and name each cluster
```

1. **Choose features.** For customers: age, orders per year, average spend.
2. **Scale them.** If spend is in thousands and age is under 100, distance would be dominated by spend. Rescale so each feature counts fairly.
3. **Pick an algorithm** (see below).
4. **Run it.** Each item receives a cluster ID.
5. **Interpret.** Look at the average of each cluster and give it a human name, such as "frequent big spenders".

### Common algorithms

| Algorithm | Idea | You must choose | Strengths | Weaknesses |
|---|---|---|---|---|
| [K-Means](/topics/machine-learning/k-means-clustering) | Assign points to the nearest of *k* centers, move the centers, repeat | Number of clusters *k* | Fast, simple | Assumes round, similar-sized clusters |
| Hierarchical | Repeatedly merge the closest groups into a tree | Where to cut the tree | Shows structure at many levels | Slow on large data |
| DBSCAN | Clusters are dense regions separated by sparse areas | Neighborhood size and density | Finds odd shapes, flags outliers | Struggles when densities vary |

## Real-World Examples

- **E-commerce:** grouping shoppers into segments (bargain hunters, loyal regulars, one-time buyers) so each receives different offers.
- **Streaming:** grouping viewers with similar tastes to power recommendations.
- **News and support:** clustering articles or tickets into topics.
- **Images:** grouping photos by dominant color or content.
- **Security:** treating items that belong to no cluster as suspicious.

## Practical Applications

Clustering is a great *exploration* tool. Use it early in a project to understand your data, to create segments for marketing, or to produce rough labels that a person can review before training a supervised model. It is not a good choice when you already know the exact categories you want: use classification instead.

## Code Examples

Group customers by age and yearly spend with scikit-learn:

```python
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

# Each row is one customer: [age, yearly_spend]
customers = np.array([
    [22, 300], [25, 350], [24, 280],       # young, low spend
    [45, 2500], [50, 2700], [48, 2600],    # middle-aged, high spend
    [65, 900], [70, 800], [68, 950],       # older, medium spend
])

# 1. Scale features so age and spend are comparable
scaled = StandardScaler().fit_transform(customers)

# 2. Ask for 3 clusters and fit. No labels are provided anywhere.
model = KMeans(n_clusters=3, n_init=10, random_state=42)
cluster_ids = model.fit_predict(scaled)

# 3. Inspect: which customers landed together?
for row, cid in zip(customers, cluster_ids):
    print(f"customer {row} -> cluster {cid}")
```

Step by step: scaling puts features on the same footing, `fit_predict` learns the groups and returns each row's cluster number, and you then study the groups to decide what they mean. The cluster numbers themselves (0, 1, 2) are arbitrary names, not categories.

## Related Terminology

- **Cluster** — a group of similar data points.
- **Centroid** — the center point of a cluster (used by K-Means).
- **Distance metric** — how "closeness" is measured, commonly Euclidean distance.
- **Outlier** — a point that does not belong to any cluster.
- **Silhouette score** — a number from -1 to 1 describing how well separated the clusters are.

## Common Mistakes

- **Not scaling features**, so one large-valued feature decides everything.
- **Trusting the clusters blindly.** The algorithm will always return groups, even if the data has no real structure.
- **Picking the number of clusters at random.** Try several values and compare, for example with the silhouette score.
- **Treating cluster IDs as meaningful labels** between runs; they can change.

## Related Topics

[Unsupervised Learning](/topics/machine-learning/unsupervised-learning), [K-Means Clustering](/topics/machine-learning/k-means-clustering), [Classification](/topics/machine-learning/classification), [Features and Labels](/topics/machine-learning/features-and-labels).

## Summary

- Clustering finds groups in **unlabeled** data using similarity.
- Scale your features, choose an algorithm, then interpret the groups yourself.
- K-Means is the simplest; DBSCAN and hierarchical methods handle other shapes.
- It is best for exploration and segmentation, not for predicting known categories.
