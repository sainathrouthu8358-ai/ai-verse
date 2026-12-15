---
description: Learn how fitting a straight line to data gives the simplest predictive model, with an intuitive explanation and a working example.
difficulty: intermediate
keywords: linear regression, slope, intercept, least squares, coefficients, prediction, R-squared
related: machine-learning/regression, machine-learning/logistic-regression, machine-learning/overfitting-and-underfitting, machine-learning/evaluation-metrics
---

## Introduction

If you have ever noticed that bigger houses tend to cost more, you have spotted a linear relationship. **Linear regression** turns that hunch into a precise formula you can use to predict a price for a house you have not seen.

## Simple Definition

> **Linear regression** predicts a number as a weighted sum of input features, finding the weights that make the predictions as close as possible to the real values.

With one feature it is a straight line: `price = slope x size + intercept`.

## Why Is It Important?

It is fast, needs little data, and is easy to explain: each weight says how much the prediction changes when that feature goes up by one unit. It is the standard baseline before trying anything fancier, and the foundation for more advanced models, including neural networks.

## How Does It Work?

Picture a scatter plot of house size against price. Many lines could be drawn through it. Which is best? Linear regression uses **least squares**: for each point, measure the vertical distance to the line (the **residual**), square it, and add them all up. The best line has the smallest total.

```flow
title: Fitting a line
Collect data -> Try a line -> Measure squared errors -> Adjust slope and intercept -> Keep the line with smallest error
```

```mermaid
%% title: The line-fitting loop
flowchart TD
    A(["Collect data"]):::client --> B["Try a line<br/>(slope and intercept)"]:::service
    B --> C["Measure squared errors<br/>(residuals squared and summed)"]:::service
    C --> D{"Smallest total<br/>error so far?"}
    D -- "No: adjust slope and intercept" --> B
    D -- "Yes" --> E(["Keep this line"]):::ok
```

With several features the idea is identical: `y = w1*x1 + w2*x2 + ... + b`. Here the `w` values are **coefficients** (weights) and `b` is the **intercept** (the prediction when all features are zero). The best weights can be computed directly with linear algebra, or approached step by step with [gradient descent](/topics/deep-learning/gradient-descent).

### Assumptions to keep in mind

| Assumption | Meaning |
|---|---|
| Linearity | The relationship is roughly a straight line |
| Independent errors | Mistakes on one row do not predict mistakes on another |
| Constant spread | Errors are similar in size across the range |
| Little feature overlap | Features are not near-copies of each other |

## Real-World Examples

- Predicting house price from size, bedrooms and age.
- Estimating sales from advertising spend.
- Forecasting energy use from temperature.

## Practical Applications

Used in finance, economics, marketing, science and engineering for forecasting and for understanding which factors matter. Variants include **Ridge** and **Lasso**, which add a penalty on large weights to reduce overfitting.

## Code Examples

```python
from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

data = fetch_california_housing()   # downloads on first use
X, y = data.data, data.target       # y is median house value (in $100,000s)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)

model = LinearRegression()
model.fit(X_train, y_train)

pred = model.predict(X_test)
print("MAE:", round(mean_absolute_error(y_test, pred), 3))
print("R^2:", round(r2_score(y_test, pred), 3))

for name, w in zip(data.feature_names, model.coef_):
    print(f"{name:12s} {w:8.3f}")
```

Step by step: we load a housing dataset with eight features. We split it, fit `LinearRegression` (which computes the least-squares weights), and predict on the test set. MAE is the average error in units of $100,000. R-squared shows the fraction of variation explained (1 is perfect, 0 is no better than predicting the average). The loop prints each coefficient so you can read the model.

## Related Terminology

- **Residual:** the gap between an actual and predicted value.
- **Coefficient:** the weight on a feature.
- **Intercept (bias):** the constant added to every prediction.
- **Multicollinearity:** features that are strongly correlated with each other, making coefficients unstable.
- **Feature scaling:** putting features on similar ranges, which helps when comparing coefficients or using regularization.

## Common Mistakes and Limitations

- Using it for curved relationships without adding features such as squares.
- **Outliers** can pull the line strongly, because errors are squared.
- Reading coefficients as proof of cause and effect: they show association only.
- **Extrapolating** far outside the range of training data.
- Forgetting to scale features before using Ridge or Lasso.

## Related Topics

- [Regression](/topics/machine-learning/regression)
- [Logistic Regression](/topics/machine-learning/logistic-regression)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)
- [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics)

## Summary

Linear regression predicts a number from a weighted sum of features, choosing weights that minimize squared error. It is quick, interpretable and a great baseline, but it assumes straight-line relationships and is sensitive to outliers.
