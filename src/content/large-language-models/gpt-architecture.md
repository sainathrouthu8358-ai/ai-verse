---
description: Understand the decoder-only transformer design behind GPT-style models, why it generates text one token at a time, and how it differs from other architectures.
difficulty: intermediate
keywords: GPT, decoder-only, causal mask, autoregressive, generative pretrained transformer, KV cache
related: large-language-models/transformer-architecture, large-language-models/encoder-decoder, large-language-models/self-attention, large-language-models/llm-inference
---

## Introduction

"GPT" stands for **Generative Pre-trained Transformer**. It began as the name of a specific model family, but the design it popularized, a stack of transformer blocks that only predicts the next token, now underlies most chat-style LLMs, including many that are not from OpenAI. This article explains that design.

## Simple Definition

> A GPT-style model is a **decoder-only transformer**: a stack of identical blocks that reads tokens left to right and predicts the next one, never looking at tokens that come later.

## Why Is It Important?

Decoder-only models handle many tasks with one simple recipe: put everything (instructions, examples, question) into the prompt and let the model continue it. This simplicity makes them easy to train at huge scale and easy for developers to use through a single text-in, text-out API.

## How Does It Work?

```mermaid
%% title: A GPT-style decoder-only model
flowchart TD
    T(["Input tokens"]):::client --> E["Token embeddings plus positions"]:::ai
    E --> subgraph1
    subgraph subgraph1["One block, repeated dozens of times"]
        direction TB
        A1["Masked self-attention: look only at earlier tokens"]:::ai --> N1["Add input back and normalize"]:::service
        N1 --> F1["Feed-forward network"]:::ai
        F1 --> N2["Add input back and normalize"]:::service
    end
    subgraph1 --> FV["Final vector for the last token"]:::ai
    FV --> P["Next-token probabilities"]:::ai
    P --> S(["Sample a token, append it, repeat"]):::ok
```

### Generative

It produces new text by predicting one token at a time, feeding each result back in. This is called **autoregressive** generation.

### Pre-trained

It first learns from a vast amount of general text before any specialization. See [Pretraining vs Fine-Tuning](/topics/large-language-models/pretraining-vs-fine-tuning).

### Transformer, decoder-only

Each block has two main parts:

1. **Masked self-attention.** Every token looks at earlier tokens to gather context. The **causal mask** blocks looking forward, because during generation future tokens do not exist yet. Training uses the same rule so training matches real use. See [Self-Attention](/topics/large-language-models/self-attention).
2. **Feed-forward network.** A small neural network processes each token's updated representation, storing and applying learned knowledge.

Around these sit **residual connections** (adding the input back to the output so information is not lost) and **normalization** (keeping numbers in a stable range). Dozens of such blocks are stacked; more blocks and wider layers mean more [parameters](/topics/large-language-models/parameters-and-model-size).

### Why training is efficient

Because of the mask, the model can learn from every position in a text at once. For a sentence of 100 tokens, it practices 100 predictions in one pass, each with only the earlier tokens visible.

### Why generation can be fast: the KV cache

When generating, earlier tokens' attention data (called **keys and values**) does not change. Servers store it in a **KV cache** so each new token only needs fresh work for itself. This is a major reason long conversations stay usable, though the cache uses memory that grows with context length. See [LLM Inference](/topics/large-language-models/llm-inference).

## Real-World Examples

- **Chat assistants.** Your conversation is one long prompt the model continues.
- **Code completion.** Code before the cursor is the prompt.
- **Product description generator.** A template plus product details form the prompt.

## Practical Applications

- Use one model for many tasks by changing the prompt.
- Put examples in the prompt (few-shot) instead of retraining.
- Use system instructions to set behavior; the model sees them as the start of the text.

## Related Terminology

| Term | Meaning |
|---|---|
| Decoder-only | Only the text-generating half of the original transformer |
| Causal mask | Rule preventing tokens from seeing later tokens |
| Autoregressive | Output feeds back as input |
| Residual connection | Shortcut adding a layer's input to its output |
| KV cache | Stored attention data that speeds up generation |

## Common Mistakes/Limitations

- **Assuming GPT means only OpenAI.** It is now a general design pattern, though names and details differ by provider.
- **Expecting it to revise earlier words.** It cannot go back and edit tokens it already produced.
- **Believing newer designs are identical.** Modern models add many refinements; check provider documentation rather than assuming exact internals.
- **Left-to-right bias.** Tasks needing full two-way reading are sometimes handled better by encoder models (see [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder)).

## Related Topics

- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder)
- [Self-Attention](/topics/large-language-models/self-attention)
- [Pretraining vs Fine-Tuning](/topics/large-language-models/pretraining-vs-fine-tuning)

## Summary

GPT-style models are decoder-only transformers that predict the next token using masked self-attention. The mask matches how text is generated, makes training efficient, and lets a single text-continuation skill be steered by prompts to do many different jobs.
