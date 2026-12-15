---
description: Learn how a random forest combines many decision trees to make more reliable predictions, with a working scikit-learn example.
difficulty: intermediate
keywords: random forest, ensemble, bagging, bootstrap, feature importance, out-of-bag, decision trees
related: machine-learning/decision-trees, machine-learning/classification, machine-learning/overfitting-and-underfitting, machine-learning/evaluation-metrics
---

## Introduction

Ask one person to guess the number of jellybeans in a jar and they may be far off. Ask a hundred people and average the guesses, and the result is usually remarkably close. A **random forest** applies this "wisdom of the crowd" to [decision trees](/topics/machine-learning/decision-trees).

## Simple Definition

> A **random forest** is an **ensemble** (a group of models) of many decision trees, each trained on slightly different data, whose predictions are combined by voting (classification) or averaging (regression).

## Why Is It Important?

A single tree overfits and is unstable. A forest keeps the flexibility of trees but is far more accurate and robust. It often works well with little tuning, which makes it a go-to method for tabular data (spreadsheet-like rows and columns).

## How Does It Work?

```mermaid
%% title: Random forest training and prediction
flowchart TD
    A[("Training data")]:::store --> B["Draw random samples<br/>(bootstrap, with replacement)"]:::service
    B --> T1["Tree 1"]:::ai
    B --> T2["Tree 2"]:::ai
    B --> T3["Tree N"]:::ai
    N(["New input"]):::client --> T1
    N --> T2
    N --> T3
    T1 -- "Prediction" --> V["Vote or average"]:::service
    T2 -- "Prediction" --> V
    T3 -- "Prediction" --> V
    V --> P(["Final prediction"]):::ok
```

Two kinds of randomness make the trees different from each other:

1. **Bootstrap sampling (bagging).** Each tree trains on a random sample of the rows, drawn with replacement. Some rows appear several times and about a third are left out of that tree.
2. **Random feature selection.** At each split, a tree only considers a random subset of the features, so no single dominant feature controls every tree.

Because each tree makes different mistakes, the errors tend to cancel when combined. This reduces **variance** (sensitivity to the quirks of the training data) without raising bias much.

The rows left out of each tree form a free built-in test, the **out-of-bag (OOB) score**, which estimates performance without a separate validation set.

| Aspect | Single decision tree | Random forest |
|---|---|---|
| Accuracy | Moderate | Usually higher |
| Overfitting | High | Much lower |
| Interpretability | Easy to read | Harder, but gives feature importance |
| Speed | Very fast | Slower (many trees) |

## Real-World Examples

- Predicting customer churn from usage data.
- Credit risk scoring.
- Identifying which genes or measurements relate to a disease.

## Practical Applications

Fraud detection, recommendation features, medical diagnosis support, remote sensing and as a strong baseline in almost any structured-data project. Feature importance scores also help you see which inputs matter.

## Code Examples

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2, stratify=data.target, random_state=42)

forest = RandomForestClassifier(
    n_estimators=200,   # number of trees
    oob_score=True,     # use left-out rows as a built-in check
    random_state=42,
    n_jobs=-1)          # use all CPU cores
forest.fit(X_train, y_train)

print("test accuracy:", round(accuracy_score(y_test, forest.predict(X_test)), 3))
print("OOB score    :", round(forest.oob_score_, 3))

ranked = sorted(zip(forest.feature_importances_, data.feature_names), reverse=True)
for score, name in ranked[:5]:
    print(f"{name:25s} {score:.3f}")
```

Step by step: we load tumour data and split it. `RandomForestClassifier` builds 200 trees; each sees a bootstrap sample. After fitting, we compare test accuracy with the OOB score (they should be close). Finally `feature_importances_` shows which measurements the forest relied on most; the values sum to 1.

## Related Terminology

- **Ensemble:** combining several models.
- **Bagging:** "bootstrap aggregating", training on resampled data and combining.
- **n_estimators:** the number of trees.
- **max_features:** how many features each split may consider.
- **Feature importance:** a score of how useful each feature was.

## Common Mistakes and Limitations

- Believing more trees will cause overfitting; extra trees mostly just cost time, with diminishing returns.
- Treating impurity-based feature importance as exact; it can favour high-cardinality features.
- Expecting extrapolation: for regression, predictions stay within the range seen in training.
- Using it when you need a simple, fully explainable rule set.
- Large forests use more memory and are slower to predict than a single model.

## Related Topics

- [Decision Trees](/topics/machine-learning/decision-trees)
- [Classification](/topics/machine-learning/classification)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)
- [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics)

## Summary

A random forest trains many decorrelated decision trees using random rows and random features, then combines their votes. This cancels individual errors, giving accurate, robust predictions with little tuning, at the cost of some interpretability and speed.
