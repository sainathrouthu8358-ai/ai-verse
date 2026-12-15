---
description: Learn how a support vector machine finds the boundary with the widest margin between classes, and how kernels handle curved boundaries.
difficulty: advanced
keywords: SVM, support vectors, margin, kernel, RBF, hyperplane, C parameter, gamma
related: machine-learning/classification, machine-learning/logistic-regression, machine-learning/k-nearest-neighbors, machine-learning/overfitting-and-underfitting
---

## Introduction

Imagine two groups of dots on a sheet of paper, and you must draw a line between them. Many lines work, but a careful person would draw the one that stays as far as possible from both groups, leaving a safe gap. A **Support Vector Machine (SVM)** finds exactly that line.

## Simple Definition

> A **support vector machine** is a classifier that finds the decision boundary with the **maximum margin**: the widest possible gap between the boundary and the nearest points of each class.

## Why Is It Important?

SVMs perform well on small to medium datasets, especially with many features (such as text or gene data), and their margin idea gives good generalization. With **kernels** they can also draw curved boundaries. Although deep learning has overtaken them in images and language, they remain a strong, principled tool.

## How Does It Work?

```flow
title: SVM idea
Labeled points -> Find the separating boundary -> Maximize margin to nearest points -> Those points become support vectors -> Classify new points by side
```

**Margin and support vectors.** In two dimensions the boundary is a line; in more dimensions it is a **hyperplane**. The margin is the distance from the boundary to the closest training points. Those closest points are the **support vectors**; only they determine where the boundary sits. Move any other point and nothing changes.

```mermaid
%% title: Choosing the SVM boundary
flowchart TD
    A(["Labeled points"]):::client --> B{"Separable by a<br/>straight line?"}
    B -- "Yes" --> C["Linear kernel:<br/>line or plane"]:::ai
    B -- "No" --> D["Kernel trick, for example RBF:<br/>flexible curves"]:::ai
    C --> E{"Classes overlap?"}
    D --> E
    E -- "Yes" --> F["Soft margin: tune C"]:::service
    E -- "No" --> G["Maximize the margin"]:::service
    F --> H(["Classify new points by side"]):::ok
    G --> H
```

**Soft margin and C.** Real data overlaps, so perfect separation is often impossible. The **C** hyperparameter controls the trade-off: a large C punishes misclassified points heavily (narrow margin, risk of overfitting); a small C tolerates more mistakes (wider margin, smoother boundary).

**The kernel trick.** If classes cannot be separated by a straight line (for example one group inside a ring of the other), a **kernel** implicitly maps the data into a higher-dimensional space where a flat boundary works, without actually computing that space. Common kernels:

| Kernel | Boundary shape | Notes |
|---|---|---|
| Linear | Straight line or plane | Fast, good for many features |
| RBF (radial basis function) | Flexible curves | Default in scikit-learn; tune `gamma` |
| Polynomial | Polynomial curves | Less common |

For RBF, **gamma** sets how far one point's influence reaches: high gamma gives wiggly, overfit boundaries; low gamma gives smooth ones.

## Real-World Examples

- Classifying text such as news topics or spam using a linear SVM.
- Recognizing handwritten digits.
- Classifying proteins or tumours from gene expression data.

## Practical Applications

Text categorization, bioinformatics, image classification on small datasets and anywhere you have more features than examples. SVMs can also do regression (SVR) and outlier detection.

## Code Examples

```python
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = make_moons(n_samples=500, noise=0.25, random_state=0)  # curved classes
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0)

pipe = make_pipeline(StandardScaler(), SVC(kernel="rbf"))
grid = GridSearchCV(
    pipe,
    param_grid={"svc__C": [0.1, 1, 10], "svc__gamma": [0.1, 1, 10]},
    cv=5)
grid.fit(X_train, y_train)

print("best params:", grid.best_params_)
print("test accuracy:", round(grid.score(X_test, y_test), 3))
print("support vectors per class:", grid.best_estimator_["svc"].n_support_)
```

Step by step: `make_moons` creates two interleaved half-circles, which no straight line can separate. We scale features (SVMs are sensitive to scale), then use an RBF-kernel `SVC`. `GridSearchCV` tries every combination of `C` and `gamma` with cross-validation and refits the best one. We then score on the test set and show how many support vectors each class uses.

## Related Terminology

- **Hyperplane:** the flat decision boundary in any number of dimensions.
- **Support vectors:** the training points that define the margin.
- **Kernel:** a similarity function enabling non-linear boundaries.
- **Hard vs soft margin:** no mistakes allowed versus some allowed.

## Common Mistakes and Limitations

- Not scaling features.
- Leaving `C` and `gamma` at defaults without tuning.
- Using kernel SVMs on very large datasets: training time grows quickly with the number of samples (for big data, try `LinearSVC`).
- Expecting probabilities by default; `SVC` needs `probability=True`, which adds cost and estimates them indirectly.
- Poor interpretability with non-linear kernels.

## Related Topics

- [Classification](/topics/machine-learning/classification)
- [Logistic Regression](/topics/machine-learning/logistic-regression)
- [K-Nearest Neighbors](/topics/machine-learning/k-nearest-neighbors)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)

## Summary

An SVM picks the boundary with the widest margin, defined only by the support vectors. The C parameter controls how many mistakes are tolerated, and kernels such as RBF allow curved boundaries. Scale your features and tune C and gamma for best results.
