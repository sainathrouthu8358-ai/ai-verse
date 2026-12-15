---
description: Self-attention lets every token in a sequence look at every other token to build context-aware meaning. See the matrix view, causal masking and a tiny worked example.
difficulty: advanced
keywords: self-attention, scaled dot-product, causal mask, QKV, attention matrix, quadratic complexity, multi-head
related: large-language-models/attention-mechanism, large-language-models/transformer-architecture, large-language-models/gpt-architecture, large-language-models/encoder-decoder
---

## Introduction

[Attention Mechanism](/topics/large-language-models/attention-mechanism) introduced queries, keys and values. **Self-attention** is the special case where all three come from the same sequence, so a text attends to itself. It is the operation repeated in every layer of a transformer.

## Simple Definition

> In **self-attention**, each token in a sequence computes relevance scores against every token in that same sequence (including itself) and rebuilds its own vector as a weighted mix of theirs.

The word "bank" starts with one generic vector. After self-attention in a sentence about fishing, its vector is pulled toward "river" and "water"; in a sentence about loans, toward "account" and "interest". Same word, context-dependent meaning.

## Why Is It Important?

- **Contextual meaning.** Fixed word vectors cannot separate "bank" the shore from "bank" the institution; self-attention can.
- **Parallelism.** All positions are computed at once as matrix multiplications, ideal for GPUs.
- **Direct long-range links.** Any token reaches any other in one step.

## How Does It Work?

For a sequence of n tokens, stack their vectors into a matrix X. Learned weight matrices produce Q, K and V:

```
Q = X * Wq     K = X * Wk     V = X * Wv
scores  = Q * transpose(K) / sqrt(d)
weights = softmax(scores)        // each row sums to 1
output  = weights * V
```

`d` is the key vector size; dividing by its square root keeps scores from growing so large that softmax becomes extreme and learning stalls.

```mermaid
%% title: Shape of the self-attention computation
flowchart TD
    X(["n token vectors, stacked as X"]):::client --> P["Multiply by Wq, Wk, Wv"]:::ai
    P --> Q["Q matrix"]:::ai
    P --> K["K matrix"]:::ai
    P --> V["V matrix"]:::ai
    Q --> S["n x n score matrix<br/>Q times K transposed, divided by sqrt of d"]:::service
    K --> S
    S --> W["Softmax per row: weights sum to 1"]:::service
    W --> O["Multiply weights by V"]:::service
    V --> O
    O --> U(["n updated token vectors"]):::ok
```

### The n x n matrix

Row i holds how much token i attends to every token j. This grid is why compute and memory for attention grow with the square of the length, the root of context-length limits (see [Context Window](/topics/large-language-models/context-window)).

### Causal masking

In decoder models such as [GPT](/topics/large-language-models/gpt-architecture), scores for future positions are set to minus infinity before softmax, giving them zero weight. Row i then only sees tokens 1 to i. Encoder models skip the mask for two-way reading (see [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder)).

### Multi-head

The vectors are split across several heads, each doing the above with its own smaller Q, K, V; results are concatenated and mixed by one more matrix.

### Tiny worked example

Sentence: "cat sat". Suppose scores for "sat" against ["cat", "sat"] are [2.0, 1.0]. Softmax gives roughly [0.73, 0.27]. The new vector for "sat" is 0.73 of cat's value plus 0.27 of sat's value, so "sat" now carries information about who sat.

## Real-World Examples

- **Chatbot resolving "it" or "that one"** from earlier messages.
- **Code assistant** matching a function call to its definition.
- **Document extraction** linking a total at the bottom of an invoice to its label above.

## Practical Applications

Understanding the n x n cost helps you decide when to shorten prompts, trim chat history or use retrieval to send only relevant passages rather than whole documents. Providers also use optimized implementations and efficiency tricks, so check their documentation for actual limits and pricing.

## Related Terminology

| Term | Meaning |
|---|---|
| Scaled dot-product | Q times K-transposed divided by sqrt(d) |
| Causal mask | Hides future tokens |
| Quadratic complexity | Cost grows with length squared |
| Head dimension | Size of each head's vectors |
| KV cache | Saved K and V of past tokens during generation |

## Common Mistakes/Limitations

- **Confusing self- and cross-attention.** Cross-attention takes queries from one sequence and keys/values from another.
- **Forgetting position.** Self-attention alone ignores order; positional information must be added.
- **Assuming perfect recall.** Having access to all tokens does not guarantee the model uses them well.
- **Overlooking cost.** Long inputs strain memory and latency even with optimizations.

## Related Topics

- [Attention Mechanism](/topics/large-language-models/attention-mechanism)
- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [GPT Architecture](/topics/large-language-models/gpt-architecture)
- [LLM Inference](/topics/large-language-models/llm-inference)

## Summary

Self-attention rebuilds each token's vector from the whole sequence using Q, K and V, scaled scores and softmax weights. Causal masking adapts it for generation, multiple heads capture varied relations, and the n x n score matrix explains both its power and its cost.
