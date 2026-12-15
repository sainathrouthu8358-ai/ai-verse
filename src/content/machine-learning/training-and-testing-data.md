---
description: Learn why we split data into training, validation and test sets, and how to avoid fooling yourself about how good a model really is.
difficulty: beginner
keywords: train test split, validation set, test set, data leakage, cross-validation, generalization, scikit-learn
related: machine-learning/model-training-and-evaluation, machine-learning/overfitting-and-underfitting, machine-learning/features-and-labels, machine-learning/evaluation-metrics
---

## Introduction

Picture a student who gets the exam questions in advance, memorizes the answers and scores 100%. Did they learn the subject? You cannot tell. The same trap exists in machine learning: if you judge a model on the same data it learned from, the score tells you little about how it will behave on new data. The cure is to split your data.

## Simple Definition

> **Training data** is the portion of data a model learns from. **Testing data** is a separate portion kept hidden during learning and used only to check how well the model performs on examples it has never seen.

## Why Is It Important?

A model's real job is **generalization**: working well on new data, not just the examples it has already seen. A held-out test set is the only honest way to estimate that. Without it you might ship a model that looks perfect in the lab and fails in production.

## How Does It Work?

```mermaid
%% title: Splitting the dataset and where each part is used
flowchart TD
    A[("All labeled data")]:::store --> B["Training set<br/>about 60-80%"]:::service
    A --> C["Validation set<br/>about 10-20%"]:::service
    A --> D["Test set<br/>about 10-20%"]:::fail
    B -- "Learn parameters" --> M["Model"]:::ai
    C -- "Compare models, tune settings" --> M
    M --> E{"Happy with the model?"}
    E -- "No: keep developing" --> B
    E -- "Yes" --> F(["Score on the test set once, at the end"]):::ok
    D -. "Never touched until now" .-> F
```

| Set | Purpose | Used when |
|---|---|---|
| **Training set** | The model learns its parameters from it | During training |
| **Validation set** | You compare models and tune settings (hyperparameters) | While developing |
| **Test set** | One final, unbiased score | Once, at the end |

Typical splits are 80/20 (train/test) or 70/15/15. Small datasets often use **cross-validation**: split the data into k parts (folds), train on k-1 of them, test on the remaining one, rotate through all folds, and average the scores. This makes the most of limited data.

Two important details:

- **Shuffle** the data before splitting, unless order matters (as with time series, where you should split by date so the model never learns from the future).
- For uneven categories, use a **stratified** split, which keeps the same class proportions in every set.

## Real-World Examples

- **Spam filter:** train on last year's emails, test on newly received ones.
- **Sales forecasting:** train on earlier months, test on the latest months.
- **Medical models:** test on patients from a different hospital to check real-world robustness.

## Practical Applications

Always split before doing anything that learns from the data, such as scaling or filling missing values. Use the validation set or cross-validation to choose between models, and touch the test set only once. If you keep peeking at the test score and tweaking, it quietly becomes part of training.

## Code Examples

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True)

# Hold out 20% for testing; stratify keeps class proportions equal
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = DecisionTreeClassifier(random_state=42)
model.fit(X_train, y_train)

print("Training accuracy:", model.score(X_train, y_train))
print("Test accuracy:    ", model.score(X_test, y_test))

# 5-fold cross-validation on the training data only
scores = cross_val_score(DecisionTreeClassifier(random_state=42), X_train, y_train, cv=5)
print("Cross-validation scores:", scores, "mean:", scores.mean())
```

Step by step: `train_test_split` creates the two sets, and `random_state` makes the split repeatable. We fit on the training set and compare the two scores, since a big gap (high training score, much lower test score) signals overfitting. `cross_val_score` gives a steadier estimate using only training data, leaving the test set untouched.

## Related Terminology

- **Generalization** — performing well on unseen data.
- **Hold-out set** — data deliberately kept aside.
- **Cross-validation** — rotating which part is used for testing.
- **Data leakage** — test information accidentally influencing training.
- **Stratified split** — a split preserving class proportions.

## Common Mistakes and Limitations

- **Data leakage.** For example, scaling the whole dataset before splitting lets test statistics leak into training. Fit scalers on the training set only, ideally inside a scikit-learn `Pipeline`.
- **Reusing the test set** repeatedly while tuning.
- **Random splitting of time-ordered data**, which lets the model see the future.
- **Duplicates across sets**, such as the same customer appearing in both.
- **Tiny test sets**, which give noisy scores.

## Related Topics

[Model Training and Evaluation](/topics/machine-learning/model-training-and-evaluation), [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting), [Features and Labels](/topics/machine-learning/features-and-labels), [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics).

## Summary

- Train on one portion, test on a portion the model has never seen.
- A validation set (or cross-validation) is for tuning; the test set is for the final check.
- Shuffle or stratify when appropriate, and split by time for time series.
- Avoid data leakage and repeated peeking at the test set.
- A large gap between training and test scores warns of overfitting.
