---
description: Learn how a network improves by repeatedly stepping downhill on its error, with a hiker analogy, learning rates and a NumPy example.
difficulty: intermediate
keywords: gradient descent, learning rate, SGD, Adam, optimizer, minimum, loss, training
related: deep-learning/backpropagation, deep-learning/loss-functions, deep-learning/epochs-and-batches, machine-learning/linear-regression
---

## Introduction

Imagine being dropped on a foggy mountainside and told to find the valley. You cannot see far, but you can feel which way the ground slopes under your feet. So you take a step downhill, feel again, and repeat. Eventually you reach low ground.

**Gradient descent** is that strategy applied to a neural network. The "height" is the error the network makes, and the "position" is the current set of weights.

## Simple Definition

> **Gradient descent** is an optimization method that repeatedly adjusts a model's parameters a small step in the direction that reduces the [loss](/topics/deep-learning/loss-functions).

The **gradient** is simply the slope: it points uphill, so we move in the opposite direction ("descent").

## Why Is It Important?

Training a model means finding weights that give low error. There are far too many possible weight combinations to try them all. Gradient descent gives a cheap, reliable recipe: look at the slope, step downhill, repeat. It is the engine behind almost all modern deep learning, and it also trains simpler models such as [linear regression](/topics/machine-learning/linear-regression) when solved iteratively.

## How Does It Work?

```mermaid
%% title: The gradient descent loop
flowchart TD
    S(["Start with initial weights"]):::client --> L["Compute loss"]:::service
    L --> G["Compute gradient<br/>(backpropagation)"]:::service
    G --> U["Update weights:<br/>old - learning rate x gradient"]:::service
    U --> C{"Loss still<br/>improving?"}
    C -- "Yes: repeat" --> L
    C -- "No: converged" --> E(["Done"]):::ok
```

The update rule is one line:

`new_weight = old_weight - learning_rate x gradient`

- The **gradient** says which way is uphill and how steep. [Backpropagation](/topics/deep-learning/backpropagation) calculates it.
- The **learning rate** is the step size you choose, often something like 0.001 to 0.1.

### Example with numbers

Suppose loss = (w - 5)^2, so the best weight is 5, and the gradient is 2 x (w - 5). Start at w = 1 with learning rate 0.1.

| Step | w | Gradient | New w |
|---|---|---|---|
| 1 | 1.00 | -8.0 | 1.80 |
| 2 | 1.80 | -6.4 | 2.44 |
| 3 | 2.44 | -5.1 | 2.95 |
| ... | ... | ... | approaches 5 |

Notice the steps shrink on their own: the slope flattens near the bottom, so the gradient gets smaller.

### The learning rate matters

| Learning rate | Behavior |
|---|---|
| Too small | Safe but painfully slow |
| Just right | Steady progress to a low loss |
| Too large | Overshoots the valley, bounces around or diverges |

### Variants

- **Batch gradient descent:** uses the whole dataset for each step. Accurate but slow.
- **Stochastic gradient descent (SGD):** uses one example per step. Fast but noisy.
- **Mini-batch gradient descent:** uses a small group (for example 32 examples). The common compromise; see [epochs and batches](/topics/deep-learning/epochs-and-batches).
- **Optimizers like Adam or RMSprop:** smarter versions that adapt the step size per weight and use momentum (a rolling average of past gradients). Adam is a popular default.

## Real-World Examples

- Training an image classifier to reduce misclassifications.
- Fitting a line to house prices by minimizing prediction error.
- Fine-tuning a language model, where each step nudges billions of weights slightly.

## Practical Applications

In practice you choose an optimizer and a learning rate, then let the framework run the loop. Common habits: start with Adam at 0.001, watch the loss curve, and lower the learning rate if the loss jumps around.

## Code Examples

Gradient descent from scratch in NumPy, fitting `y = w * x` to data where the true answer is `w = 2`.

```python
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 4.0, 6.0, 8.0])   # y = 2x

w = 0.0               # start with a bad guess
lr = 0.05             # learning rate

for step in range(50):
    pred = w * x
    loss = np.mean((pred - y) ** 2)          # mean squared error
    grad = np.mean(2 * (pred - y) * x)       # slope of loss w.r.t. w
    w = w - lr * grad                        # step downhill
    if step % 10 == 0:
        print(step, round(loss, 4), round(w, 3))

print("learned w:", round(w, 3))   # close to 2.0
```

Step by step: start with `w = 0`; each loop computes predictions, the loss, the gradient, and then moves `w` against the gradient. The printed loss falls and `w` approaches 2.

## Related Terminology

- **Local minimum:** a valley that is not the deepest one. In big networks, practical training usually still finds good solutions.
- **Saddle point:** a flat spot that is neither a peak nor valley.
- **Momentum:** carrying speed from earlier steps to roll through small bumps.
- **Convergence:** the loss has stopped meaningfully improving.

## Common Mistakes and Limitations

- Using a learning rate that is far too large, so the loss becomes `NaN` or explodes.
- Stopping too early, or training so long the model [overfits](/topics/machine-learning/overfitting-and-underfitting).
- Unscaled input features, which make the "valley" long and narrow and slow the descent.
- Believing gradient descent guarantees the global best answer; for complex networks it only guarantees movement toward lower loss.

## Related Topics

- [Backpropagation](/topics/deep-learning/backpropagation)
- [Loss Functions](/topics/deep-learning/loss-functions)
- [Epochs and Batches](/topics/deep-learning/epochs-and-batches)
- [Linear Regression](/topics/machine-learning/linear-regression)

## Summary

Gradient descent trains models by taking many small steps downhill on the loss surface. Backpropagation supplies the slope, and the learning rate controls step size. Mini-batches and optimizers like Adam make it fast and stable. Choosing a sensible learning rate is the single most important practical decision.
