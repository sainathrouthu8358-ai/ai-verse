---
description: Learn how a decision tree classifies data with a flowchart of yes/no questions, and how to keep it from overfitting.
difficulty: intermediate
keywords: decision tree, gini impurity, entropy, split, max_depth, pruning, interpretability
related: machine-learning/random-forest, machine-learning/classification, machine-learning/regression, machine-learning/overfitting-and-underfitting
---

## Introduction

You already use decision trees in daily life. "Is it raining? If yes, take an umbrella. If no, is it cloudy?..." A **decision tree** model does exactly this, but it learns the questions from data instead of you writing them.

## Simple Definition

> A **decision tree** is a model made of a sequence of yes/no questions about the features. Each question splits the data into groups, until each group is mostly one answer.

## Why Is It Important?

Trees are easy to understand and visualize, need little data preparation (no scaling required), and handle both numbers and categories. They are also the building block of strong models such as [random forests](/topics/machine-learning/random-forest) and gradient boosting.

## How Does It Work?

```mermaid
%% title: A tiny loan-approval tree (illustrative numbers)
flowchart TD
    R{"Income above 40k?<br/>(root)"} -- "No" --> X(["Decline"]):::fail
    R -- "Yes" --> D{"Has existing debt?"}
    D -- "No" --> A(["Approve"]):::ok
    D -- "Yes" --> M(["Review manually"]):::human
```

The tree has a **root** (first question), **branches** (answers), **internal nodes** (further questions) and **leaves** (final predictions).

**Learning the questions.** At each step the algorithm tries many possible splits ("age < 30?", "income < 40k?") and picks the one that makes the resulting groups as **pure** as possible. A group is pure if it contains mostly one class. Purity is measured with **Gini impurity** (the chance of mislabelling a random item if you labelled it by the group's mix) or **entropy**. The process repeats on each child group (this is called recursive splitting).

**Stopping.** Left alone, a tree keeps splitting until every leaf is perfectly pure, which means memorizing the training data. To prevent that, set limits: a maximum depth, a minimum number of samples per leaf, or **prune** (trim) branches afterwards.

**Predicting.** A new item follows the questions down to a leaf. For classification the leaf gives the majority class; for regression it gives the average value of the training items there.

| Strength | Weakness |
|---|---|
| Easy to explain and visualize | Overfits easily when deep |
| No feature scaling needed | Small data changes can change the tree a lot |
| Handles mixed feature types | Produces blocky, step-like boundaries |

## Real-World Examples

- Medical triage rules learned from patient records.
- Deciding whether a customer is likely to buy.
- Credit approval steps that must be explainable.

## Practical Applications

Used where explanations matter (finance, healthcare, support routing), as quick baselines, and inside ensembles that dominate many tabular-data competitions and business problems.

## Code Examples

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    iris.data, iris.target, test_size=0.2, random_state=42)

for depth in [1, 3, None]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=42)
    tree.fit(X_train, y_train)
    print("max_depth", depth,
          "train:", round(tree.score(X_train, y_train), 3),
          "test:", round(tree.score(X_test, y_test), 3))

small = DecisionTreeClassifier(max_depth=2, random_state=42).fit(X_train, y_train)
print(export_text(small, feature_names=iris.feature_names))
```

Step by step: we load the iris flower dataset and split it. Then we train trees with different `max_depth` values; `None` means unlimited, which usually reaches 100% training accuracy. Comparing train and test scores shows overfitting risk. Finally `export_text` prints the learned questions as readable if/else rules.

## Related Terminology

- **Node, leaf, root:** parts of the tree.
- **Gini impurity / entropy:** measures of how mixed a group is.
- **Information gain:** how much a split reduces impurity.
- **Pruning:** removing branches that add little.
- **Feature importance:** how much each feature contributed to splits.

## Common Mistakes and Limitations

- Letting the tree grow without limits.
- Trusting a single tree's stability: retraining on slightly different data can give a different tree.
- Expecting smooth predictions; regression trees output step functions and cannot extrapolate beyond the training range.
- Ignoring class imbalance, which biases splits toward the majority class.

## Related Topics

- [Random Forest](/topics/machine-learning/random-forest)
- [Classification](/topics/machine-learning/classification)
- [Regression](/topics/machine-learning/regression)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)

## Summary

A decision tree learns a flowchart of questions by repeatedly choosing the split that best separates the classes. It is transparent and flexible but overfits if too deep, so limit its size or combine many trees in an ensemble.
