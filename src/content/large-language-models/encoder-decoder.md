---
description: Understand the difference between encoder (reading) and decoder (writing) stacks in transformers, and which kinds of models and tasks use which.
difficulty: intermediate
keywords: encoder, decoder, encoder-decoder, BERT, T5, seq2seq, bidirectional, embeddings, translation
related: large-language-models/transformer-architecture, large-language-models/gpt-architecture, large-language-models/self-attention, large-language-models/attention-mechanism
---

## Introduction

The original transformer had two halves: one for understanding input and one for producing output. Later researchers realized you could keep one half, or both, depending on the job. This gives three families of models, and knowing them helps you choose the right tool for search, classification or chat.

## Simple Definition

> An **encoder** reads text and turns it into rich numeric representations. A **decoder** generates new text one token at a time. An **encoder-decoder** model uses both: read the input, then write the output.

Analogy: an encoder is a careful reader who underlines meaning; a decoder is a writer who produces the next sentence; encoder-decoder is a translator who reads the whole source before writing.

## Why Is It Important?

Choosing the wrong family wastes money or accuracy. A chat bot needs a decoder. Semantic site search often works best with an encoder-style embedding model. Knowing the difference also clears up why chat LLMs and "embedding models" are different products.

## How Does It Work?

```mermaid
%% title: Three transformer families
flowchart LR
    subgraph EO["Encoder-only"]
        direction TB
        E1["Reads whole text, both directions"]:::ai --> E2(["Vectors or labels"]):::ok
    end
    subgraph DO["Decoder-only"]
        direction TB
        D1["Reads left to right"]:::ai --> D2(["Generates next tokens"]):::ok
    end
    subgraph ED["Encoder-decoder"]
        direction TB
        X1["Encoder reads the input"]:::ai -- "cross-attention" --> X2["Decoder writes the output"]:::ai
        X2 --> X3(["Output text"]):::ok
    end
```

### Encoder: two-way reading

In an encoder, [self-attention](/topics/large-language-models/self-attention) is **bidirectional**: every token can look at tokens before and after it. In "The bank of the river", seeing "river" helps interpret "bank". The result is a vector for each token or a summary vector for the whole text. Models like BERT follow this pattern. They are trained by hiding words and guessing them.

### Decoder: left-to-right writing

A decoder uses a causal mask so each token sees only earlier tokens, which is required for generation. This is the design of GPT-style models. See [GPT Architecture](/topics/large-language-models/gpt-architecture).

### Encoder-decoder: cross-attention

The decoder adds a step called **cross-attention**, letting each output token look back at the encoder's representation of the input. Models like T5 and many translation systems use this. It suits tasks with a clear input and a distinct output.

### Comparison

| | Encoder-only | Decoder-only | Encoder-decoder |
|---|---|---|---|
| Direction | Two-way | Left to right | Two-way input, left-to-right output |
| Generates text? | No | Yes | Yes |
| Typical uses | Classification, embeddings, search | Chat, writing, code | Translation, summarization |
| Examples | BERT-style | GPT-style chat LLMs | T5-style |

## Real-World Examples

- **Site search.** An encoder-style embedding model converts product descriptions and queries into vectors so similar meanings match, even with different words.
- **Spam or sentiment classification** of reviews with an encoder.
- **Chat assistant** using a decoder-only model.
- **Translation tool** historically using encoder-decoder.

## Practical Applications

If you build a RAG system (answering from your documents), you will likely use two models: an encoder-style embedding model for retrieval and a decoder-style LLM for the answer. Most hosted chat APIs are decoder-only; embedding APIs are encoder-style.

## Related Terminology

| Term | Meaning |
|---|---|
| Bidirectional | Looking at both earlier and later tokens |
| Causal mask | Blocking access to later tokens |
| Cross-attention | Decoder attending to encoder output |
| Seq2seq | Sequence in, different sequence out |
| Embedding model | Model that outputs vectors representing meaning |

## Common Mistakes/Limitations

- **Thinking decoder-only models cannot understand input.** They understand it well; they just read one-directionally and are trained differently.
- **Using a chat model where a small encoder would do.** For plain classification or embeddings, an encoder can be cheaper and faster.
- **Expecting encoders to write text.** Encoder-only models cannot generate answers.
- **Treating the categories as rigid.** Real models mix ideas, and provider docs rarely state the internals.

## Related Topics

- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [GPT Architecture](/topics/large-language-models/gpt-architecture)
- [Attention Mechanism](/topics/large-language-models/attention-mechanism)
- [Self-Attention](/topics/large-language-models/self-attention)

## Summary

Encoders read in both directions and produce understanding; decoders write left to right and produce text; encoder-decoder models do both with cross-attention. Today's chat LLMs are mostly decoder-only, while search embeddings and classifiers often use encoders.
