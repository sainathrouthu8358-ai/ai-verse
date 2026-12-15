---
description: Learn how models find groups and hidden patterns in data that has no labels, with a clustering example in Python.
difficulty: beginner
keywords: unsupervised, clustering, dimensionality reduction, anomaly detection, unlabeled data, k-means, PCA
related: machine-learning/clustering, machine-learning/k-means-clustering, machine-learning/supervised-learning, machine-learning/types-of-machine-learning
---

## Introduction

Imagine being handed a box of thousands of unlabeled photos and asked to sort them. Nobody tells you the categories. You would still start making piles: beaches, mountains, people, food. You discovered structure by noticing similarity. That is **unsupervised learning**.

## Simple Definition

> **Unsupervised learning** looks for patterns, groups or structure in data that has **no labels**, with no correct answers provided.

Because there is no teacher, the model is not judged against a "right" answer. It simply organizes the data in a way that reveals something useful.

## Why Is It Important?

Labeled data is expensive, because people have to tag it, while raw data is plentiful. Unsupervised learning lets you extract value from that raw data: segmenting customers, spotting unusual activity, compressing information and exploring datasets you do not yet understand.

## How Does It Work?

```flow
title: Unsupervised learning workflow
Unlabeled data -> Choose a method -> Model finds structure -> Humans interpret the result
```

```mermaid
%% title: What unsupervised learning can find
flowchart TD
    A[("Unlabeled data")]:::store --> B{"What do you<br/>want to find?"}
    B -- "Groups of similar items" --> C["Clustering"]:::ai
    B -- "Fewer columns" --> D["Dimensionality reduction<br/>(for example PCA)"]:::ai
    B -- "Items unlike the rest" --> E["Anomaly detection"]:::ai
    C --> F(["Humans interpret the result"]):::human
    D --> F
    E --> F
```

The three most common tasks:

| Task | What it does | Example |
|---|---|---|
| **Clustering** | Groups similar items | Customer segments |
| **Dimensionality reduction** | Shrinks many columns into a few while keeping the important variation | Visualizing a 50-column dataset on a 2D chart (for example with **PCA**, principal component analysis) |
| **Anomaly detection** | Finds items unlike the rest | Unusual bank transactions |

For clustering, an algorithm typically measures the **distance** between items (how alike their numbers are) and groups the ones that sit close together. See [Clustering](/topics/machine-learning/clustering) and [K-Means Clustering](/topics/machine-learning/k-means-clustering).

## Real-World Examples

- **Marketing:** grouping shoppers by purchase behavior to target campaigns.
- **Streaming services:** grouping similar viewers or similar titles.
- **Security:** flagging network traffic that looks unlike normal activity.
- **News sites:** grouping articles about the same story.

## Practical Applications

Use unsupervised learning when you want to explore, not predict. On a website you might cluster visitors by browsing behavior, detect odd traffic spikes that could be bots, or group support tickets into themes before deciding on categories. Results often feed later steps, such as using discovered segments as labels for a supervised model.

## Code Examples

This example groups customers by annual income and spending score using K-means.

```python
import numpy as np
from sklearn.cluster import KMeans

# Each row: [annual income (thousands), spending score 1-100]
customers = np.array([
    [15, 80], [16, 75], [18, 85],      # low income, high spending
    [70, 20], [75, 15], [80, 25],      # high income, low spending
    [60, 85], [65, 90], [70, 80],      # high income, high spending
])

# Ask for 3 groups. No labels are given.
model = KMeans(n_clusters=3, n_init=10, random_state=0)
model.fit(customers)

print("Group of each customer:", model.labels_)
print("Group centers:", model.cluster_centers_)
print("New customer group:", model.predict([[68, 82]]))
```

Step by step: we give the algorithm only the numbers. It places three center points, assigns each customer to the nearest center, and moves the centers until stable. The group numbers (0, 1, 2) are arbitrary, so a human must look at each group and decide what it means.

## Related Terminology

- **Cluster** — a group of similar data points.
- **Centroid** — the center point of a cluster.
- **Distance metric** — how similarity is measured, commonly Euclidean (straight-line) distance.
- **Dimensionality reduction** — reducing the number of input columns.
- **Anomaly / outlier** — a point that differs strongly from the rest.

## Common Mistakes and Limitations

- **No single right answer.** Different settings give different groups, and judging quality is harder than with labels.
- **Choosing the number of clusters blindly.** Methods like K-means need you to pick it.
- **Unscaled features.** A column in thousands will dominate one measured in single digits, so scale the data first.
- **Over-reading the results.** Clusters show similarity, not necessarily meaningful categories.

## Related Topics

[Clustering](/topics/machine-learning/clustering), [K-Means Clustering](/topics/machine-learning/k-means-clustering), [Supervised Learning](/topics/machine-learning/supervised-learning), [Types of Machine Learning](/topics/machine-learning/types-of-machine-learning).

## Summary

- Unsupervised learning finds structure in unlabeled data.
- Main tasks: clustering, dimensionality reduction and anomaly detection.
- There is no answer key, so humans must interpret and validate the results.
- It is ideal for exploration and segmentation.
- Scale your features and test several settings.
