---
description: Understand the artificial neuron, the tiny calculator of inputs, weights, a sum and an activation that neural networks are built from.
difficulty: beginner
keywords: artificial neuron, perceptron, weighted sum, bias, activation function, unit, node
related: deep-learning/weights-and-biases, deep-learning/activation-functions, deep-learning/neural-networks, deep-learning/layers
---

## Introduction

Every neural network, from a toy example to a giant language model, is built from one repeating part: the **artificial neuron**. Understand this one small piece and the rest of deep learning becomes much less mysterious.

A biological neuron receives signals through its dendrites and fires if the combined signal is strong enough. The artificial version borrows that idea but is just a few lines of arithmetic.

## Simple Definition

> An **artificial neuron** takes several numbers as input, multiplies each by a **weight**, adds them together with a **bias**, and passes the result through an **activation function** to produce one output number.

It is sometimes called a **unit**, **node** or, in its earliest form, a **perceptron**.

## Why Is It Important?

A single neuron is weak: it can only draw a straight dividing line through data. But neurons are cheap, so you can combine thousands into layers. The power of deep learning comes from **many simple neurons cooperating**, much as a whole web page comes from many simple HTML elements.

## How Does It Work?

```flow
title: Inside one neuron
Inputs x1, x2, x3 -> Multiply each by its weight -> Add them up plus the bias -> Activation function -> Output
```

In a formula: **output = activation( w1*x1 + w2*x2 + w3*x3 + b )**

- **Inputs (x):** the data, or outputs from the previous layer.
- **Weights (w):** how much each input matters. A large positive weight means "this input pushes strongly toward firing"; a negative weight pushes against it.
- **Bias (b):** a constant that shifts how easily the neuron fires.
- **Activation function:** a rule that shapes the result, for instance turning negatives into zero.

### Worked example: should I go for a run?

Inputs: weather score = 0.9 (nice), tiredness = 0.6, free time = 1.0.
Weights: 2.0, -1.5, 1.0. Bias: -1.0.

1. Weighted sum: 0.9 x 2.0 = 1.8; 0.6 x -1.5 = -0.9; 1.0 x 1.0 = 1.0. Total = 1.9.
2. Add bias: 1.9 - 1.0 = **0.9**.
3. Activation (ReLU, which keeps positives and turns negatives into 0): max(0, 0.9) = **0.9**.

The neuron outputs 0.9, a fairly strong "yes". If tiredness rose to 1.0, the sum would be 1.8 - 1.5 + 1.0 - 1.0 = 0.3, a weaker "yes". Training would discover good weights automatically instead of us picking them by hand.

The same calculation as a diagram:

```mermaid
%% title: The run-or-not neuron, step by step
flowchart TD
    X1["Weather 0.9 x weight 2.0 = 1.8"]:::client --> S
    X2["Tiredness 0.6 x weight -1.5 = -0.9"]:::client --> S
    X3["Free time 1.0 x weight 1.0 = 1.0"]:::client --> S
    S["Add them up: total 1.9"]:::service --> B["Add bias -1.0: 0.9"]:::service
    B --> A["ReLU: max(0, 0.9)"]:::ai
    A --> O(["Output 0.9: fairly strong yes"]):::ok
```

## Real-World Examples

- In an **image network**, one neuron might respond to a vertical edge in a patch of pixels.
- In a **spam filter network**, a neuron might fire when several suspicious word signals appear together.
- In a **language model**, billions of neurons collectively represent patterns in text, with no single neuron being easy to label.

## Practical Applications

You almost never code a neuron by hand. Frameworks group neurons into layers (`Dense` in Keras, `Linear` in PyTorch). Still, knowing the neuron helps you read model summaries, count parameters (each neuron has one weight per input plus one bias) and reason about what a layer does.

## Code Examples

One neuron in plain Python:

```python
def relu(z):
    return max(0.0, z)

def neuron(inputs, weights, bias):
    # 1. multiply each input by its weight and add them up
    total = sum(x * w for x, w in zip(inputs, weights))
    # 2. add the bias
    total += bias
    # 3. apply the activation function
    return relu(total)

print(neuron([0.9, 0.6, 1.0], [2.0, -1.5, 1.0], -1.0))  # about 0.9
print(neuron([0.9, 1.0, 1.0], [2.0, -1.5, 1.0], -1.0))  # about 0.3
```

Step by step: `zip` pairs each input with its weight, the generator multiplies and `sum` adds them, the bias shifts the total, and `relu` clips negatives to zero. The same neuron in PyTorch is `torch.nn.Linear(3, 1)` followed by `torch.relu`.

## Related Terminology

- **Perceptron:** the classic single-neuron classifier from the 1950s.
- **Weighted sum:** inputs multiplied by weights and added.
- **Firing / activation:** the neuron's output value.
- **Fan-in:** the number of inputs a neuron receives.
- **Parameters:** the weights and bias of the neuron.

## Common Mistakes / Limitations

- **Forgetting the activation function.** Without it, stacked neurons collapse into one straight-line calculation, no matter how many you add.
- **Taking the brain analogy literally.** Real neurons are far more complex.
- **Expecting one neuron to solve hard tasks.** A single neuron cannot learn even the XOR pattern (true when exactly one input is true).
- **Ignoring the bias.** Without it, the neuron's decision boundary must pass through zero, which limits what it can learn.

## Related Topics

[Weights and Biases](/topics/deep-learning/weights-and-biases), [Activation Functions](/topics/deep-learning/activation-functions), [What Are Neural Networks?](/topics/deep-learning/neural-networks), [Input, Hidden, and Output Layers](/topics/deep-learning/layers).

## Summary

- A neuron computes: weighted sum of inputs, plus bias, then an activation.
- Weights say how much each input matters; the bias shifts the threshold.
- One neuron is simple; many together form powerful networks.
- The weights and bias are what get learned during training.
