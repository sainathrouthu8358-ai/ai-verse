---
description: Learn why a model can memorize too much or learn too little, how to spot each problem, and how to fix it.
difficulty: intermediate
keywords: overfitting, underfitting, bias, variance, regularization, generalization, learning curve
related: machine-learning/model-training-and-evaluation, machine-learning/training-and-testing-data, machine-learning/decision-trees, machine-learning/linear-regression
---

## Introduction

Imagine two students. One memorizes last year's exam answers word for word. The other barely studies and guesses. Both fail the new exam, for opposite reasons. In machine learning, the first student is **overfitting** and the second is **underfitting**.

## Simple Definition

> **Overfitting** means a model learns the training data too closely, including its noise, and performs poorly on new data. **Underfitting** means a model is too simple to capture the real pattern, so it performs poorly even on the training data.

## Why Is It Important?

These are the two most common reasons models disappoint in production. Knowing which one you have tells you what to do next: add complexity, add data, or simplify.

## How Does It Work?

The key idea is the trade-off between **bias** and **variance**:

- **Bias** is error from overly simple assumptions (a straight line forced through curved data). High bias leads to underfitting.
- **Variance** is how much a model's predictions would change if trained on a different sample. High variance leads to overfitting.

```flow
title: Model complexity spectrum
Too simple -> Underfit: high bias -> Just right -> Overfit: high variance -> Too complex
```

You diagnose by comparing scores:

| Situation | Training score | Test score | Diagnosis |
|---|---|---|---|
| Both poor | Low | Low | Underfitting |
| Big gap | Very high | Much lower | Overfitting |
| Both good, close together | High | High | Good fit |

```mermaid
%% title: Diagnosing underfitting and overfitting
flowchart TD
    A["Compare training score<br/>and test score"]:::service --> B{"Training score low?"}
    B -- "Yes: both poor" --> U["Underfitting"]:::fail
    B -- "No" --> C{"Test score much lower<br/>than training score?"}
    C -- "Yes: big gap" --> O["Overfitting"]:::fail
    C -- "No: both high and close" --> G(["Good fit"]):::ok
    U --> UF["More flexible model, more features,<br/>less regularization, train longer"]:::service
    O --> OF["More data, simpler model, regularization,<br/>early stopping, fewer noisy features"]:::service
```

### Fixing underfitting

Use a more flexible model, add useful features, reduce regularization, or train longer.

### Fixing overfitting

- **Get more training data.**
- **Simplify the model**, for example limit a decision tree's depth.
- **Regularization:** add a penalty for large parameter values, discouraging wild fits.
- **Cross-validation** to detect it early.
- **Early stopping** for iterative models: stop training when validation error starts rising.
- **Remove noisy or irrelevant features.**

## Real-World Examples

- A house-price model with a feature for every unique street name memorizes past sales and cannot price new streets (overfit).
- Predicting prices from only the number of rooms ignores location and size (underfit).

## Practical Applications

Practitioners plot **learning curves** (score versus training set size) and **validation curves** (score versus a complexity setting) to choose the sweet spot before deployment.

## Code Examples

```python
import numpy as np
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

rng = np.random.RandomState(0)
X = np.sort(rng.uniform(0, 1, 40)).reshape(-1, 1)
y = np.sin(2 * np.pi * X).ravel() + rng.normal(0, 0.2, 40)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=1)

for degree in [1, 4, 15]:
    model = make_pipeline(PolynomialFeatures(degree), LinearRegression())
    model.fit(X_train, y_train)
    tr = mean_squared_error(y_train, model.predict(X_train))
    te = mean_squared_error(y_test, model.predict(X_test))
    print(f"degree {degree:2d}  train MSE {tr:.3f}  test MSE {te:.3f}")
```

Step by step: we create noisy data following a sine curve. We then fit polynomials of increasing degree (flexibility). Degree 1 (a line) underfits: both errors are high. Degree 4 fits well. Degree 15 typically gets a tiny training error but a much larger test error, which is the signature of overfitting. Exact numbers vary, but the pattern is the lesson.

## Related Terminology

- **Generalization:** doing well on unseen data, the real goal.
- **Regularization:** a penalty that keeps models simple (for example Ridge or Lasso).
- **Noise:** random variation in data that carries no real pattern.
- **Capacity:** how flexible a model can be.

## Common Mistakes and Limitations

- Judging a model by training score alone.
- Assuming that a more complex model is always better.
- Fixing overfitting by tuning against the test set, which quietly overfits the test set instead.
- Ignoring data quality: duplicated rows across train and test make overfitting invisible.

## Related Topics

- [Model Training and Evaluation](/topics/machine-learning/model-training-and-evaluation)
- [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data)
- [Decision Trees](/topics/machine-learning/decision-trees)
- [Linear Regression](/topics/machine-learning/linear-regression)

## Summary

Underfitting is too little learning (poor on train and test); overfitting is memorization (great on train, poor on test). Compare training and test scores to diagnose, then adjust model complexity, data, features and regularization to find the balance.
