---
description: The 2017 transformer design replaced RNNs and powers nearly every modern LLM. Learn its parts - embeddings, attention, feed-forward layers - and why it scales so well.
difficulty: intermediate
keywords: transformer, attention is all you need, RNN, parallelism, multi-head attention, positional encoding, feed-forward
related: large-language-models/attention-mechanism, large-language-models/self-attention, large-language-models/encoder-decoder, large-language-models/gpt-architecture
---

## Introduction

Before 2017, language models mostly used **recurrent neural networks (RNNs)**, which read text one word at a time and passed a running memory forward. They were slow to train and tended to forget the beginning of long sentences. In 2017 researchers at Google published a paper titled "Attention Is All You Need" proposing the **transformer**, and the field changed. Almost every major LLM today is a transformer or a close relative.

## Simple Definition

> A **transformer** is a neural network design that processes all tokens of a text at the same time, using **attention** to let each token gather information from the others.

## Why Is It Important?

| | RNN | Transformer |
|---|---|---|
| Processing | One token after another | All tokens in parallel |
| Training speed | Slow, hard to parallelize | Fast on GPUs |
| Long-range links | Weak, memory fades | Direct token-to-token connections |
| Scaling | Hard | Improves steadily with size and data |

Parallelism lets people train on enormous text collections using many GPUs. Direct connections between distant words let the model link "it" in the last sentence to "the printer" in the first. Together these made today's large models practical.

## How Does It Work?

```flow
title: Inside a transformer block
Input vectors -> Attention (tokens share information) -> Add and normalize -> Feed-forward network (each token refined) -> Add and normalize -> Output vectors
```

### Building blocks

1. **Embeddings.** Tokens become number lists capturing meaning.
2. **Positional information.** Since all tokens are processed at once, the model needs a separate signal for word order, otherwise "dog bites man" and "man bites dog" look the same. Different models encode position in different ways.
3. **Attention.** Each token scores how relevant every other token is and blends their information accordingly. See [Attention Mechanism](/topics/large-language-models/attention-mechanism) and [Self-Attention](/topics/large-language-models/self-attention).
4. **Multi-head attention.** Several attention operations run side by side, each free to focus on a different relationship, such as grammar, reference or topic.
5. **Feed-forward network.** A small neural network applied to each token separately; much of the model's stored knowledge lives here.
6. **Residual connections and normalization.** Shortcuts and rescaling that keep very deep networks trainable.

One such block is repeated dozens of times. Early layers tend to capture simple patterns; later ones capture more abstract meaning, though this is a tendency rather than a strict rule.

Stacked together, the whole model looks like this:

```mermaid
%% title: The transformer stack
flowchart TD
    I(["Input tokens"]):::client --> E["Embeddings plus positional information"]:::ai
    E --> subgraph1
    subgraph subgraph1["One block, repeated N times"]
        direction TB
        A["Multi-head self-attention"]:::ai --> N1["Add and normalize"]:::service
        N1 --> F["Feed-forward network"]:::ai
        F --> N2["Add and normalize"]:::service
    end
    subgraph1 --> O["Output head: next-token scores"]:::ai
```

### Variants

The original transformer had two halves, an encoder and a decoder. Later models used one or both: see [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder) and [GPT Architecture](/topics/large-language-models/gpt-architecture).

## Real-World Examples

- **Chat models** for support and assistants.
- **Search ranking and embeddings** for semantic site search.
- **Translation** services, the task the original paper targeted.
- **Image and audio models**, which also use transformer ideas beyond text.

## Practical Applications

You rarely build a transformer yourself, but the design explains practical limits. Attention compares tokens with each other, so cost grows quickly with prompt length, which is one reason context windows have limits and long prompts cost more (see [Context Window](/topics/large-language-models/context-window)). Parallel reading of prompts also explains why input is processed faster than output is generated.

## Related Terminology

| Term | Meaning |
|---|---|
| Layer / block | One repeated unit of attention plus feed-forward |
| Head | One attention operation among several in parallel |
| Positional encoding | Signal that tells the model token order |
| Hidden size | Width of the vectors inside the model |
| Residual connection | Shortcut that preserves earlier information |

## Common Mistakes/Limitations

- **Thinking "attention" means human-like focus.** It is a weighted averaging calculation.
- **Assuming unlimited context.** Standard attention gets expensive for long inputs; providers use optimizations, but limits remain.
- **Expecting transformers to remember between chats.** The model has no memory beyond the text you send it.
- **Memorizing exact layer counts.** Sizes vary and change; consult model documentation.

## Related Topics

- [Attention Mechanism](/topics/large-language-models/attention-mechanism)
- [Self-Attention](/topics/large-language-models/self-attention)
- [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder)
- [GPT Architecture](/topics/large-language-models/gpt-architecture)

## Summary

The transformer replaced sequential RNNs with parallel processing and attention. Stacked blocks of attention and feed-forward layers, plus position signals and stabilizing tricks, scale well with data and hardware, which is why nearly every modern LLM is built on it.
