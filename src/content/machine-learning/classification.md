---
description: Learn how classification models predict which category something belongs to, with a working scikit-learn example and key evaluation ideas.
difficulty: beginner
keywords: classification, classes, binary, multi-class, probability, decision boundary, confusion matrix, scikit-learn
related: machine-learning/supervised-learning, machine-learning/regression, machine-learning/logistic-regression, machine-learning/evaluation-metrics
---

## Introduction

"Is this email spam?" "Which digit is written in this image?" "Will this customer cancel?" Each question has an answer from a fixed list of options. Predicting such an answer is called **classification**, one of the two main kinds of [supervised learning](/topics/machine-learning/supervised-learning).

## Simple Definition

> **Classification** is a task where a model predicts which **category (class)** an item belongs to, based on its features.

The model learns from examples whose categories are already known.

## Why Is It Important?

A huge number of real decisions are choices among categories: approve or decline, spam or not spam, disease present or absent, which language a text is written in. Classification is often the first ML technique teams put into production.

## How Does It Work?

```flow
title: Classification
Labeled examples -> Model learns a boundary between classes -> New item arrives -> Model outputs a class (and often a probability)
```

Types of classification:

| Type | Number of classes | Example |
|---|---|---|
| **Binary** | 2 | Spam or not spam |
| **Multi-class** | 3 or more, one chosen | Digit 0 to 9; species of flower |
| **Multi-label** | Several can apply at once | A movie tagged both "comedy" and "romance" |

Most classifiers can also output a **probability** per class, such as "87% spam". You then pick a **threshold** (commonly 50%) to turn it into a decision. Raising the threshold makes the model cautious about saying "yes", which is useful when false alarms are costly.

Common algorithms include [logistic regression](/topics/machine-learning/logistic-regression), [decision trees](/topics/machine-learning/decision-trees), [random forests](/topics/machine-learning/random-forest), [k-nearest neighbors](/topics/machine-learning/k-nearest-neighbors) and [support vector machines](/topics/machine-learning/support-vector-machines).

Evaluating classifiers uses a **confusion matrix**, a table counting correct and incorrect predictions per class, from which metrics such as accuracy, precision and recall are computed. See [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics).

## Real-World Examples

- **Email:** spam or not spam.
- **Healthcare:** classifying a scan as showing a tumor or not.
- **Banking:** fraudulent or legitimate transaction.
- **Customer support:** routing tickets to billing, technical or sales.
- **Sentiment analysis:** labeling a review positive, neutral or negative.

## Practical Applications

On a website you might auto-moderate comments, route contact-form messages, predict whether a visitor will sign up, or tag articles by topic. Start with a simple model such as logistic regression as a baseline, and only move to a complex one if it clearly performs better.

## Code Examples

This trains a classifier to detect malignant versus benign tumors using a dataset bundled with scikit-learn.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
model.fit(X_train, y_train)

pred = model.predict(X_test)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred))

# Probability for the first test case: [P(class 0), P(class 1)]
print(model.predict_proba(X_test[:1]))
```

Step by step: we load labeled data and split it. The pipeline scales the features and then fits logistic regression. `confusion_matrix` shows how many cases were classified right and wrong in each class, `classification_report` summarizes precision and recall, and `predict_proba` returns the probability for each class rather than just a hard answer.

## Related Terminology

- **Class** — one of the possible categories.
- **Decision boundary** — the dividing line between classes.
- **Threshold** — the probability cutoff for a "yes".
- **False positive / false negative** — wrongly saying yes / wrongly saying no.
- **Class imbalance** — when one category is far rarer than others.

## Common Mistakes and Limitations

- **Trusting accuracy alone.** If only 1% of transactions are fraud, a model that always says "legitimate" scores 99% yet catches nothing.
- **Ignoring the cost of different errors.** Missing a disease is usually worse than a false alarm, so choose metrics and thresholds accordingly.
- **Imbalanced classes** without handling them (resampling, class weights).
- **Confusing the name.** Logistic *regression* is actually a classification method.
- **Overconfident probabilities.** Some models' probabilities are not well calibrated.

## Related Topics

[Supervised Learning](/topics/machine-learning/supervised-learning), [Regression](/topics/machine-learning/regression), [Logistic Regression](/topics/machine-learning/logistic-regression), [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics).

## Summary

- Classification predicts a category from a fixed set.
- It can be binary, multi-class or multi-label.
- Models often output probabilities, which a threshold converts to a decision.
- Judge it with a confusion matrix, precision and recall, not accuracy alone.
- Begin with a simple baseline and compare.
