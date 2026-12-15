---
description: Understand epochs, batches, batch size and iterations, the vocabulary for how training data is fed to a neural network.
difficulty: intermediate
keywords: epoch, batch, batch size, iteration, mini-batch, shuffling, early stopping, training loop
related: deep-learning/gradient-descent, deep-learning/loss-functions, machine-learning/overfitting-and-underfitting, machine-learning/training-and-testing-data
---

## Introduction

Suppose you are studying for an exam with a 1,000-page textbook. You would not read it once and stop, and you would not try to hold all 1,000 pages in your head at once either. You read it in chapters, and then read it again several times. Neural network training works the same way, and it has its own vocabulary for this: **epochs**, **batches** and **iterations**.

## Simple Definition

> - An **epoch** is one complete pass through the entire training dataset.
> - A **batch** is a small group of examples processed together before the weights are updated.
> - An **iteration** is one weight update, which processes one batch.

## Why Is It Important?

These settings, called **hyperparameters** (choices you make rather than values the network learns), strongly affect training speed, memory use and final quality.

- Too few epochs and the model is [underfit](/topics/machine-learning/overfitting-and-underfitting): it has not learned enough.
- Too many and it memorizes the training data (overfits).
- Batch size decides whether training fits in your GPU memory and how smooth the learning is.

## How Does It Work?

```mermaid
%% title: Nested training loops: epochs and batches
flowchart TD
    S(["Start training"]):::client --> SH["Shuffle the data"]:::service
    SH --> B["Take the next batch"]:::service
    B --> F["Forward pass and loss"]:::service
    F --> U["Backprop and update<br/>(one iteration)"]:::service
    U --> M{"More batches<br/>in this epoch?"}
    M -- "Yes" --> B
    M -- "No: epoch finished" --> E{"More epochs?<br/>(or early stop)"}
    E -- "Yes: next epoch" --> SH
    E -- "No" --> D(["Training done"]):::ok
```

### The arithmetic

With 1,000 training examples and a batch size of 100:

- Batches per epoch = 1,000 / 100 = **10**
- Iterations per epoch = **10** (10 weight updates)
- Training for 5 epochs = 50 iterations in total

### Why not use all data at once?

Full-dataset updates need huge memory and are slow per step. Using one example at a time is fast per step but the gradient is noisy. **Mini-batches** (commonly 16, 32, 64, 128 or 256 examples) balance the two. See [gradient descent](/topics/deep-learning/gradient-descent) for the variants.

| Batch size | Pros | Cons |
|---|---|---|
| Small (8-32) | Less memory, noisy updates can help generalization | Slower per epoch, jumpy loss |
| Large (256+) | Efficient on GPUs, smooth gradients | Needs more memory, may generalize slightly worse without tuning |

### Shuffling

Data is typically **shuffled** before each epoch so batches differ every time. Otherwise, if your file is sorted (all cats then all dogs), each batch would be one-sided and learning would wobble.

### Knowing when to stop

Track the loss on a **validation set** (data kept aside from [training data](/topics/machine-learning/training-and-testing-data)). When validation loss stops improving while training loss keeps falling, the model is starting to overfit. **Early stopping** halts training at that point.

## Real-World Examples

- **Image classifier:** 50,000 photos, batch size 64, 20 epochs: about 782 iterations per epoch.
- **Fine-tuning a language model:** often only 1 to 3 epochs, because large models memorize quickly.
- **Tiny tabular model:** possibly hundreds of epochs because each pass is cheap.

## Practical Applications

Start with a batch size your GPU handles comfortably (for example 32), choose a generous number of epochs, and rely on early stopping and a validation set to cut training at the right moment. If you run out of memory, halve the batch size.

## Code Examples

A minimal PyTorch training loop showing all three ideas.

```python
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

X = torch.randn(1000, 4)                    # 1000 examples, 4 features
y = (X.sum(dim=1) > 0).float().unsqueeze(1) # simple yes/no label

loader = DataLoader(TensorDataset(X, y), batch_size=100, shuffle=True)

model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 1))
loss_fn = nn.BCEWithLogitsLoss()
opt = torch.optim.Adam(model.parameters(), lr=0.01)

for epoch in range(5):                      # 5 full passes
    for xb, yb in loader:                   # 10 batches per epoch
        loss = loss_fn(model(xb), yb)
        opt.zero_grad()
        loss.backward()
        opt.step()                          # one iteration
    print(f"epoch {epoch+1}, last batch loss {loss.item():.3f}")
```

Step by step: `DataLoader` slices the data into batches of 100 and reshuffles each epoch. The outer loop counts epochs; the inner loop runs 10 iterations, each doing a forward pass, loss, [backpropagation](/topics/deep-learning/backpropagation) (`loss.backward()`) and an update (`opt.step()`).

## Related Terminology

- **Hyperparameter:** a setting chosen before training, such as batch size or epoch count.
- **Steps:** another word for iterations.
- **Learning rate schedule:** gradually lowering the learning rate across epochs.
- **Checkpoint:** a saved copy of the model at some point in training.

## Common Mistakes and Limitations

- Confusing batch size with the number of batches.
- Forgetting to shuffle training data.
- Training for a fixed, large epoch count with no validation check.
- Shuffling or reusing the test set during training, which leaks information.
- Increasing batch size without adjusting the learning rate, which often needs to rise too.

## Related Topics

- [Gradient Descent](/topics/deep-learning/gradient-descent)
- [Loss Functions](/topics/deep-learning/loss-functions)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)
- [Training and Testing Data](/topics/machine-learning/training-and-testing-data)

## Summary

An epoch is one pass over all the data; a batch is the small chunk used for each weight update; an iteration is one such update. Mini-batches balance speed, memory and stability, shuffling keeps learning fair, and validation-based early stopping decides how many epochs are enough.
