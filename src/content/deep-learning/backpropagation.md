---
description: Understand how a neural network works out which of its weights caused an error, using a simple blame-sharing picture and a tiny worked example.
difficulty: advanced
keywords: backpropagation, backprop, chain rule, gradient, weights, training, error, neural network
related: deep-learning/forward-propagation, deep-learning/gradient-descent, deep-learning/loss-functions, deep-learning/weights-and-biases
---

## Introduction

Picture a restaurant kitchen where a dish comes out too salty. The head chef does not just shout "bad dish!". They trace backwards: the plating was fine, the sauce was too salty, and the sauce was salty because the cook added too much stock. Blame travels from the final result back to the people who contributed.

**Backpropagation** (often shortened to "backprop") does exactly this inside a neural network. After the network makes a wrong prediction, it walks backwards through its layers and works out how much each **weight** (an adjustable number the network learns) contributed to the mistake.

## Simple Definition

> **Backpropagation** is the algorithm that calculates how much each weight in a neural network should change to reduce the error, by sending the error backwards from the output layer to the input layer.

It does not change the weights itself. It only produces the "who is to blame, and by how much" numbers, called **gradients**. A separate step, [gradient descent](/topics/deep-learning/gradient-descent), uses them to update the weights.

## Why Is It Important?

A modern network can have millions or billions of weights. Trying random changes and checking whether the error improved would take forever. Backpropagation computes the right direction for *every* weight in a single backward sweep, costing roughly the same as one forward pass. Without it, training deep networks would be impractical. Practically every neural network you hear about, from image classifiers to ChatGPT-style models, is trained using it.

## How Does It Work?

```flow
title: One training step
Input -> Forward pass (prediction) -> Loss (how wrong?) -> Backward pass (gradients) -> Update weights
```

1. **Forward pass.** The input flows through the layers and produces a prediction (see [forward propagation](/topics/deep-learning/forward-propagation)).
2. **Measure the error.** A [loss function](/topics/deep-learning/loss-functions) turns "prediction vs. correct answer" into one number.
3. **Backward pass.** Starting at the output, the algorithm asks of each layer: "If this value changed slightly, how much would the loss change?" It then passes that sensitivity to the previous layer, and so on, back to the start.
4. **Update.** Gradient descent nudges every weight a little in the direction that lowers the loss.

```mermaid
%% title: Forward pass, loss, backward pass, update
flowchart TD
    subgraph FWD["Forward pass"]
        direction TB
        IN(["Input"]):::client --> NET["Layers compute<br/>prediction"]:::ai
    end
    NET --> L["Loss function<br/>prediction vs answer"]:::service
    subgraph BWD["Backward pass (backpropagation)"]
        direction TB
        G1["Gradients at output layer"]:::service --> G2["Gradients at earlier layers<br/>using the chain rule"]:::service
    end
    L -- "error" --> G1
    G2 -- "gradient for every weight" --> U["Gradient descent<br/>updates weights"]:::store
```

### The chain rule in plain English

The mathematical tool behind the backward pass is the **chain rule** from calculus. Intuition: if turning knob A changes B by 2x, and B changes C by 3x, then turning A changes C by 2 x 3 = 6x. Effects multiply along a chain. A network is a long chain of small operations, so the blame for the final error is just a product of small local effects, multiplied together as you move backwards.

### A tiny numeric example

Take a network with a single weight: `prediction = w * x`. Let `x = 2`, `w = 3`, and the correct answer be `4`.

- Prediction = 3 x 2 = 6. Error = 6 - 4 = 2.
- Loss = error squared = 4.
- Sensitivity of the loss to `w`: loss = (w*x - 4)^2, so the gradient is 2 x error x x = 2 x 2 x 2 = **8**.

A gradient of +8 says: "increasing `w` increases the loss steeply, so decrease `w`." With a small step of 0.1, the new weight is 3 - 0.1 x 8 = 2.2. Now the prediction is 4.4, much closer to 4. A real network does this for millions of weights at once.

## Real-World Examples

- **Image classifier:** it labels a cat photo as "dog". Backprop sends the error back so the weights that pushed toward "dog" get weakened.
- **Speech recognition:** a mis-heard word produces an error that adjusts weights across all layers.
- **Language models:** each wrongly predicted next word is traced back through billions of weights.

## Practical Applications

You almost never code backprop by hand. Frameworks like PyTorch and TensorFlow use **automatic differentiation** (autograd): they record every operation during the forward pass, then replay it in reverse to get gradients for free.

## Code Examples

The same one-weight example in PyTorch, letting autograd do the backward pass.

```python
import torch

w = torch.tensor(3.0, requires_grad=True)  # track gradients for w
x = torch.tensor(2.0)
target = torch.tensor(4.0)

pred = w * x                 # forward pass
loss = (pred - target) ** 2  # loss = 4
loss.backward()              # backward pass (backpropagation)

print(w.grad)                # tensor(8.) -- matches our hand calculation
```

Step by step: `requires_grad=True` tells PyTorch to record operations on `w`; `loss.backward()` runs backprop; `w.grad` holds the gradient, 8, exactly as we computed.

## Related Terminology

| Term | Meaning |
|---|---|
| **Gradient** | How much the loss changes if a weight changes slightly |
| **Chain rule** | Calculus rule for combining effects along a chain |
| **Autograd** | Automatic computation of gradients by a framework |
| **Vanishing gradient** | Gradients shrinking toward zero as they travel back, so early layers barely learn |
| **Exploding gradient** | Gradients growing huge and making training unstable |

## Common Mistakes and Limitations

- **Confusing backprop with gradient descent.** Backprop *computes* gradients; gradient descent *uses* them.
- **Forgetting to reset gradients.** In PyTorch gradients accumulate, so call `optimizer.zero_grad()` each step.
- **Vanishing gradients** in very deep or recurrent networks; fixes include ReLU activations, careful initialization and architectures like [LSTM](/topics/deep-learning/lstm).
- Backprop needs every operation to be differentiable (smooth enough to have a slope).
- It is not how biological brains are believed to learn; it is an engineering method.

## Related Topics

- [Forward Propagation](/topics/deep-learning/forward-propagation)
- [Gradient Descent](/topics/deep-learning/gradient-descent)
- [Loss Functions](/topics/deep-learning/loss-functions)
- [Weights and Biases](/topics/deep-learning/weights-and-biases)

## Summary

Backpropagation is the blame-assignment step of training. After a forward pass and a loss calculation, it sends the error backwards using the chain rule and produces a gradient for every weight. Gradient descent then uses those gradients to improve the network. Frameworks handle it automatically, but understanding it explains why training works and why problems like vanishing gradients appear.
