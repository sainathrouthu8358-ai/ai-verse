---
description: Follow the full machine learning loop from raw data to features, model, training and prediction, one step at a time.
difficulty: beginner
keywords: data, features, model, training, prediction, loss, parameters, inference, pipeline
related: machine-learning/introduction-to-machine-learning, machine-learning/features-and-labels, machine-learning/training-and-testing-data, machine-learning/model-training-and-evaluation
---

## Introduction

Machine learning can sound mysterious, but almost every ML project follows the same loop: get data, describe it with numbers, let a model adjust itself to fit, check the result, then use it. Once you understand this loop, most ML tools stop looking like magic.

## Simple Definition

> **Machine learning works by repeatedly adjusting a model's internal numbers (called parameters) so that its predictions on known examples get closer to the correct answers, then applying the adjusted model to new data.**

## Why Is It Important?

Knowing the loop lets you debug problems. If predictions are bad, the cause is nearly always in one of these steps: poor data, poorly chosen features, a model that is too simple or too complex, or sloppy evaluation. You can only fix what you can locate.

## How Does It Work?

```mermaid
%% title: The machine learning loop
flowchart TD
    A(["Collect data"]):::client --> B["Prepare the data"]:::service
    B --> C["Choose features and label"]:::service
    C --> D["Pick a model"]:::ai
    D --> E["Train: adjust parameters<br/>to reduce the loss"]:::ai
    E --> F{"Evaluate on unseen data:<br/>good enough?"}
    F -- "No: change features, model or settings" --> C
    F -- "Yes" --> G(["Predict on new inputs<br/>(inference)"]):::ok
```

1. **Collect data.** Rows of examples, such as past house sales.
2. **Prepare the data.** Remove duplicates, fix missing values, and convert text or categories into numbers, since models only do math on numbers.
3. **Choose features.** The **features** are the input columns (size, bedrooms, location). The **label** is the answer you want (price). See [Features and Labels](/topics/machine-learning/features-and-labels).
4. **Pick a model.** For example linear regression or a decision tree. Each model type has a different shape and strengths.
5. **Train.** The model starts with random or default **parameters** (internal numbers). It makes predictions, a **loss function** measures how wrong they are, and an optimization method nudges the parameters to reduce that error. This repeats many times.
6. **Evaluate.** Test the trained model on data it has never seen, set aside earlier. See [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data).
7. **Predict.** Feed new inputs to the model to get outputs. This is called **inference**.

### Parameters vs hyperparameters

| Term | Who sets it | Example |
|---|---|---|
| **Parameters** | The model learns them during training | The slope of a fitted line |
| **Hyperparameters** | You choose them before training | Depth of a decision tree |

## Real-World Examples

- **House pricing:** features such as area and location go in; a predicted price comes out.
- **Spam filter:** word counts go in; a spam probability comes out.
- **Delivery time estimate:** distance, time of day and traffic go in; minutes come out.

## Practical Applications

Whenever you plan an ML feature, sketch the loop first: Where does the data come from? What are the features and the label? How will I measure success? How will predictions be delivered in my app? Teams often spend most of their time on steps 1 to 3, not on the model itself.

## Code Examples

This example walks through the loop with scikit-learn, predicting house price from size.

```python
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

# 1-3. Data and features: size in square metres (feature) and price in thousands (label)
sizes = [[50], [60], [70], [80], [90], [100], [110], [120], [130], [140]]
prices = [150, 175, 205, 230, 260, 290, 315, 345, 370, 400]

# Keep some data aside for evaluation
X_train, X_test, y_train, y_test = train_test_split(sizes, prices, test_size=0.2, random_state=0)

# 4. Pick a model
model = LinearRegression()

# 5. Train: adjusts the line's slope and intercept
model.fit(X_train, y_train)
print("Learned slope:", model.coef_[0], "intercept:", model.intercept_)

# 6. Evaluate on unseen data
error = mean_absolute_error(y_test, model.predict(X_test))
print("Average error (thousands):", error)

# 7. Predict for a new house
print("Price for 95 m2:", model.predict([[95]])[0])
```

Step by step: `fit` is the training step, where the slope and intercept (the parameters) are adjusted. `mean_absolute_error` reports the typical mistake on unseen data, and `predict` is inference.

## Related Terminology

- **Parameter** — a number the model learns.
- **Hyperparameter** — a setting you choose before training.
- **Loss function** — a score of how wrong the predictions are.
- **Optimization** — the process of adjusting parameters to lower the loss.
- **Inference** — using the trained model.

## Common Mistakes and Limitations

- **Evaluating on training data**, which hides how the model fails on new data.
- **Skipping data cleaning.** Missing or inconsistent values quietly damage results.
- **Data leakage**, where information from the answer sneaks into the features, giving unrealistically good scores.
- **Treating training as one-off.** Real data drifts, so models need monitoring and retraining.
- **Tiny datasets.** Too few examples give unreliable models.

## Related Topics

[Introduction to Machine Learning](/topics/machine-learning/introduction-to-machine-learning), [Features and Labels](/topics/machine-learning/features-and-labels), [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data), [Model Training and Evaluation](/topics/machine-learning/model-training-and-evaluation).

## Summary

- The loop is: data, features, model, train, evaluate, predict.
- Training means adjusting parameters to reduce a measured error.
- Always evaluate on data the model has not seen.
- Most problems trace back to data quality or feature choice.
