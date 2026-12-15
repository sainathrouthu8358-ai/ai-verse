---
description: LLMs do not read words — they read tokens. Learn what tokens are, how text is split, and how this affects cost, limits and strange model behavior.
difficulty: beginner
keywords: token, tokenizer, BPE, subword, context window, pricing, tiktoken, vocabulary
related: large-language-models/context-window, large-language-models/how-llms-work, ai-development/pricing-and-cost, ai-development/rate-limits-and-token-limits
---

## Introduction

When you type a message to an AI, it feels like the model reads your words. It doesn't. Before the model sees anything, your text is chopped into small pieces called **tokens**, and each token is converted into a number. Everything an LLM does — reading, generating, billing and limits — is counted in tokens.

## Simple Definition

> A **token** is a chunk of text — a whole word, part of a word, a number or a punctuation mark — that an LLM treats as a single unit.

A rough rule for English: **1 token ≈ 4 characters ≈ ¾ of a word**. So 100 tokens is about 75 words.

## Why Is It Important?

Tokens are the currency of AI development:

- **Cost.** Providers charge per million input tokens and per million output tokens.
- **Limits.** The [context window](/topics/large-language-models/context-window) (how much the model can consider) is measured in tokens.
- **Speed.** Models generate output one token at a time, so more tokens means a longer wait.
- **Quirks.** Many odd model failures, like miscounting letters in a word, come from tokenization.

## How Does It Work?

```mermaid
%% title: From text to model input and back
flowchart TD
    A(["Your text, for example unbelievable"]):::client --> B["Tokenizer splits it<br/>un | believ | able"]:::service
    B --> C["Tokens become ID numbers"]:::service
    C --> D["Model processes IDs"]:::ai
    D --> E["Output IDs"]:::ai
    E --> F["Decoded back to text"]:::service
    F --> G(["Readable answer"]):::ok
```

1. **Split.** A tokenizer breaks the text using a learned vocabulary (often 50,000–250,000 pieces).
2. **Map to IDs.** Each piece has a fixed integer ID.
3. **Process.** The model works only with those IDs (turned into [embeddings](/topics/embeddings/introduction-to-embeddings)).
4. **Generate.** It predicts the next token ID, appends it, and repeats.
5. **Decode.** IDs are turned back into readable text.

Most tokenizers use **subword** methods such as Byte Pair Encoding (BPE). Common words become one token; rare words split into pieces.

| Text | Possible tokens | Count |
|---|---|---|
| `Hello` | `Hello` | 1 |
| `unbelievable` | `un` `believ` `able` | 3 |
| `ChatGPT` | `Chat` `G` `PT` | 3 |
| `2024-12-15` | `202` `4` `-` `12` `-` `15` | 6 |

Exact splits differ between models — each model family has its own tokenizer.

## Real-World Examples

- A support chatbot sends the system prompt, conversation history and a retrieved help article with every request. A 3,000-token prompt × 10,000 chats/day adds up quickly — token counting is how teams forecast the bill.
- Non-English text, code and emojis often use **more tokens per word**, so the same content can cost more in some languages.

## Practical Applications

- Estimating cost before launching a feature.
- Trimming conversation history to stay inside the context window.
- Choosing chunk sizes when splitting documents for [RAG](/topics/rag/document-chunking).
- Setting `max_tokens` to cap output length and spend.

## Code Examples

Count tokens locally with OpenAI's `tiktoken` library:

```python
import tiktoken

# Load the tokenizer used by a model family
enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenization splits text into pieces."
ids = enc.encode(text)               # text -> list of integer IDs

print(len(ids), "tokens")            # how many tokens this costs
print(ids)                           # the raw IDs the model sees
print([enc.decode([i]) for i in ids])  # the text piece behind each ID
```

And a simple budget estimate in JavaScript when you just need a rough number:

```js
// ~4 characters per token for English text. Good enough for quick estimates.
const estimateTokens = (text) => Math.ceil(text.length / 4);

const pricePerMillionInput = 3; // dollars — check your provider's current pricing
const prompt = "Summarize the following article...";
console.log((estimateTokens(prompt) / 1_000_000) * pricePerMillionInput);
```

Always use the provider's real tokenizer or the usage numbers in API responses for billing-grade accuracy.

## Related Terminology

- **Vocabulary** — the full list of tokens a model knows.
- **Input / prompt tokens** — tokens you send. **Output / completion tokens** — tokens the model writes.
- **Context window** — the maximum tokens (input + output) per request.
- **BPE** — Byte Pair Encoding, a common way to build the vocabulary.

## Common Mistakes

- Assuming "1 word = 1 token" and under-budgeting.
- Forgetting that the *whole conversation* is re-sent on every turn.
- Expecting models to count letters or reverse words reliably — they see tokens, not characters.

## Related Topics

[Context Window](/topics/large-language-models/context-window), [How LLMs Work](/topics/large-language-models/how-llms-work), [AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost).

## Summary

- LLMs read and write **tokens**, not words.
- ~4 characters or ¾ of an English word per token.
- Tokens determine **cost, speed and length limits**.
- Each model family has its own tokenizer; count with the real one when accuracy matters.
