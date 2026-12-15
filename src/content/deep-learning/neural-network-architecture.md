---
description: Learn how layers, connections and sizes are arranged into a complete neural network, and how architecture choices affect what a model can do.
difficulty: intermediate
keywords: architecture, depth, width, dense layer, parameters, hyperparameters, CNN, RNN, transformer
related: deep-learning/layers, deep-learning/neural-networks, deep-learning/weights-and-biases, deep-learning/activation-functions
---

## Introduction

If a neuron is a brick, the **architecture** is the building plan. It decides how many layers there are, how big each is, how they connect and which activation functions they use. The same neurons arranged differently can specialize in photos, sentences or time series.

For a web developer, think of it like choosing a page structure before writing content: the design decides what is easy and what is hard.

## Simple Definition

> A **neural network architecture** is the blueprint of a network: its layers, the number of neurons in each, how they are connected and which operations they use.

It is fixed **before** training. Training then fills in the weights and biases.

## Why Is It Important?

Architecture determines three things:

- **Capacity:** how complex a pattern the network can represent.
- **Fit to the data:** images have spatial structure, text has order. Matching architecture to data makes learning far easier.
- **Cost:** more and bigger layers need more memory, data and time.

## How Does It Work?

A basic feed-forward network looks like this:

```flow
title: A small feed-forward architecture
Input layer (4 values) -> Hidden layer (8 neurons) -> Hidden layer (8 neurons) -> Output layer (3 classes)
```

Key design choices:

- **Depth:** the number of layers. Deeper networks build more abstract features.
- **Width:** neurons per layer. Wider layers hold more information at each stage.
- **Layer type:** the kind of computation a layer does.
- **Activation functions:** usually ReLU in hidden layers; the output activation depends on the task.
- **Connections:** in a **dense** (fully connected) layer every neuron connects to every neuron in the previous one.

### Counting parameters

For a dense layer: parameters = inputs x neurons + neurons (the biases). For the network above:

- 4 to 8: 4 x 8 + 8 = 40
- 8 to 8: 8 x 8 + 8 = 72
- 8 to 3: 8 x 3 + 3 = 27

Total: **139 parameters**. Real models have millions or billions, but the counting works the same way.

```mermaid
%% title: The example network with parameter counts
flowchart TD
    I["Input layer<br/>4 values"]:::client -- "4 x 8 + 8 = 40" --> H1["Hidden layer<br/>8 neurons"]:::ai
    H1 -- "8 x 8 + 8 = 72" --> H2["Hidden layer<br/>8 neurons"]:::ai
    H2 -- "8 x 3 + 3 = 27" --> O["Output layer<br/>3 classes"]:::ai
    O --> T(["Total: 139 parameters"]):::ok
```

### Common architecture families

| Family | Best for | Key idea |
|---|---|---|
| **Feed-forward (MLP)** | Tabular data, simple tasks | Dense layers in sequence |
| **Convolutional (CNN)** | Images | Small filters slide over the image |
| **Recurrent (RNN, LSTM)** | Sequences | A memory carried from step to step |
| **Transformer** | Language, and increasingly images | Attention lets every item look at all others |

## Real-World Examples

- A photo classifier uses a CNN with many convolution layers.
- Speech and text models historically used RNNs, now mostly transformers.
- Chatbots use very large transformers with billions of parameters.
- A small price-prediction model may need only an MLP with two hidden layers.

## Practical Applications

Most practitioners **reuse known architectures** (such as ResNet for images or BERT for text) instead of inventing new ones, then adapt the final layer to their task. When designing a simple network yourself, start small (one or two hidden layers), measure, and only grow if the model underfits.

## Code Examples

Defining and inspecting the 4-8-8-3 network in PyTorch:

```python
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(4, 8),   # input -> hidden 1
    nn.ReLU(),
    nn.Linear(8, 8),   # hidden 1 -> hidden 2
    nn.ReLU(),
    nn.Linear(8, 3),   # hidden 2 -> output (3 class scores)
)

total = sum(p.numel() for p in model.parameters())
print(model)
print("Total parameters:", total)   # 139
```

Step by step: each `nn.Linear(a, b)` is a dense layer from `a` inputs to `b` neurons. `nn.ReLU()` adds the activation between them. `numel()` counts the numbers in each parameter tensor, matching our hand calculation of 139.

## Related Terminology

- **Hyperparameter:** a setting you choose before training, such as layer count or width.
- **Dense / fully connected layer:** every neuron connects to all previous outputs.
- **Capacity:** how complex a function the network can express.
- **Pretrained architecture:** a published design, often with released weights.
- **Parameter:** a learned weight or bias.

## Common Mistakes / Limitations

- **Making the network too big for the data,** which leads to memorizing instead of learning.
- **Making it too small,** so it cannot capture the pattern (underfitting).
- **Using a dense network for images or long text** when a specialized architecture fits better.
- **Chasing architecture tweaks** when better data would help more.

## Related Topics

[Input, Hidden, and Output Layers](/topics/deep-learning/layers), [What Are Neural Networks?](/topics/deep-learning/neural-networks), [Weights and Biases](/topics/deep-learning/weights-and-biases), [Activation Functions](/topics/deep-learning/activation-functions).

## Summary

- Architecture is the network's blueprint: layers, sizes, connections and layer types.
- Depth and width control capacity and cost.
- Different families (MLP, CNN, RNN, transformer) suit different data.
- Start from a proven design and keep it as small as the task allows.
