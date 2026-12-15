---
description: Discover how a loss function scores a model's mistakes, and how to pick between mean squared error and cross-entropy.
difficulty: intermediate
keywords: loss function, cost function, MSE, cross-entropy, error, objective, training, PyTorch
related: deep-learning/gradient-descent, deep-learning/backpropagation, machine-learning/regression, machine-learning/classification
---

## Introduction

A golf score tells you how well you played: lower is better. A neural network needs a similar score during training, otherwise it cannot tell whether a change to its weights helped or hurt. That score is the **loss**, and the formula that calculates it is the **loss function** (also called the cost function or objective).

## Simple Definition

> A **loss function** compares the model's prediction with the correct answer and returns a single number: how wrong the model is. Training tries to make this number as small as possible.

## Why Is It Important?

The loss function defines what "good" means. The network will optimize exactly what you measure, no more and no less. Pick a loss that does not match your real goal and you get a model that scores well but behaves badly. The loss is also the starting point of learning: [backpropagation](/topics/deep-learning/backpropagation) computes gradients of the loss, and [gradient descent](/topics/deep-learning/gradient-descent) uses them to improve the weights.

## How Does It Work?

```flow
title: Where loss fits in training
Prediction + correct answer -> Loss function -> One number -> Gradients -> Weight update
```

The loss is computed for each example, then averaged over a group of examples (a batch).

### Loss for regression (predicting numbers)

**Mean Squared Error (MSE)**: take each error, square it, average them.

Predictions `[3, 5]` versus truth `[2, 9]`: errors are 1 and -4, squares are 1 and 16, mean is 8.5. Squaring punishes big mistakes far more than small ones. **Mean Absolute Error (MAE)** uses absolute values instead, so it treats all errors proportionally and is less sensitive to outliers.

### Loss for classification (predicting categories)

**Cross-entropy** measures how much probability the model gave to the correct class. It rewards confident right answers and heavily punishes confident wrong ones.

If the correct class is "cat":

| Model's probability for cat | Loss (approx.) |
|---|---|
| 0.95 | 0.05 (great) |
| 0.50 | 0.69 (unsure) |
| 0.05 | 3.00 (confidently wrong) |

The loss is `-log(probability of the correct class)`. The log makes the penalty explode as the probability approaches zero.

```mermaid
%% title: Choosing a loss by task
flowchart TD
    A{"What is the<br/>model predicting?"} -- "A number" --> B["MSE, MAE or Huber"]:::ai
    A -- "Yes or No" --> C["Binary cross-entropy"]:::ai
    A -- "One of many classes" --> D["Categorical cross-entropy"]:::ai
    A -- "Realistic images (GANs)" --> E["Adversarial loss"]:::ai
```

### Which to choose

| Task | Typical loss |
|---|---|
| Predict a number ([regression](/topics/machine-learning/regression)) | MSE, MAE, Huber |
| Yes/No ([binary classification](/topics/machine-learning/classification)) | Binary cross-entropy |
| One of many classes | Categorical cross-entropy |
| Generating realistic images (GANs) | Adversarial loss |

## Real-World Examples

- **House price model:** MSE, so a 100,000 miss counts much more than a 5,000 miss.
- **Spam filter:** binary cross-entropy on spam probability.
- **Digit recognizer:** categorical cross-entropy over the ten digits.

## Practical Applications

You usually just select a built-in loss. But sometimes you design a custom one: for example, weighting a missed fraud case more heavily than a false alarm, because a miss costs the business more.

## Code Examples

Computing both common losses in PyTorch.

```python
import torch
import torch.nn as nn

# Regression: MSE
mse = nn.MSELoss()
pred = torch.tensor([3.0, 5.0])
true = torch.tensor([2.0, 9.0])
print(mse(pred, true))        # tensor(8.5000)

# Classification: cross-entropy over 3 classes
ce = nn.CrossEntropyLoss()
logits = torch.tensor([[2.0, 0.5, 0.1]])   # raw model scores
label = torch.tensor([0])                   # correct class index
print(ce(logits, label))                    # small, since class 0 scored highest
```

Step by step: `MSELoss` squares and averages the errors to give 8.5, as we calculated by hand. `CrossEntropyLoss` takes raw scores (called **logits**), converts them to probabilities internally (softmax), and returns the negative log of the correct class probability. Do not apply softmax yourself before it.

## Related Terminology

- **Cost function:** often the average loss over the whole dataset.
- **Logits:** raw, unnormalized outputs before turning into probabilities.
- **Regularization:** an extra penalty added to the loss to discourage overly complex models.
- **Validation loss:** loss measured on held-out data; compare it to training loss to spot [overfitting](/topics/machine-learning/overfitting-and-underfitting).

## Common Mistakes and Limitations

- **Using MSE for classification.** It trains poorly compared with cross-entropy.
- **Confusing loss with accuracy.** Loss is smooth and used for learning; accuracy is a human-friendly metric that can stay flat while loss improves.
- **Ignoring imbalanced data.** A loss that ignores a rare class can reward a model for never predicting it.
- **Mismatched output and loss,** such as applying softmax and then a loss that already includes it.
- A low training loss alone does not mean the model works on new data.

## Related Topics

- [Gradient Descent](/topics/deep-learning/gradient-descent)
- [Backpropagation](/topics/deep-learning/backpropagation)
- [Regression](/topics/machine-learning/regression)
- [Classification](/topics/machine-learning/classification)

## Summary

A loss function turns "how wrong was the prediction?" into one number that training can minimize. Use MSE or MAE for numbers and cross-entropy for categories. Because the model optimizes exactly what the loss measures, choosing it carefully is one of the most important design decisions in any project.
