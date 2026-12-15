---
description: How embedding models learn to place similar meanings close together, using contrastive training, and what that means for choosing and using a model.
difficulty: intermediate
keywords: embedding model, training, contrastive learning, transformer, pooling, negatives, fine-tuning, dimensions
related: embeddings/introduction-to-embeddings, embeddings/text-embeddings, embeddings/semantic-similarity, deep-learning/neural-networks
---

## Introduction

An embedding model is not looked up in a dictionary; it is a neural network that was *trained* to put similar meanings near each other. Knowing how that training works explains both the strengths of embeddings and their odd failures.

## Simple Definition

> An **embedding model** is a neural network trained so that texts a human would call similar produce vectors that are close, and unrelated texts produce vectors that are far apart.

## Why Is It Important?

Understanding training helps you:

- Pick a model suited to your task (search, clustering, classification).
- Predict where it will fail (negation, rare jargon, other languages).
- Decide when fine-tuning on your own data is worth the effort.

## How Does It Work?

**Step 1: a language backbone.** Most text embedding models start from a [transformer](/topics/large-language-models/transformer-architecture) that already understands language. Text goes in as tokens and comes out as one vector per token.

**Step 2: pooling.** Those token vectors are combined, commonly by averaging, into a single vector for the whole input.

**Step 3: contrastive training.** The model is shown pairs of texts and learns from them:

| Pair type | Example | Training goal |
|---|---|---|
| Positive (should be close) | "How do I bake bread?" and "Bread baking instructions" | Pull vectors together |
| Negative (should be far) | "How do I bake bread?" and "Best hiking trails in Peru" | Push vectors apart |

Positive pairs come from natural data: a question and its answer, a title and its article, two paraphrases. Negatives are often just *other* items in the same training batch. Hard negatives, which look similar but are wrong, teach the model fine distinctions.

```mermaid
%% title: One contrastive training step
flowchart TD
    P["Pair of texts"]:::client --> EM["Embed both texts"]:::ai
    EM --> DI["Measure distance"]:::service
    DI --> L{"Pair type"}
    L -- "Positive" --> LP["Loss is low when close"]:::service
    L -- "Negative" --> LN["Loss is low when far apart"]:::service
    LP --> U["Adjust weights"]:::ai
    LN --> U
    U -- "Repeat millions of times" --> P
```

A tiny numeric picture: before training, "bread" and "baking" might be at `[0.1, 0.7]` and `[0.9, 0.2]`, far apart. After many updates they might sit at `[0.5, 0.5]` and `[0.55, 0.45]`, close together. The model's weights changed so that *all* related texts move like this, not just these two.

**Step 4: the result.** The final model maps any new text to a point on the learned map, even text it never saw. It generalises because it learned patterns of meaning, not specific sentences.

**Query versus document.** Some models are trained for asymmetric search, where short questions must match long answers, and expect a prefix or instruction on the query. Check the model's documentation for this.

## Real-World Examples

- A model trained on question-answer pairs from forums becomes good at matching support questions to answers.
- A multimodal model trained on image-caption pairs places a photo and its description at nearby points, enabling text-to-image search.
- A company fine-tunes a general model on its legal documents so that domain jargon is separated more sharply.

## Practical Applications

- Choosing between a small local model (cheap, private, fast) and a hosted API (often higher quality, easy to start).
- Fine-tuning for specialist vocabulary when general models confuse your terms.
- Evaluating candidates on a small set of your own real queries with known correct answers.

## Code Examples

You can inspect the pieces of a model yourself:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

print(model)                                 # shows transformer + pooling layers
print(model.get_sentence_embedding_dimension())  # vector length
print(model.max_seq_length)                  # token limit per input

vec = model.encode("Contrastive learning pulls similar texts together")
print(vec.shape)
```

The printed model lists a transformer layer followed by a pooling layer, matching steps 1 and 2 above. `max_seq_length` reminds you that long inputs get truncated.

## Related Terminology

- **Contrastive learning:** training by comparing positive and negative pairs.
- **Hard negative:** a wrong example that looks right.
- **Bi-encoder:** embeds texts independently, enabling precomputed vectors.
- **Fine-tuning:** continuing training on your own data.
- **Matryoshka embeddings:** vectors designed so that the first N numbers still work when truncated.

## Common Mistakes / Limitations

- Assuming a model understands *your* domain. Test it.
- Ignoring language and length limits.
- Treating similarity as truth: the model reflects its training data, including biases.
- Re-embedding with a new model but keeping old stored vectors. They are incompatible.
- Negation and fine detail ("allowed" versus "not allowed") are often only weakly captured.

## Related Topics

[Text Embeddings](/topics/embeddings/text-embeddings), [Semantic Similarity](/topics/embeddings/semantic-similarity), [Cosine Similarity](/topics/embeddings/cosine-similarity), [Neural Networks](/topics/deep-learning/neural-networks).

## Summary

- Embedding models are neural networks trained with contrastive learning.
- Positives are pulled together, negatives pushed apart.
- Pooling turns per-token outputs into one vector.
- Quality depends on training data; always test on your own queries.
- Never mix vectors from different models.
