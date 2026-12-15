---
description: Understand features (the inputs a model sees) and labels (the answers it predicts), and how to turn raw data into model-ready numbers.
difficulty: beginner
keywords: features, labels, target, X, y, feature engineering, encoding, scaling, pandas
related: machine-learning/supervised-learning, machine-learning/training-and-testing-data, machine-learning/classification, machine-learning/regression
---

## Introduction

Think of a spreadsheet of houses. Most columns describe the house: area, bedrooms, neighborhood. One column holds the sale price. If you want a model to predict price, the descriptive columns are what it studies, and the price column is what it tries to guess. In machine learning vocabulary, those are **features** and the **label**.

## Simple Definition

> **Features** are the input values a model uses to make a prediction. The **label** (or **target**) is the correct answer the model is trying to predict.

By convention, features are written as `X` (a table) and labels as `y` (a single column).

## Why Is It Important?

A model can only learn from what you give it. Good features make even a simple model work well, while poor features leave a sophisticated model guessing. Many practitioners say that preparing features matters more than picking an algorithm. Labels matter equally: if they are wrong or inconsistent, the model learns the mistakes.

## How Does It Work?

```flow
title: From raw data to model inputs
Raw data -> Clean it -> Select or create features -> Convert to numbers -> Separate X and y -> Train
```

| Column | Role | Example value |
|---|---|---|
| Area (sq m) | Feature (numeric) | 85 |
| Bedrooms | Feature (numeric) | 3 |
| Neighborhood | Feature (category) | "Downtown" |
| Price | **Label** | 240000 |

Models do math, so every feature must end up numeric:

- **Categorical features** (text categories) are converted with **one-hot encoding**: "Downtown" becomes separate yes/no (1/0) columns such as `is_downtown`.
- **Numeric features** with very different ranges are often **scaled** so one column does not overpower another.
- **Missing values** are filled in or removed.
- **Feature engineering** means creating new, more informative features, such as turning a date into "day of week" or computing "price per square metre".

```mermaid
%% title: Features and label going into a model
flowchart TD
    A[("One row of data")]:::store --> B["Features (X)<br/>area, bedrooms, neighborhood"]:::service
    A --> C["Label (y)<br/>price"]:::service
    B --> D["Model"]:::ai
    D -- "prediction" --> E["Compare with<br/>the label"]:::service
    C -- "correct answer" --> E
    E --> F(["Model adjusts during training"]):::ok
```

In unsupervised learning there are features but no label.

## Real-World Examples

- **Spam filter:** features are word counts and number of links; label is spam or not spam.
- **Loan approval:** features are income, debt, age of credit; label is repaid or defaulted.
- **Churn prediction:** features are logins per week and support tickets; label is whether the customer left.

## Practical Applications

When planning an ML feature in an app, write two lists: what information will I have available *at prediction time* (features) and what do I want to predict (label). If a candidate feature will not be known when the prediction is needed, you cannot use it.

## Code Examples

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression

df = pd.DataFrame({
    "area":         [50, 70, 90, 120, 65, 100],
    "bedrooms":     [1, 2, 3, 4, 2, 3],
    "neighborhood": ["Suburb", "Downtown", "Suburb", "Downtown", "Suburb", "Downtown"],
    "price":        [120, 230, 210, 420, 160, 340],
})

X = df[["area", "bedrooms", "neighborhood"]]   # features
y = df["price"]                                # label

prep = ColumnTransformer([
    ("num", StandardScaler(), ["area", "bedrooms"]),
    ("cat", OneHotEncoder(), ["neighborhood"]),
])

model = Pipeline([("prep", prep), ("reg", LinearRegression())])
model.fit(X, y)

new_house = pd.DataFrame({"area": [80], "bedrooms": [2], "neighborhood": ["Downtown"]})
print(model.predict(new_house))
```

Step by step: we split the table into `X` and `y`. The `ColumnTransformer` scales the numeric columns and one-hot encodes the text column. Putting this in a `Pipeline` means the same preparation is automatically applied to new data at prediction time.

## Related Terminology

- **Target** — another word for the label.
- **Feature vector** — one example's features as a list of numbers.
- **One-hot encoding** — turning categories into 0/1 columns.
- **Normalization / scaling** — putting numbers on a similar range.
- **Feature selection** — keeping only the useful features.
- **Dimensionality** — the number of features.

## Common Mistakes and Limitations

- **Target leakage.** Including a feature that secretly reveals the answer (for example "refund issued" when predicting "customer cancelled") produces unrealistically good results that fail in real use.
- **Encoding categories as plain numbers** (1, 2, 3) when there is no real order, which implies a false ranking.
- **Noisy or inconsistent labels**, such as two annotators tagging similar items differently.
- **Too many irrelevant features**, which add noise and slow training.
- **Bias in features**, such as postcode acting as a stand-in for a protected attribute.

## Related Topics

[Supervised Learning](/topics/machine-learning/supervised-learning), [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data), [Classification](/topics/machine-learning/classification), [Regression](/topics/machine-learning/regression).

## Summary

- Features are the inputs; the label is the answer to predict.
- Convention: `X` for features, `y` for the label.
- Everything must be converted to numbers, with categories encoded and scales aligned.
- Good features and clean labels often matter more than the algorithm.
- Beware of leakage and features unavailable at prediction time.
