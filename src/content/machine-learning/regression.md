---
description: Learn how regression models predict numbers such as prices or temperatures, how error is measured, and how to try it in Python.
difficulty: beginner
keywords: regression, continuous value, prediction, MAE, RMSE, R-squared, linear regression, scikit-learn
related: machine-learning/supervised-learning, machine-learning/classification, machine-learning/linear-regression, machine-learning/evaluation-metrics
---

## Introduction

How much will this house sell for? How many visitors will the site get next week? What temperature will it be tomorrow? These questions all have a numeric answer rather than a category. Predicting a number is called **regression**, the second main kind of [supervised learning](/topics/machine-learning/supervised-learning).

## Simple Definition

> **Regression** is a task where a model predicts a **continuous numeric value** from input features.

"Continuous" means the answer can be any number within a range (for example 23.7 degrees), not just one of a fixed list of categories.

## Why Is It Important?

Planning and pricing depend on numbers: forecasting demand, estimating delivery time, setting prices, predicting energy use. Regression turns historical records into estimates you can act on.

## How Does It Work?

```flow
title: Regression
Training examples with known numbers -> Model learns the relationship -> New features arrive -> Model outputs a number
```

The simplest idea is fitting a line. With one feature, [linear regression](/topics/machine-learning/linear-regression) draws the straight line that passes as close as possible to all the training points. With many features, it fits a flat surface (a hyperplane) in the same spirit. More flexible methods (decision trees, random forests, neural networks) can capture curves and interactions.

Training adjusts the model to reduce the **error**: the gap between predicted and actual values.

### Measuring a regression model

| Metric | Meaning | Note |
|---|---|---|
| **MAE** (mean absolute error) | Average size of the mistakes, in the original units | Easy to explain |
| **RMSE** (root mean squared error) | Like MAE but punishes large mistakes more | Same units as the target |
| **R-squared (R2)** | Share of the variation in the target the model explains; 1 is perfect, 0 is no better than predicting the average | Can mislead on its own |

### Regression vs classification

| | Regression | Classification |
|---|---|---|
| Output | A number | A category |
| Example | Price: 245,000 | Spam / not spam |
| Typical metric | MAE, RMSE | Accuracy, precision, recall |

## Real-World Examples

- **Real estate:** estimating a home's value from size, age and location.
- **Retail:** forecasting next month's sales.
- **Weather:** predicting temperature or rainfall amount.
- **Logistics:** estimating delivery time.
- **Finance:** estimating the lifetime value of a customer.

## Practical Applications

For a WordPress or web business, regression can forecast traffic, estimate how long a support ticket will take, or predict revenue per customer. Start with linear regression as a baseline, check its error in business terms ("off by 5 minutes on average"), then try stronger models if needed.

## Code Examples

This fits a regression model on a dataset bundled with scikit-learn and reports its error.

```python
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

X, y = load_diabetes(return_X_y=True)   # y is a disease-progression score (a number)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = LinearRegression()
model.fit(X_train, y_train)
pred = model.predict(X_test)

print("MAE: ", mean_absolute_error(y_test, pred))
print("RMSE:", mean_squared_error(y_test, pred) ** 0.5)
print("R2:  ", r2_score(y_test, pred))
print("First prediction vs actual:", pred[0], y_test[0])
```

Step by step: we load features and a numeric target, split them, then train `LinearRegression`. We predict on the unseen test set and compute three error measures. We calculate RMSE by taking the square root of the mean squared error.

## Related Terminology

- **Target** — the number being predicted.
- **Residual** — actual value minus predicted value.
- **Outlier** — an extreme value that can pull a model off course.
- **Extrapolation** — predicting outside the range seen in training, which is risky.
- **Time-series forecasting** — regression on data ordered in time.

## Common Mistakes and Limitations

- **Extrapolating** far beyond the training data. A line fitted to house sizes of 50 to 150 sq m may give nonsense at 1,000.
- **Ignoring outliers**, which can distort the fit.
- **Assuming a straight-line relationship** when the real one is curved.
- **Trusting R-squared alone**; always check errors in real units.
- **Confusing correlation with causation.** The model finds associations, not reasons.
- **Evaluating on training data**, which understates the true error.

## Related Topics

[Supervised Learning](/topics/machine-learning/supervised-learning), [Classification](/topics/machine-learning/classification), [Linear Regression](/topics/machine-learning/linear-regression), [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics).

## Summary

- Regression predicts a continuous number; classification predicts a category.
- Models learn the relationship between features and a numeric target.
- Measure it with MAE, RMSE and R-squared, and report error in real units.
- Beware outliers and extrapolation.
- Linear regression is a strong, simple baseline.
