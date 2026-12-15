---
description: Learn why neural networks need activation functions and how ReLU, sigmoid, tanh and softmax let them learn non-linear patterns.
difficulty: intermediate
keywords: activation function, ReLU, sigmoid, tanh, softmax, non-linearity, vanishing gradient
related: deep-learning/artificial-neurons, deep-learning/layers, deep-learning/forward-propagation, deep-learning/weights-and-biases
---

## Introduction

Each neuron adds up its weighted inputs, then does one last step: it passes the total through an **activation function**. It looks like a minor detail, but without it a neural network would be almost useless.

## Simple Definition

> An **activation function** is a simple mathematical rule applied to a neuron's sum that decides what number it passes on. Its key job is to add **non-linearity**, meaning the ability to model curves instead of only straight lines.

## Why Is It Important?

Weighted sums are **linear**. Stack many linear steps and the result is still just one linear step, so a hundred layers would be no more capable than one. Real-world patterns (what makes a photo a cat, whether a review is positive) are not straight-line relationships. An activation function between layers breaks the linearity so that deep networks can bend and combine features into complex shapes.

## How Does It Work?

Apply the function to the neuron's sum `z` (weights times inputs plus bias).

```flow
title: Where the activation sits
Inputs -> Weighted sum + bias (z) -> Activation function f(z) -> Output to next layer
```

### The four you need to know

| Function | Rule | Output range | Typical use |
|---|---|---|---|
| **ReLU** | max(0, z) | 0 to infinity | Default for hidden layers |
| **Sigmoid** | 1 / (1 + e^-z) | 0 to 1 | Yes/no output (probability) |
| **Tanh** | (e^z - e^-z) / (e^z + e^-z) | -1 to 1 | Some hidden layers, recurrent networks |
| **Softmax** | e^zi / sum of all e^z | 0 to 1, sums to 1 | Multi-class output layer |

### Numeric feel

- **ReLU** (Rectified Linear Unit): z = -2 gives 0; z = 3 gives 3. Fast, simple and the usual first choice.
- **Sigmoid:** z = 0 gives 0.5; z = 4 gives about 0.98; z = -4 gives about 0.02. It squashes any number into a probability-like value.
- **Tanh:** z = 0 gives 0; z = 2 gives about 0.96; z = -2 gives about -0.96. It is centered on zero.
- **Softmax:** scores [2.0, 1.0, 0.1] become about [0.66, 0.24, 0.10]. They add up to 1, so they read as probabilities across classes.

### Which to use where

1. **Hidden layers:** start with ReLU (or a variant such as Leaky ReLU or GELU; GELU is common in transformers).
2. **Output for a number:** no activation.
3. **Output for yes/no:** sigmoid.
4. **Output for one-of-many classes:** softmax.

```mermaid
%% title: Choosing an activation function
flowchart TD
    Q{"Which layer and task?"} -- "Hidden layer" --> R["ReLU or a variant"]:::ai
    Q -- "Output: a number" --> N["No activation"]:::ai
    Q -- "Output: yes or no" --> S["Sigmoid"]:::ai
    Q -- "Output: one of many classes" --> M["Softmax"]:::ai
```

## Real-World Examples

- A spam detector ends with a sigmoid giving "92% spam".
- A digit recognizer ends with a 10-way softmax.
- Image networks use ReLU in nearly every hidden layer.
- Language models typically use GELU or related variants in their hidden layers.

## Practical Applications

In practice you pick the activation by name when defining a layer. Getting the output activation right is essential because it must match your loss function and what the answer means.

## Code Examples

Implementing all four in NumPy and trying them on sample numbers:

```python
import numpy as np

def relu(z):    return np.maximum(0, z)
def sigmoid(z): return 1 / (1 + np.exp(-z))
def tanh(z):    return np.tanh(z)

def softmax(z):
    e = np.exp(z - np.max(z))   # subtract max for numerical stability
    return e / e.sum()

z = np.array([-2.0, 0.0, 3.0])
print("relu   ", relu(z))       # [0. 0. 3.]
print("sigmoid", sigmoid(z).round(2))  # [0.12 0.5  0.95]
print("tanh   ", tanh(z).round(2))     # [-0.96  0.    1.  ]

print("softmax", softmax(np.array([2.0, 1.0, 0.1])).round(2))  # [0.66 0.24 0.1 ]
```

Step by step: each function takes raw sums and reshapes them. `softmax` first subtracts the largest value, which does not change the result but avoids huge numbers overflowing, then divides by the total so the outputs sum to 1.

## Related Terminology

- **Non-linearity:** ability to model curves, not only lines.
- **Logits:** raw scores before softmax or sigmoid.
- **Dead ReLU:** a neuron stuck outputting 0 for every input.
- **Vanishing gradient:** learning signals shrinking toward zero in early layers, common with sigmoid and tanh in deep networks.
- **Saturation:** the flat ends of sigmoid and tanh where changes barely register.

## Common Mistakes / Limitations

- **Using no activation in hidden layers,** which makes the network effectively linear.
- **Using sigmoid everywhere in deep networks,** causing slow learning from vanishing gradients.
- **Applying softmax twice,** or applying it when the loss function already includes it (such as PyTorch's `CrossEntropyLoss`, which expects raw logits).
- **Using softmax for multi-label tasks,** where several classes can be true at once; sigmoid per class fits better.

## Related Topics

[Artificial Neurons](/topics/deep-learning/artificial-neurons), [Input, Hidden, and Output Layers](/topics/deep-learning/layers), [Forward Propagation](/topics/deep-learning/forward-propagation), [Weights and Biases](/topics/deep-learning/weights-and-biases).

## Summary

- Activation functions add the non-linearity that makes depth useful.
- ReLU is the standard for hidden layers; sigmoid and softmax suit outputs.
- Output activation must match the task: number, yes/no or one-of-many.
- Without them, any network collapses to a single linear calculation.
