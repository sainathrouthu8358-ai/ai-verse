---
description: Learn how K-Nearest Neighbors classifies a new point by looking at the most similar examples, and why scaling matters.
difficulty: intermediate
keywords: KNN, k-nearest neighbors, distance, euclidean, lazy learning, feature scaling, classification
related: machine-learning/classification, machine-learning/regression, machine-learning/support-vector-machines, machine-learning/k-means-clustering
---

## Introduction

"Tell me who your friends are and I will tell you who you are." That is the whole idea behind **K-Nearest Neighbors (KNN)**. To guess something about a new item, look at the most similar items you already know about and copy their answer.

## Simple Definition

> **K-Nearest Neighbors** predicts the label of a new point by finding the **k** closest training points and taking a majority vote (classification) or average (regression).

## Why Is It Important?

KNN is perhaps the easiest algorithm to understand, has almost no training step, and makes a great baseline. It also introduces ideas of distance and similarity that appear in search, recommendations and embeddings in modern AI.

## How Does It Work?

```flow
title: KNN prediction with k = 5
New data point -> Measure distance to every training point -> Pick the 5 nearest -> Majority vote -> Predicted class
```

1. **Store the training data.** KNN is called a **lazy learner**: it does not build a model up front; it just memorizes the data.
2. **Measure distance.** The most common choice is **Euclidean distance**, the straight-line distance between points. If you have two features, it is like measuring on a map.
3. **Find the k nearest.** Choose the k training points with the smallest distance.
4. **Vote or average.** The majority class wins; for regression, average their values.

```mermaid
%% title: How KNN predicts
flowchart TD
    A(["New data point"]):::client --> B["Measure distance to<br/>every stored training point"]:::service
    B --> C["Pick the k nearest"]:::service
    C --> D{"Classification or<br/>regression?"}
    D -- "Classification" --> E(["Majority class wins"]):::ok
    D -- "Regression" --> F(["Average of their values"]):::ok
```

### Choosing k

| k value | Behaviour |
|---|---|
| Very small (1) | Follows noise closely; tends to overfit |
| Moderate (5 to 15, odd for two classes) | Usually a good balance |
| Very large | Too smooth; tends to underfit |

Pick k with cross-validation. Using an odd k avoids ties in two-class problems.

### Scaling matters

Distance is dominated by features with big numbers. If one feature is salary (tens of thousands) and another is age (tens), salary will swamp age. Always **scale** features (for example standardization) before using KNN.

## Real-World Examples

- Recommending movies based on users with similar tastes.
- Classifying a handwritten digit by comparing with known digit images.
- Finding similar products in a catalogue.

## Practical Applications

Recommendation prototypes, anomaly detection (a point far from all neighbours is unusual), filling in missing values and similarity search. For very large data, approximate nearest-neighbour search is used, since comparing with every point is slow.

## Code Examples

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

for k in [1, 3, 5, 9, 15]:
    model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))
    score = cross_val_score(model, X_train, y_train, cv=5).mean()
    print(f"k={k:2d}  cross-val accuracy={score:.3f}")

best = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5))
best.fit(X_train, y_train)
print("test accuracy:", round(best.score(X_test, y_test), 3))
```

Step by step: we load wine chemistry data and split it. A pipeline scales the features and then applies KNN, so scaling is learned only from training folds. The loop uses cross-validation to compare several k values. Finally we fit with a chosen k and report accuracy on the held-out test set.

## Related Terminology

- **Lazy learning:** no training phase; the work happens at prediction time.
- **Euclidean / Manhattan distance:** ways to measure closeness.
- **Curse of dimensionality:** with many features, all points tend to look equally far apart, hurting KNN.
- **Weighted voting:** letting nearer neighbours count more.

## Common Mistakes and Limitations

- Forgetting to scale features.
- Using many irrelevant features, which distort distances.
- Slow predictions on big datasets, since each prediction compares against stored data and memory use grows with data size.
- Poor results on imbalanced classes, where the majority tends to dominate the vote.
- Picking k by looking at the test set.

## Related Topics

- [Classification](/topics/machine-learning/classification)
- [Regression](/topics/machine-learning/regression)
- [Support Vector Machines](/topics/machine-learning/support-vector-machines)
- [K-Means Clustering](/topics/machine-learning/k-means-clustering)

## Summary

KNN labels a new point by a vote among its k closest training points. It is simple and needs no training, but it depends on good distance measurement, so scale your features, tune k with cross-validation, and expect slowness on large datasets.
