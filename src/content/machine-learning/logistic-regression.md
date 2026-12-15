---
description: Learn how logistic regression turns a weighted sum into a probability, making it a simple and widely used classifier.
difficulty: intermediate
keywords: logistic regression, sigmoid, probability, classification, threshold, odds, scikit-learn
related: machine-learning/classification, machine-learning/linear-regression, machine-learning/evaluation-metrics, machine-learning/decision-trees
---

## Introduction

Despite the word "regression" in its name, logistic regression is a **classification** method. It answers yes/no questions: Will this customer cancel? Is this email spam? Better still, it gives a probability such as "82% likely spam", so you can decide how cautious to be.

## Simple Definition

> **Logistic regression** computes a weighted sum of the features, like linear regression, and then squeezes it into a number between 0 and 1 that is read as the probability of the positive class.

## Why Is It Important?

It is fast, works well with limited data, and its weights are interpretable. It is the usual first baseline for classification, and the same idea (a weighted sum followed by a squashing function) is the building block of neural networks.

## How Does It Work?

A plain weighted sum can be any number, including negative or huge, which makes no sense as a probability. The fix is the **sigmoid function**, an S-shaped curve that maps any number to between 0 and 1: very negative inputs give nearly 0, zero gives 0.5, very positive inputs give nearly 1.

```flow
title: Logistic regression prediction
Input features -> Weighted sum -> Sigmoid squashes to 0-1 -> Probability -> Compare with threshold -> Class label
```

```mermaid
%% title: From features to a class
flowchart TD
    A(["Input features"]):::client --> B["Weighted sum<br/>(weights times features, plus bias)"]:::service
    B -- "any number" --> C["Sigmoid"]:::ai
    C -- "probability 0 to 1" --> D{"Above the<br/>threshold?"}
    D -- "Yes" --> E(["Predict yes"]):::ok
    D -- "No" --> F(["Predict no"]):::fail
```

1. Multiply each feature by its learned weight and add a bias.
2. Pass the result through the sigmoid to get a probability.
3. Apply a **threshold** (commonly 0.5): above it predict "yes", below it "no".

Training finds weights that make the predicted probabilities match the true labels, by minimizing **log loss** (also called cross-entropy), which strongly penalizes confident wrong answers. The decision boundary is a straight line (or flat plane in higher dimensions), so it works best when classes can be separated reasonably by a line.

For more than two classes, scikit-learn handles multiclass problems automatically, typically using a softmax approach.

## Real-World Examples

- Predicting whether a loan will default.
- Flagging an email as spam.
- Estimating whether a patient has a condition from test results.

## Practical Applications

Credit scoring, marketing response prediction, churn modelling and medical risk scores often use logistic regression because regulators and doctors want to understand why a prediction was made. Adjusting the threshold lets you favour recall or precision depending on cost (see [evaluation metrics](/topics/machine-learning/evaluation-metrics)).

## Code Examples

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
model.fit(X_train, y_train)

pred = model.predict(X_test)
print("accuracy:", round(accuracy_score(y_test, pred), 3))
print(classification_report(y_test, pred))

probs = model.predict_proba(X_test[:3])   # [P(class 0), P(class 1)]
print(probs.round(3))
```

Step by step: we load a dataset of tumour measurements labelled benign or malignant. A pipeline first standardizes the features (helpful because the optimizer converges better when features share a scale) and then fits logistic regression. `predict` returns labels using a 0.5 threshold; `predict_proba` shows the underlying probabilities; `classification_report` prints precision, recall and F1 per class.

## Related Terminology

- **Sigmoid:** the S-shaped squashing function.
- **Odds and log-odds:** the odds are p/(1-p); the weighted sum is the log-odds, which is why weights are interpretable.
- **Regularization (C parameter):** in scikit-learn, smaller `C` means a stronger penalty on large weights.
- **Decision boundary:** the line where the predicted probability equals the threshold.

## Common Mistakes and Limitations

- Assuming the name means it predicts numbers.
- Skipping feature scaling, which can slow or hamper convergence.
- Using it for strongly non-linear class boundaries without feature engineering.
- Treating probabilities as perfectly calibrated; check calibration if the numbers drive decisions.
- Relying on accuracy when the classes are imbalanced.

## Related Topics

- [Classification](/topics/machine-learning/classification)
- [Linear Regression](/topics/machine-learning/linear-regression)
- [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics)
- [Decision Trees](/topics/machine-learning/decision-trees)

## Summary

Logistic regression is a classifier that turns a weighted sum into a probability with the sigmoid function and then applies a threshold. It is simple, quick, interpretable and a strong baseline, though limited to roughly linear boundaries.
