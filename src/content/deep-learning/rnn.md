---
description: See how recurrent neural networks keep a memory of earlier inputs to handle sequences like text and time series, and why they struggle with long ones.
difficulty: intermediate
keywords: RNN, recurrent, sequence, hidden state, time series, vanishing gradient, text, PyTorch
related: deep-learning/lstm, deep-learning/backpropagation, deep-learning/cnn, deep-learning/neural-networks
---

## Introduction

Read this sentence: "The clouds were dark, so I took my ___." You guess "umbrella" because you remembered the earlier words. A standard neural network sees each input in isolation and has no such memory. A **Recurrent Neural Network (RNN)** adds one: it reads a sequence one item at a time while carrying a summary of what it has seen so far.

## Simple Definition

> An **RNN** is a neural network that processes sequences step by step, feeding its own output from the previous step back in as extra input. This carried-over summary is called the **hidden state**.

## Why Is It Important?

Lots of data is ordered: sentences, speech, stock prices, sensor readings, music. Order carries meaning ("dog bites man" is not "man bites dog"), and sequences have varying lengths. RNNs were the first widely successful neural approach for this and shaped early machine translation, speech recognition and text generation.

## How Does It Work?

```mermaid
%% title: An RNN unrolled over three time steps
flowchart TD
    W1(["Word 1"]):::client --> C1["Cell<br/>same weights"]:::ai
    C1 -- "state 1" --> C2["Cell<br/>same weights"]:::ai
    W2(["Word 2"]):::client --> C2
    C2 -- "state 2" --> C3["Cell<br/>same weights"]:::ai
    W3(["Word 3"]):::client --> C3
    C3 -- "state 3" --> P(["Prediction"]):::ok
```

It is one small network reused at every step. At each step `t`:

`new_state = tanh(W_input x input_t + W_state x old_state + bias)`

(`tanh` is an [activation function](/topics/deep-learning/activation-functions) squeezing values between -1 and 1.) The same weights are applied at every position, and the state is the network's memory.

### Tiny example

To predict the next word after "I love ice", the RNN reads "I", updates its state, reads "love", updates again, reads "ice", and its final state (which encodes all three words) is used to predict "cream".

### Training: backpropagation through time

Training unrolls the loop into a long chain and runs [backpropagation](/topics/deep-learning/backpropagation) through it, called **backpropagation through time (BPTT)**.

### The big weakness: fading memory

Gradients are multiplied at each step going backwards. Over many steps they shrink toward zero (**vanishing gradient**), so the network struggles to learn links between words far apart. A plain RNN may handle 10 to 20 steps but forget the start of a long paragraph. This led to [LSTM](/topics/deep-learning/lstm) and GRU variants.

### Input/output patterns

| Pattern | Example |
|---|---|
| Many to one | Sentiment of a review |
| One to many | Image to caption |
| Many to many | Translation, speech to text |

## Real-World Examples

- Early Google Translate and voice assistants used RNN-family models.
- Predictive keyboards suggesting the next word.
- Forecasting electricity demand from past readings.
- Generating music note by note.

## Practical Applications

Time-series forecasting, simple text classification and sensor or anomaly analysis on modest-size data. For language tasks, **transformers** have largely replaced RNNs and LSTMs because they handle long contexts better and train in parallel, whereas RNNs must process steps one after another. RNNs still appear in small, low-latency or on-device models and are a great way to learn how sequence models work.

## Code Examples

A PyTorch RNN that reads a sequence and predicts one value.

```python
import torch
from torch import nn

class SeqModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.rnn = nn.RNN(input_size=1, hidden_size=16, batch_first=True)
        self.out = nn.Linear(16, 1)

    def forward(self, x):                # x: (batch, steps, 1)
        outputs, last_state = self.rnn(x)
        return self.out(last_state[-1])  # predict from final memory

model = SeqModel()
seq = torch.tensor([[[1.0], [2.0], [3.0], [4.0]]])  # one sequence, 4 steps
print(model(seq).shape)                              # torch.Size([1, 1])
```

Step by step: `nn.RNN` loops over the 4 steps internally, producing a hidden state of 16 numbers at each. We take the final state, which summarizes the whole sequence, and a linear layer converts it to one predicted number. Training would add a [loss function](/topics/deep-learning/loss-functions) and optimizer as usual.

## Related Terminology

- **Hidden state:** the network's running memory.
- **Time step:** one position in the sequence.
- **GRU:** a simpler gated variant related to LSTM.
- **Bidirectional RNN:** reads the sequence forwards and backwards.
- **Seq2seq:** an encoder RNN plus a decoder RNN, used for translation.

## Common Mistakes and Limitations

- Expecting a plain RNN to remember long-range context; use LSTM or GRU, or a transformer.
- Exploding gradients, often fixed with **gradient clipping** (capping gradient size).
- Slow training, since steps cannot run in parallel.
- Feeding sequences of different lengths without padding or packing.
- Using an RNN where a simple model on engineered features would do.

## Related Topics

- [Long Short-Term Memory (LSTM)](/topics/deep-learning/lstm)
- [Backpropagation](/topics/deep-learning/backpropagation)
- [Convolutional Neural Networks (CNN)](/topics/deep-learning/cnn)
- [What Are Neural Networks?](/topics/deep-learning/neural-networks)

## Summary

An RNN reads sequences one step at a time, carrying a hidden state as memory. It suits ordered data but forgets over long distances because of vanishing gradients. LSTMs patched this, and transformers have since taken over most language work, but RNNs remain the clearest introduction to sequence modelling.
