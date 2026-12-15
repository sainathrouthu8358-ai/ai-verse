---
description: A plain-English introduction to neural networks, the brain-inspired model at the heart of modern AI, with a tiny worked example.
difficulty: beginner
keywords: neural network, neurons, layers, weights, training, brain-inspired, deep learning
related: deep-learning/artificial-neurons, deep-learning/neural-network-architecture, deep-learning/layers, deep-learning/weights-and-biases
---

## Introduction

A **neural network** is a program made of many tiny calculators wired together. Each calculator does something trivial, but when thousands or millions of them cooperate, the whole can recognize faces, translate languages and write text.

It is called "neural" because the idea was loosely inspired by the brain, where neurons pass signals to each other. The inspiration is only loose: an artificial neural network is really **a big mathematical function with adjustable settings**, not a simulated brain.

## Simple Definition

> A **neural network** is a function built from layers of simple units (**neurons**) that turns inputs into outputs, and whose internal numbers are **learned from examples** rather than programmed.

Think of a huge mixing desk with thousands of dials. Training is the process of turning the dials until the output sounds right.

## Why Is It Important?

Neural networks are the engine of deep learning. They can learn patterns that are too complicated to write as rules, such as "what makes a photo contain a cat". They are also **general**: the same basic machinery handles images, sound and text, just with different arrangements.

## How Does It Work?

```flow
title: Data flowing through a network
Input (numbers) -> Hidden layer 1 -> Hidden layer 2 -> Output (prediction)
```

```mermaid
%% title: A network predicting and learning
flowchart TD
    A(["Input as numbers"]):::client --> B["Hidden layer 1<br/>weights, bias, activation"]:::ai
    B --> C["Hidden layer 2<br/>more abstract features"]:::ai
    C --> D["Output layer<br/>the answer"]:::ai
    D --> E["Compare answer<br/>with the truth"]:::service
    E -- "Training: nudge weights and biases" --> B
```

1. **Turn the input into numbers.** An image becomes pixel brightness values; a word becomes a list of numbers.
2. **Each neuron mixes its inputs.** It multiplies each by a **weight** (how important it is), adds them up, adds a **bias** (a nudge), then applies an **activation function** (a simple squashing rule).
3. **Pass the results to the next layer.** Layers repeat this, building more abstract features.
4. **The output layer gives the answer**, for example "92% cat".
5. **Learn from mistakes.** During training the network compares its answer to the truth and nudges weights and biases to do better next time.

### A tiny numeric example

Suppose a one-neuron network decides whether to carry an umbrella. Inputs: cloudiness (0 to 1) = 0.8, and "forecast says rain" (0 or 1) = 1. Weights: 2.0 for cloudiness, 3.0 for forecast. Bias: -2.5.

Sum = 0.8 x 2.0 + 1 x 3.0 - 2.5 = 1.6 + 3.0 - 2.5 = **2.1**.

A positive result leans toward "yes, take it". Learning means finding weights and bias values that make such decisions correct across many past days.

## Real-World Examples

- **Photo apps:** grouping pictures by person.
- **Voice assistants:** turning sound into text.
- **Spam and fraud filters:** spotting suspicious patterns.
- **Text tools:** autocomplete, translation, chatbots.

## Practical Applications

You rarely build networks from scratch. Typical developer uses are calling a hosted model, running a pretrained network (for image classification or embeddings) or fine-tuning one on your own data. Knowing the basics helps you pick the right model and understand its limits.

## Code Examples

A complete two-layer network written in plain NumPy that makes one prediction. Weights here are made up, not trained.

```python
import numpy as np

x = np.array([0.8, 1.0])             # inputs: cloudiness, forecast

W1 = np.array([[2.0, -1.0],          # weights: 2 inputs -> 2 hidden neurons
               [3.0,  1.5]])
b1 = np.array([-2.5, 0.5])           # one bias per hidden neuron
W2 = np.array([1.0, 1.0])            # weights: 2 hidden -> 1 output
b2 = -1.0

hidden = np.maximum(0, x @ W1 + b1)  # multiply, add bias, apply ReLU
output = 1 / (1 + np.exp(-(hidden @ W2 + b2)))   # sigmoid -> probability

print("Chance of rain:", round(float(output), 3))
```

Step by step: `x @ W1` multiplies inputs by weights; `+ b1` adds biases; `np.maximum(0, ...)` is the ReLU activation (negative becomes zero); the final sigmoid squashes the result to a value between 0 and 1.

## Related Terminology

- **Neuron / unit:** one small calculator in the network.
- **Layer:** a group of neurons at the same stage.
- **Weights and biases:** the learned numbers.
- **Parameters:** all weights and biases together.
- **Training:** adjusting parameters using examples.

## Common Mistakes / Limitations

- Thinking networks "think" like brains. They do statistics on numbers.
- Believing more neurons always means smarter. Too many can memorize the training data.
- Expecting explanations. A network cannot easily say why it decided something.
- Feeding unscaled or messy data, which makes learning difficult.

## Related Topics

[Artificial Neurons](/topics/deep-learning/artificial-neurons), [Neural Network Architecture](/topics/deep-learning/neural-network-architecture), [Input, Hidden, and Output Layers](/topics/deep-learning/layers), [Weights and Biases](/topics/deep-learning/weights-and-biases).

## Summary

- A neural network is layers of simple units with adjustable numbers.
- Each neuron weighs its inputs, adds a bias and applies an activation function.
- Learning means tuning weights and biases from examples.
- It is inspired by the brain but is really a mathematical function.
