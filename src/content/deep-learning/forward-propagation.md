---
description: Follow an input step by step through a neural network to see how forward propagation produces a prediction, with a fully worked numeric example.
difficulty: intermediate
keywords: forward propagation, forward pass, inference, matrix multiplication, prediction, NumPy, PyTorch
related: deep-learning/layers, deep-learning/weights-and-biases, deep-learning/activation-functions, deep-learning/neural-network-architecture
---

## Introduction

Forward propagation, also called the **forward pass**, is what a neural network does every time you ask it for an answer. Data goes in, flows layer by layer toward the output, and a prediction comes out. No learning happens in this step; it is simply calculation.

## Simple Definition

> **Forward propagation** is the process of passing an input through each layer of a network in order, computing every neuron's output from the previous layer, until the output layer yields a prediction.

## Why Is It Important?

- It **is** inference: every chatbot reply, photo tag or recommendation is a forward pass.
- It is half of **training**. Training repeats a forward pass (make a prediction) and then a backward pass (work out the error blame and adjust weights). You cannot measure error without first predicting.

## How Does It Work?

```flow
title: One forward pass
Input values -> Layer 1: weighted sum + bias, activation -> Layer 2: weighted sum + bias, activation -> Output prediction
```

For each layer: **output = activation( inputs x weights + bias )**, and that output becomes the next layer's input.

### Worked example

A tiny network: 2 inputs, 2 hidden neurons (ReLU), 1 output neuron (sigmoid). Input: x = (1, 2).

**Hidden neuron A:** weights (0.5, 1.0), bias 0.5.
Sum = 1 x 0.5 + 2 x 1.0 + 0.5 = 3.0. ReLU(3.0) = **3.0**.

**Hidden neuron B:** weights (-1.0, 0.5), bias -0.5.
Sum = 1 x -1.0 + 2 x 0.5 - 0.5 = -0.5. ReLU(-0.5) = **0**.

**Output neuron:** weights (0.4, 0.7), bias 0.1, inputs (3.0, 0).
Sum = 3.0 x 0.4 + 0 x 0.7 + 0.1 = 1.3. Sigmoid(1.3) = 1 / (1 + e^-1.3) = about **0.786**.

The network predicts roughly a 79% probability for "yes". Notice that neuron B contributed nothing because ReLU switched it off for this input.

```mermaid
%% title: Worked forward pass with x = (1, 2)
flowchart TD
    X(["Input x = (1, 2)"]):::client --> A["Hidden A<br/>sum 3.0, ReLU gives 3.0"]:::ai
    X --> B["Hidden B<br/>sum -0.5, ReLU gives 0"]:::ai
    A -- "3.0" --> O["Output neuron<br/>sum 1.3, sigmoid"]:::ai
    B -- "0 (switched off)" --> O
    O --> P(["Prediction about 0.786"]):::ok
```

### Using matrices

Real networks do many neurons at once. Stack each layer's weights into a matrix, and a whole layer becomes one matrix multiplication, which GPUs perform extremely fast. Inputs can also be batched, processing many examples simultaneously.

## Real-World Examples

- **Image classification:** pixels flow through layers to produce class probabilities.
- **Chatbots:** each generated token takes a forward pass through the model.
- **Voice assistants:** each audio chunk passes forward through the network.
- **Spam filters:** every incoming email triggers one forward pass.

## Practical Applications

When you deploy a model, you run only forward passes, which is cheaper than training. Speed (latency) and cost of a model in production are mostly the cost of its forward pass. Understanding it helps with debugging shape errors, since each layer's output size must match the next layer's expected input.

## Code Examples

The worked example in NumPy:

```python
import numpy as np

x = np.array([1.0, 2.0])

W1 = np.array([[0.5, -1.0],      # column 1 = neuron A, column 2 = neuron B
               [1.0,  0.5]])
b1 = np.array([0.5, -0.5])

W2 = np.array([0.4, 0.7])
b2 = 0.1

z1 = x @ W1 + b1                  # hidden weighted sums: [3.0, -0.5]
h  = np.maximum(0, z1)            # ReLU: [3.0, 0.0]
z2 = h @ W2 + b2                  # output sum: 1.3
y  = 1 / (1 + np.exp(-z2))        # sigmoid

print(z1, h, z2, round(float(y), 3))   # ... 0.786
```

Step by step: `x @ W1` performs both hidden neurons' multiplications in one go, `+ b1` adds their biases, `np.maximum` applies ReLU, and the same pattern repeats for the output layer. In PyTorch the equivalent is calling `model(x)`, which runs `forward` for you; wrap it in `torch.no_grad()` when you only want predictions.

## Related Terminology

- **Forward pass / inference:** computing a prediction.
- **Backward pass:** calculating how to adjust weights (backpropagation).
- **Batch:** several examples processed together.
- **Tensor:** a multi-dimensional array of numbers.
- **Latency:** how long a prediction takes.

## Common Mistakes / Limitations

- **Shape mismatches,** for example multiplying a 4-value input by weights expecting 5.
- **Forgetting to scale inputs** the same way as during training.
- **Confusing forward propagation with training.** A forward pass alone changes no weights.
- **Leaving training-only behavior on at prediction time** (such as dropout), which gives noisy results; use `model.eval()` in PyTorch.

## Related Topics

[Input, Hidden, and Output Layers](/topics/deep-learning/layers), [Weights and Biases](/topics/deep-learning/weights-and-biases), [Activation Functions](/topics/deep-learning/activation-functions), [Neural Network Architecture](/topics/deep-learning/neural-network-architecture).

## Summary

- Forward propagation moves an input through the layers to produce a prediction.
- Each layer computes: activation(inputs x weights + bias).
- It is both how trained models answer and the first half of each training step.
- It changes no weights; learning comes from the backward pass.
