---
description: Learn what input, hidden and output layers do in a neural network and how data flows from one to the next.
difficulty: beginner
keywords: input layer, hidden layer, output layer, dense layer, softmax, features, prediction
related: deep-learning/neural-network-architecture, deep-learning/forward-propagation, deep-learning/activation-functions, deep-learning/neural-networks
---

## Introduction

A neural network is organized into **layers**, like the stages of an assembly line. Raw material goes in at one end, passes through several workstations and a finished product comes out at the other. Every network has three kinds of layer: **input**, **hidden** and **output**.

## Simple Definition

> The **input layer** receives the data, the **hidden layers** transform it into useful features, and the **output layer** produces the final prediction.

## Why Is It Important?

Knowing which layer does what lets you read a model, size it correctly and understand why the last layer must match your task. For example, predicting a house price and classifying a photo need different output layers even if everything before them is similar.

## How Does It Work?

```flow
title: Data flow through the layers
Input layer (raw numbers) -> Hidden layers (learn features) -> Output layer (prediction)
```

### Input layer

It has **one slot per input value**. It does no calculation; it just hands the data to the first hidden layer. A 28x28 grayscale image has 784 pixels, so the input layer has 784 slots. A house with 3 properties (size, bedrooms, age) has 3 slots.

### Hidden layers

These are the "middle" layers. Each neuron combines the previous layer's outputs using weights, a bias and an activation function. They are called **hidden** because we do not directly see or set their values; the network works them out. Early hidden layers find simple patterns and later ones combine them into richer ones. A network with several hidden layers is what makes it "deep".

### Output layer

Its size and activation depend on the task:

| Task | Output neurons | Typical activation |
|---|---|---|
| Predict a number (price) | 1 | None (linear) |
| Yes/no decision | 1 | Sigmoid (0 to 1) |
| Pick one of many classes | One per class | Softmax (probabilities summing to 1) |

### Example: digit recognition

Input: 784 pixel values. Hidden layers: 128 then 64 neurons. Output: 10 neurons, one per digit 0 to 9, with softmax. If the output is `[0.01, 0.02, ..., 0.93, ...]` where the 93% sits at position 7, the network predicts "7".

The same network drawn layer by layer:

```mermaid
%% title: Digit recognition network, layer by layer
flowchart TD
    subgraph IN["Input layer"]
        I["784 pixel values"]:::client
    end
    subgraph HID["Hidden layers"]
        H1["128 neurons"]:::ai --> H2["64 neurons"]:::ai
    end
    subgraph OUT["Output layer"]
        O["10 neurons<br/>softmax"]:::ai
    end
    I -- "every pixel to every neuron" --> H1
    H2 --> O
    O --> R(["Highest probability wins<br/>for example digit 7"]):::ok
```

## Real-World Examples

- **Email spam:** input = numbers describing the email; output = one neuron giving spam probability.
- **Image tagging:** input = pixels; output = a neuron per label.
- **Price estimation:** input = property details; output = one number.

## Practical Applications

When building or fine-tuning a model, you typically keep the input and hidden layers and **replace the output layer** to fit your task, for instance swapping 1000 ImageNet classes for your own 5 product categories.

## Code Examples

Keras model for digit classification with comments for each layer role.

```python
from tensorflow import keras
from tensorflow.keras import layers

model = keras.Sequential([
    layers.Input(shape=(784,)),              # INPUT: 784 pixel values
    layers.Dense(128, activation="relu"),    # HIDDEN 1
    layers.Dense(64, activation="relu"),     # HIDDEN 2
    layers.Dense(10, activation="softmax"),  # OUTPUT: 10 probabilities
])

for layer in model.layers:
    print(layer.name, layer.output.shape)
```

Step by step: the `Input` declares how many numbers arrive. The two `Dense` hidden layers use ReLU, a common choice. The final layer has 10 neurons and softmax so the outputs read as probabilities. The loop prints each layer's output shape, such as `(None, 128)`, where `None` stands for the batch size.

## Related Terminology

- **Dense layer:** every neuron connects to all outputs of the previous layer.
- **Softmax:** turns raw scores into probabilities that sum to 1.
- **Logits:** raw output scores before softmax.
- **Features:** the measurable inputs, or the patterns hidden layers extract.
- **Depth:** number of hidden layers.

## Common Mistakes / Limitations

- **Wrong output size.** A 10-class problem needs 10 output neurons, not 1.
- **Wrong output activation,** such as softmax for a regression task.
- **Mismatched input shape** between your data and the input layer.
- **Assuming each hidden neuron has a human-readable meaning.** Most do not.
- **Adding hidden layers blindly.** More does not always mean better.

## Related Topics

[Neural Network Architecture](/topics/deep-learning/neural-network-architecture), [Forward Propagation](/topics/deep-learning/forward-propagation), [Activation Functions](/topics/deep-learning/activation-functions), [What Are Neural Networks?](/topics/deep-learning/neural-networks).

## Summary

- Input layer: receives data, one slot per value.
- Hidden layers: learn increasingly abstract features.
- Output layer: delivers the prediction, shaped for the task.
- Data flows from input through hidden layers to output.
