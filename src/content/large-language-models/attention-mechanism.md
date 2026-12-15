---
description: How attention lets a model decide which words matter when processing each word, explained with intuition first, then queries, keys, values and weights.
difficulty: intermediate
keywords: attention, query, key, value, softmax, attention weights, multi-head attention, context
related: large-language-models/self-attention, large-language-models/transformer-architecture, large-language-models/encoder-decoder, large-language-models/context-window
---

## Introduction

Read this sentence: "The trophy didn't fit in the suitcase because it was too big." What does "it" refer to? You know it is the trophy, because you connect "it" with the right earlier word. Language is full of such links, and a model must find them too. **Attention** is the mechanism that does it.

## Simple Definition

> **Attention** is a calculation that lets the model give each other token a relevance score and blend their information according to those scores, so important words influence the current word more than unimportant ones.

## Why Is It Important?

Earlier models squeezed everything read so far into one fixed-size memory, which lost detail on long text. Attention gives each word direct access to every other word. This made long-range understanding, such as pronouns, topic tracking and following instructions, far more reliable, and it is the heart of the [transformer](/topics/large-language-models/transformer-architecture).

## How Does It Work?

Think of a library search. You have a **query** (what you are looking for), books have **keys** (labels) and **values** (their contents). You compare your query to each key, then read mostly from the best-matching books.

```mermaid
%% title: Attention for one word
flowchart TD
    X["Current word vector"]:::neutral --> Q["Query (Q)"]:::ai
    O["Every word's vector"]:::neutral --> K["Keys (K)"]:::ai
    O --> V["Values (V)"]:::ai
    Q --> S["Compare query with every key: scores"]:::service
    K --> S
    S --> W["Softmax: scores become weights that sum to 1"]:::service
    W --> M["Weighted sum of the values"]:::service
    V --> M
    M --> U(["Updated word vector"]):::ok
```

1. Each token's vector is multiplied by learned matrices to produce three vectors: **query (Q)**, **key (K)**, **value (V)**.
2. The query of the current token is compared with every key; a high similarity means "this word is relevant".
3. Scores are passed through **softmax**, a function turning them into weights that are positive and sum to 1 (for example 0.7, 0.2, 0.1).
4. The output is the weighted sum of the value vectors.

For "it" in the trophy sentence, the weight on "trophy" should be high, making the vector for "it" carry trophy-related meaning.

### Multi-head attention

One attention pattern is not enough. The model runs many **heads** in parallel, each with its own Q, K, V matrices. One head may track grammar, another which noun a pronoun points to, another nearby words. Their outputs are combined.

### What the weights are not

The weights are learned numbers produced by training, not rules a human wrote. Inspecting them can be insightful, but they are not a complete explanation of why a model said something.

### Cost

Every token compares with every other token, so doubling the text roughly quadruples this part of the work. This is a main reason [context windows](/topics/large-language-models/context-window) are limited and why engineers invest in more efficient attention variants.

## Real-World Examples

- **Resolving references** in a support chat: "My order arrived damaged. Can you replace it?"
- **Translation**, where output words attend to the relevant source words.
- **Summarizing a long email**, focusing on key sentences.
- **Code assistants**, linking a variable use to its definition far above.

## Practical Applications

Attention explains prompt-writing advice. Placing key instructions clearly, removing irrelevant text and avoiding contradictory content all help the model weight what matters. Very long, cluttered prompts dilute useful signal, and models can handle information in the middle of long inputs less reliably than at the edges, so check provider guidance and test with your own data.

## Related Terminology

| Term | Meaning |
|---|---|
| Query, key, value | Three roles each token plays in attention |
| Softmax | Turns scores into weights summing to 1 |
| Head | One parallel attention operation |
| Cross-attention | Attention from one sequence to another |
| Attention weights | The relevance scores after softmax |

## Common Mistakes/Limitations

- **Equating it with human attention or consciousness.** It is arithmetic.
- **Treating weights as proof of reasoning.** They are only part of the computation.
- **Assuming all context is used equally.** Models may under-use some parts of long inputs.
- **Forgetting the cost.** Longer prompts mean more computation and money.

## Related Topics

- [Self-Attention](/topics/large-language-models/self-attention)
- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [Encoder and Decoder Architecture](/topics/large-language-models/encoder-decoder)
- [Context Window](/topics/large-language-models/context-window)

## Summary

Attention scores how relevant every token is to the one being processed, converts scores to weights with softmax, and mixes value vectors accordingly. Multiple heads capture different relationships. It gives models direct access to any part of the text, at a computational cost that grows with length.
