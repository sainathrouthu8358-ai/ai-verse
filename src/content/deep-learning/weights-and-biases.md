---
description: Understand weights and biases, the adjustable numbers a neural network learns during training, with a hands-on example.
difficulty: beginner
keywords: weights, biases, parameters, training, learning, initialization, gradient descent
related: deep-learning/artificial-neurons, deep-learning/neural-network-architecture, deep-learning/forward-propagation, deep-learning/neural-networks
---

## Introduction

When people say a neural network "learned" something, what actually changed? Not the code, and not the structure. What changed are two kinds of numbers: **weights** and **biases**. Everything a trained network knows is stored in them.

An analogy for a web developer: the architecture is your site template, and the weights and biases are the settings in the admin panel. The template stays the same, but the settings decide how it behaves.

## Simple Definition

> A **weight** controls how strongly one input influences a neuron. A **bias** is an extra number that shifts the neuron's output up or down regardless of the inputs. Together they are the network's **parameters**.

## Why Is It Important?

Training is nothing more than finding good values for weights and biases. A network with random weights is useless; the same network with well-tuned weights can recognize faces. Model files you download, such as "7 billion parameter" language models, are mostly just giant lists of these numbers.

## How Does It Work?

For one neuron: **output = activation( w1*x1 + w2*x2 + ... + b )**

### Weights: how much does each input matter?

- A **large positive** weight: this input strongly encourages the neuron to fire.
- A **weight near zero**: the input is mostly ignored.
- A **negative** weight: the input discourages firing.

Example: a neuron judging whether an email is spam gets two inputs, "number of links" (x1 = 5) and "sender is known" (x2 = 1). With weights 0.6 and -2.0, the sum is 5 x 0.6 + 1 x -2.0 = 1.0. The known sender cancels part of the link suspicion.

### Bias: how easily does it fire?

The bias shifts the result. Continuing: with a bias of -2, the total becomes 1.0 - 2 = -1.0, so the neuron is less likely to flag spam. A bias lets a neuron fire even when all inputs are zero (positive bias) or stay quiet until the evidence is strong (negative bias). In graph terms, weights change the **slope** of the decision, and the bias moves its **position**, like `m` and `c` in `y = mx + c`.

```mermaid
%% title: Spam neuron: weights then bias
flowchart TD
    L["Links: 5 x weight 0.6 = 3.0"]:::client --> S["Sum of weighted inputs: 1.0"]:::service
    K["Known sender: 1 x weight -2.0 = -2.0"]:::client --> S
    S --> B["Add bias -2: total -1.0"]:::service
    B --> R(["Less likely to flag spam"]):::ok
```

### How they are learned

```flow
title: How parameters improve
Start with small random values -> Predict -> Measure the error -> Nudge weights and biases to reduce it -> Repeat
```

The nudge direction comes from an algorithm called **backpropagation** combined with **gradient descent**, covered in later topics. For now: parameters start random and are adjusted a tiny amount after each batch of examples.

### Counting parameters

A layer with 100 inputs and 50 neurons has 100 x 50 = 5,000 weights plus 50 biases = **5,050 parameters**.

## Real-World Examples

- **Image model:** early-layer weights end up acting like edge detectors.
- **Language model:** billions of weights jointly store grammar, facts and style.
- **Pretrained model download:** the file is essentially the saved weights and biases.
- **Fine-tuning:** adjusting existing weights slightly for your own data.

## Practical Applications

- Save and load trained weights to reuse a model without retraining.
- Compare model sizes by parameter count to estimate memory and speed.
- Freeze (stop updating) some weights when fine-tuning a pretrained network.

## Code Examples

A single weight and bias learn the rule y = 2x + 1 from four examples, using a simple gradient descent loop.

```python
xs = [1, 2, 3, 4]
ys = [3, 5, 7, 9]          # true rule: y = 2x + 1

w, b = 0.0, 0.0            # start with no knowledge
lr = 0.05                  # learning rate: size of each nudge

for step in range(1000):
    dw = db = 0.0
    for x, y in zip(xs, ys):
        error = (w * x + b) - y        # prediction minus truth
        dw += 2 * error * x / len(xs)  # how the error changes with w
        db += 2 * error / len(xs)      # how the error changes with b
    w -= lr * dw                       # nudge each parameter downhill
    b -= lr * db

print(round(w, 2), round(b, 2))        # about 2.0 and 1.0
```

Step by step: begin at zero, compute the prediction error, work out in which direction each parameter should move, take a small step, and repeat. After many rounds `w` and `b` settle near 2 and 1. A neural network does the same thing, just for millions of parameters at once.

## Related Terminology

- **Parameters:** all weights and biases.
- **Hyperparameters:** settings you choose, like learning rate; not learned.
- **Initialization:** the starting values, usually small random numbers.
- **Learning rate:** how big each nudge is.
- **Checkpoint:** a saved copy of the parameters.

## Common Mistakes / Limitations

- **Initializing all weights to the same value.** Neurons then learn identical things; random starting values break the symmetry.
- **Confusing parameters with hyperparameters.**
- **Reading meaning into single weights.** Individual weights are rarely interpretable.
- **A learning rate that is too large,** which makes training bounce or diverge.
- **Forgetting that weights reflect their training data,** including its biases.

## Related Topics

[Artificial Neurons](/topics/deep-learning/artificial-neurons), [Neural Network Architecture](/topics/deep-learning/neural-network-architecture), [Forward Propagation](/topics/deep-learning/forward-propagation), [What Are Neural Networks?](/topics/deep-learning/neural-networks).

## Summary

- Weights set how much each input matters; biases shift how easily a neuron fires.
- Together they are the parameters, and they hold everything the network knows.
- Training starts from random values and nudges them to reduce error.
- Parameter count is a handy measure of a model's size.
