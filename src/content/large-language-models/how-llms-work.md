---
description: Follow a prompt from your keyboard to a generated answer, step by step - tokens, embeddings, transformer layers, probabilities and the generation loop.
difficulty: beginner
keywords: how LLMs work, tokens, embeddings, transformer, next token prediction, sampling, generation loop
related: large-language-models/introduction-to-large-language-models, large-language-models/transformer-architecture, large-language-models/tokens-and-tokenization, large-language-models/llm-inference
---

## Introduction

When you press Enter on a chat message, the reply appears word by word within seconds. What happens in between? This article walks through the whole journey at a high level. Each step has its own deeper article, linked along the way.

## Simple Definition

> An LLM turns your text into numbers, runs those numbers through many layers of math that mix information between words, and outputs a probability for each possible next token. It picks one, appends it, and repeats.

## Why Is It Important?

Knowing the pipeline explains behaviors that otherwise seem mysterious: why long prompts cost more, why answers stream gradually, why the same question can give different answers, and why the model "forgets" very old parts of a long chat.

## How Does It Work?

```mermaid
%% title: From prompt to answer: the generation loop
flowchart TD
    A(["Your prompt text"]):::client --> B["Tokenize: text to token IDs"]:::service
    B --> C["Embed tokens and add position information"]:::ai
    C --> D["Transformer layers: attention and refinement"]:::ai
    D --> E["Scores to probabilities for every vocabulary token"]:::ai
    E --> F["Choose the next token"]:::service
    F --> G["Append token to the input"]:::service
    G --> H{"End token or length limit?"}
    H -- "No: run again" --> C
    H -- "Yes" --> I(["Decode tokens back to text"]):::ok
```

### 1. Tokenization

Text is split into **tokens**, pieces such as words or word fragments, and each is mapped to an ID number. "Unbelievable" might become "un", "believ", "able". See [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).

### 2. Embeddings

Each token ID is converted into a long list of numbers called an **embedding**. Think of it as coordinates on a huge map of meaning: "dog" lands near "puppy", far from "invoice". Position information is added so the model knows word order.

### 3. Transformer layers

The embeddings pass through dozens of stacked layers. In each layer, an **attention** step lets every token gather information from the other tokens, and a second step refines each token on its own. After many layers, the vector for the last token contains a rich summary of everything before it. See [Transformer Architecture](/topics/large-language-models/transformer-architecture) and [Attention Mechanism](/topics/large-language-models/attention-mechanism).

### 4. Probabilities

The final vector is converted into a score for every token in the vocabulary, then into probabilities that add up to 100%. For "The sky is" you might see "blue" high, "falling" low.

### 5. Choosing a token

The system picks the next token from those probabilities. Always taking the top one is predictable; sampling adds variety. This is controlled by [Temperature and Top-P](/topics/large-language-models/temperature-and-top-p).

### 6. Repeat

The chosen token is appended to the input and the process runs again until the model emits a special "end" token or hits a length limit. Because each token is produced one at a time, providers can stream output to your UI as it is generated (see [Streaming Responses](/topics/ai-development/streaming-responses)).

### Two phases to remember

| Phase | What happens | Speed |
|---|---|---|
| Reading your prompt | All prompt tokens processed together | Fast, parallel |
| Writing the answer | One token at a time | Slower, sequential |

More detail is in [Prompt Processing](/topics/large-language-models/prompt-processing) and [LLM Inference](/topics/large-language-models/llm-inference).

## Real-World Examples

- **Chatbot on a shop site.** The visitor's question plus your instructions become one long token sequence; the model predicts a helpful reply one token at a time.
- **Autocomplete in a code editor.** Surrounding code is the prompt; the next likely tokens are the suggestion.
- **Email summarizer.** The email is the prompt; the summary is the generated continuation.

## Practical Applications

- Estimate cost: tokens in plus tokens out.
- Reduce latency: shorter prompts and shorter answers are faster.
- Improve quality: put the needed information in the prompt, because the model can only use what is in its context or learned in training.
- Design UI: stream output so users see progress.

## Related Terminology

| Term | Meaning |
|---|---|
| Embedding | A list of numbers representing a token's meaning |
| Layer | One processing stage in the network |
| Logits | Raw scores before they become probabilities |
| Sampling | Choosing the next token from the probabilities |
| Autoregressive | Generating each token based on all previous ones |

## Common Mistakes/Limitations

- **Thinking the model plans the whole answer first.** It generates token by token, though internal computation can anticipate what comes next.
- **Expecting identical outputs every time.** Sampling introduces randomness.
- **Believing it retrieves stored facts.** Knowledge is baked into numbers during training, which is why it can be wrong or outdated.
- **Forgetting limits.** Prompt plus answer must fit inside the [Context Window](/topics/large-language-models/context-window).

## Related Topics

- [Introduction to Large Language Models](/topics/large-language-models/introduction-to-large-language-models)
- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [LLM Training Process](/topics/large-language-models/llm-training-process)
- [LLM Inference](/topics/large-language-models/llm-inference)

## Summary

An LLM tokenizes your text, converts tokens to embeddings, passes them through transformer layers that mix information, produces probabilities for the next token, picks one, and loops. Everything else, from cost to streaming to randomness, follows from this loop.
