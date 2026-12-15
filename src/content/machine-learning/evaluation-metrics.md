---
description: Learn accuracy, precision, recall, F1 and RMSE in plain English, and when each one can mislead you.
difficulty: intermediate
keywords: accuracy, precision, recall, F1, confusion matrix, RMSE, MAE, metrics, ROC AUC
related: machine-learning/classification, machine-learning/regression, machine-learning/model-training-and-evaluation, machine-learning/logistic-regression
---

## Introduction

Suppose a model says "no cancer" for every patient. If only 1% of patients have cancer, it is 99% accurate, yet completely useless. This is why we need several **evaluation metrics**: numbers that measure different kinds of success and failure.

## Simple Definition

> An **evaluation metric** is a number that summarizes how well a model's predictions match reality. Different problems need different metrics.

## Why Is It Important?

The metric you pick defines what "good" means. Optimizing the wrong one gives a model that scores well but fails the business goal.

## How Does It Work?

### Classification: the confusion matrix

For a yes/no problem (say, spam), every prediction falls into one of four boxes:

| | Predicted spam | Predicted not spam |
|---|---|---|
| **Actually spam** | True Positive (TP) | False Negative (FN) |
| **Actually not spam** | False Positive (FP) | True Negative (TN) |

From these counts:

| Metric | Formula | Plain meaning |
|---|---|---|
| **Accuracy** | (TP + TN) / all | How often it is right overall |
| **Precision** | TP / (TP + FP) | Of everything flagged, how much was truly positive? |
| **Recall** | TP / (TP + FN) | Of all real positives, how many did we catch? |
| **F1 score** | 2 x P x R / (P + R) | A balance of precision and recall |

Precision matters when false alarms are costly (marking a real email as spam). Recall matters when misses are costly (missing a disease). There is usually a trade-off: raising one lowers the other.

### Regression: measuring error size

| Metric | Meaning |
|---|---|
| **MAE** (mean absolute error) | Average size of the mistakes, in original units |
| **RMSE** (root mean squared error) | Like MAE but punishes large mistakes more |
| **R-squared** | Share of variation in the target that the model explains |

```mermaid
%% title: Choosing an evaluation metric
flowchart TD
    Q{"What are you predicting?"} -- "A number" --> R["MAE or RMSE"]:::ok
    Q -- "A class" --> B{"Classes balanced?"}
    B -- "Yes" --> AC["Accuracy is fine"]:::ok
    B -- "No: rare positives" --> C{"Which mistake is costlier?"}
    C -- "False alarms" --> P["Prioritize precision"]:::ok
    C -- "Misses" --> RC["Prioritize recall"]:::ok
    C -- "Both matter" --> F["Use F1 score"]:::ok
```

## Real-World Examples

- Fraud detection: fraud is rare, so recall and precision matter far more than accuracy.
- House-price prediction: RMSE of 20,000 means typical errors are around that many currency units, with large misses weighing heavily.

## Practical Applications

Teams pick a metric tied to cost: recall for safety screening, precision for automated actions such as blocking accounts, RMSE or MAE for forecasts. Threshold-free scores such as **ROC AUC** compare how well models rank positives above negatives.

## Code Examples

```python
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, confusion_matrix)

# Imbalanced data: about 5% positives
X, y = make_classification(n_samples=2000, weights=[0.95], random_state=0)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=0)

pred = LogisticRegression(max_iter=1000).fit(X_train, y_train).predict(X_test)

print("accuracy :", round(accuracy_score(y_test, pred), 3))
print("precision:", round(precision_score(y_test, pred), 3))
print("recall   :", round(recall_score(y_test, pred), 3))
print("F1       :", round(f1_score(y_test, pred), 3))
print(confusion_matrix(y_test, pred))
```

Step by step: `make_classification` builds data where only about 5% are positive. `stratify=y` keeps that ratio in both splits. After predicting, each function compares `y_test` with `pred`. You will typically see high accuracy but noticeably lower recall, showing why accuracy alone is misleading. For regression, use `mean_absolute_error` and `root_mean_squared_error` (or `mean_squared_error` and a square root) from `sklearn.metrics`.

## Related Terminology

- **Positive class:** the outcome you are trying to detect.
- **Threshold:** the probability cutoff for calling something positive; moving it trades precision against recall.
- **Class imbalance:** one class is much rarer than the other.
- **Macro/weighted average:** ways of combining per-class scores.

## Common Mistakes and Limitations

- Trusting accuracy on imbalanced data.
- Forgetting that precision and recall depend on the threshold.
- Comparing RMSE across datasets with different units or scales.
- Reporting only one metric and ignoring the cost of each error type.

## Related Topics

- [Classification](/topics/machine-learning/classification)
- [Regression](/topics/machine-learning/regression)
- [Model Training and Evaluation](/topics/machine-learning/model-training-and-evaluation)
- [Logistic Regression](/topics/machine-learning/logistic-regression)

## Summary

Accuracy is simple but misleading when classes are rare. Precision asks "how many flagged were right?", recall asks "how many real ones did we find?", F1 balances them, and MAE/RMSE measure numeric error. Choose the metric that matches the real cost of mistakes.
