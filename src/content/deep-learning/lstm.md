---
description: Learn how LSTM networks use gates to decide what to remember and forget, fixing the short memory of plain RNNs.
difficulty: advanced
keywords: LSTM, gates, cell state, forget gate, vanishing gradient, GRU, sequence, Keras
related: deep-learning/rnn, deep-learning/backpropagation, deep-learning/activation-functions, deep-learning/cnn
---

## Introduction

When you read a mystery novel, you keep the important clues in mind (the butler was seen near the library) and let trivia fade (what colour the curtains were). A plain [RNN](/topics/deep-learning/rnn) cannot be that selective: its memory gets overwritten at every step. The **Long Short-Term Memory (LSTM)** network, introduced by Hochreiter and Schmidhuber in 1997, adds controls that let it choose what to keep, what to discard and what to reveal.

## Simple Definition

> An **LSTM** is a type of RNN with a separate memory lane (the **cell state**) and three learnable **gates** that regulate what information is forgotten, stored and output at each step.

A **gate** is a small layer that outputs numbers between 0 (block everything) and 1 (let everything through), using the sigmoid [activation function](/topics/deep-learning/activation-functions). It acts like a volume knob on information.

## Why Is It Important?

Plain RNNs suffer from the vanishing gradient problem and forget things from far back. The LSTM's cell state works like a conveyor belt running through time with only small, controlled changes, so gradients can flow back across hundreds of steps without fading. For years LSTMs were the state of the art in speech recognition, handwriting recognition and machine translation.

## How Does It Work?

```mermaid
%% title: Inside one LSTM step
flowchart TD
    IN["Previous hidden state<br/>and new input"]:::client --> FG["Forget gate<br/>erase"]:::ai
    IN --> IG["Input gate and<br/>candidate content"]:::ai
    IN --> OG["Output gate<br/>expose"]:::ai
    CP[("Previous cell state")]:::store --> ERASE["Scale old memory<br/>by forget"]:::service
    FG --> ERASE
    IG --> NEW["Scale new content<br/>by input"]:::service
    ERASE --> ADD["Add together"]:::service
    NEW --> ADD
    ADD --> CN[("Updated cell state")]:::store
    CN -- "to next step" --> NX(["Next time step"]):::neutral
    CN --> TH["Squash with tanh"]:::service
    TH --> OUTM["Multiply by output gate"]:::service
    OG --> OUTM
    OUTM --> HS(["New hidden state"]):::ok
```

At each step the LSTM receives the new input and its previous hidden state, and three gates act:

| Gate | Question it answers | Effect |
|---|---|---|
| **Forget gate** | What old memory is no longer useful? | Scales the cell state down |
| **Input gate** | What new information is worth storing? | Decides how much new content is added |
| **Output gate** | What part of memory should I expose now? | Produces the hidden state |

### Example

Reading "Maria grew up in France ... she speaks fluent ___":

- On seeing "Maria", the input gate stores "subject is female, named Maria".
- On "France", it stores "country: France".
- Filler words barely change memory, because the input gate stays near 0.
- When the new subject appears later, the forget gate clears the old one.
- At the blank, the output gate surfaces "France", suggesting "French".

The gate settings are not hand-coded. They are learned through [backpropagation](/topics/deep-learning/backpropagation) (through time), just like every other weight.

### GRU, the lighter cousin

The **Gated Recurrent Unit (GRU)** merges gates to use fewer parameters. It trains faster and performs similarly on many tasks.

## Real-World Examples

- **Speech recognition** in earlier voice assistants.
- **Neural machine translation** before transformers.
- **Handwriting recognition** and predictive text.
- **Time-series forecasting:** energy usage, stock-like data, equipment sensors.
- **Anomaly detection** in logs or heartbeats.

## Practical Applications

LSTMs remain a sensible choice for moderate-size time-series and sensor data, on-device models and teaching. For language, **transformers** have largely replaced LSTMs because they capture long-range relations directly and train in parallel; large language models are transformer-based, not LSTM-based.

## Code Examples

A Keras LSTM that predicts the next value of a simple sine wave.

```python
import numpy as np
from tensorflow import keras
from tensorflow.keras import layers

# Build data: windows of 20 values, target is the next value
t = np.linspace(0, 100, 1000)
wave = np.sin(t)
X = np.array([wave[i:i+20] for i in range(980)])[..., None]  # (980, 20, 1)
y = wave[20:1000]

model = keras.Sequential([
    layers.Input(shape=(20, 1)),
    layers.LSTM(32),            # 32 memory units
    layers.Dense(1),            # predict the next number
])
model.compile(optimizer="adam", loss="mse")
model.fit(X, y, epochs=5, batch_size=32, verbose=0)

print(model.predict(X[:1]), y[0])   # prediction should be close to the target
```

Step by step: we slice the wave into 20-step windows, each labelled with the value that follows. The `LSTM(32)` layer reads each window and returns its final hidden state (32 numbers); `Dense(1)` converts that to a prediction. We train with mean squared error (see [loss functions](/topics/deep-learning/loss-functions)).

## Related Terminology

- **Cell state:** the long-term memory lane.
- **Hidden state:** the short-term output passed to the next step and layer.
- **Sigmoid / tanh:** the squashing functions used inside gates.
- **Bidirectional LSTM:** reads a sequence in both directions.
- **Gradient clipping:** limiting gradient size to prevent instability.

## Common Mistakes and Limitations

- Assuming LSTMs remember forever: very long contexts (thousands of tokens) are still hard.
- Still slow: steps must run sequentially, unlike transformers.
- More parameters than a plain RNN, so they can overfit small datasets.
- Forgetting to scale numeric time-series inputs.
- Picking an LSTM for language problems where a pretrained transformer would do far better.

## Related Topics

- [Recurrent Neural Networks (RNN)](/topics/deep-learning/rnn)
- [Backpropagation](/topics/deep-learning/backpropagation)
- [Activation Functions](/topics/deep-learning/activation-functions)
- [Convolutional Neural Networks (CNN)](/topics/deep-learning/cnn)

## Summary

An LSTM is an RNN with a protected memory lane and three gates (forget, input, output) that learn what to keep and what to drop. This solves most of the vanishing-gradient trouble of plain RNNs and made long sequences workable. Transformers now dominate language tasks, but LSTMs remain useful and are an elegant idea worth understanding.
