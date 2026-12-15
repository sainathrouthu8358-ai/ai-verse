---
description: Learn how a model improves by studying examples that come with the right answers, and see it in a few lines of Python.
difficulty: beginner
keywords: supervised, labeled data, classification, regression, training, scikit-learn, predict
related: machine-learning/features-and-labels, machine-learning/classification, machine-learning/regression, machine-learning/training-and-testing-data
---

## Introduction

Imagine teaching a child to recognize fruit. You hold up an apple and say "apple", then a banana and say "banana". After enough examples the child can name a fruit they have never seen before. That is **supervised learning**: learning with a teacher who provides the correct answers.

## Simple Definition

> **Supervised learning** trains a model on **labeled examples** — inputs paired with the correct output — so it can predict the output for new, unseen inputs.

The word "supervised" simply means each training example comes with an answer (a **label**).

## Why Is It Important?

Most business AI is supervised learning: spam detection, fraud detection, price prediction, churn prediction, medical image classification. If you have historical records with known outcomes, this is usually the first approach to try.

## How Does It Work?

```flow
title: Supervised learning workflow
Labeled data -> Split into train and test -> Train the model -> Evaluate on test data -> Predict on new data
```

1. **Gather labeled data.** For a spam filter: thousands of emails marked "spam" or "not spam".
2. **Choose features.** The measurable properties of each example — word counts, sender, number of links.
3. **Split the data.** Keep roughly 20% aside as a **test set** the model never sees during training.
4. **Train.** The algorithm guesses, compares with the true label, measures the error and adjusts itself, repeatedly.
5. **Evaluate.** Check accuracy on the test set. This tells you how it will behave on future data.
6. **Predict.** Use the model on brand-new inputs.

```mermaid
%% title: Choosing the kind of supervised task
flowchart TD
    A(["Labeled data"]):::store --> B{"What kind of<br/>answer is the label?"}
    B -- "A category" --> C["Classification"]:::ai
    B -- "A number" --> D["Regression"]:::ai
    C --> E(["Example: spam or not spam"]):::ok
    D --> F(["Example: house price"]):::ok
```

### Two flavors

| Type | Output | Example |
|---|---|---|
| **Classification** | A category | Is this email spam? Which animal is in the photo? |
| **Regression** | A number | What will this house sell for? |

## Real-World Examples

- **Email:** classification into spam/not spam.
- **Real estate:** regression predicting price from size and location.
- **Banking:** classifying a transaction as fraudulent or legitimate.
- **E-commerce:** predicting whether a shopper will buy.

## Practical Applications

Use supervised learning when you can answer "yes" to both: *Do I have past examples with known outcomes?* and *Do I want to predict that outcome for new cases?* Otherwise look at [unsupervised learning](/topics/machine-learning/unsupervised-learning).

## Code Examples

This complete Python example trains a classifier on the classic iris flower dataset using scikit-learn.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# 1. Load labeled data: X = measurements (features), y = species (labels)
X, y = load_iris(return_X_y=True)

# 2. Hold back 20% of the data for testing
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 3. Create and train the model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)          # learning happens here

# 4. Evaluate on data the model has never seen
predictions = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, predictions))

# 5. Predict a single new flower: sepal length/width, petal length/width (cm)
print("Predicted class:", model.predict([[5.1, 3.5, 1.4, 0.2]])[0])
```

Step by step: `fit` is training, `predict` is inference, and the held-out test set stops us from fooling ourselves by testing on data the model already memorized.

## Related Terminology

- **Label / target** — the correct answer for an example.
- **Feature** — an input property the model uses.
- **Training set / test set** — data used to learn / data used to check.
- **Overfitting** — memorizing the training data so well that new data performs poorly.
- **Ground truth** — the verified correct answers.

## Common Mistakes

- Testing on the training data, which gives falsely great scores.
- Poor or biased labels — the model will faithfully learn the mistakes.
- Ignoring imbalance: if 99% of emails are not spam, "always say not spam" scores 99% accuracy but is useless.

## Related Topics

[Features and Labels](/topics/machine-learning/features-and-labels), [Classification](/topics/machine-learning/classification), [Regression](/topics/machine-learning/regression), [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting).

## Summary

- Supervised learning learns from examples **with answers**.
- Classification predicts categories; regression predicts numbers.
- Always evaluate on data the model did not train on.
- It powers most practical prediction tasks in business.
