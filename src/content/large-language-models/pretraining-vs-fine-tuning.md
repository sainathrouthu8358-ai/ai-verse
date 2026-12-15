---
description: Understand the difference between pretraining a language model from scratch and fine-tuning it for a specific job, and when fine-tuning, prompting or RAG is the better choice.
difficulty: intermediate
keywords: pretraining, fine-tuning, base model, transfer learning, specialization, LoRA, domain adaptation, RAG
related: large-language-models/llm-training-process, advanced-ai/fine-tuning-ai-models, advanced-ai/lora-and-qlora, rag/rag-vs-fine-tuning
---

## Introduction

Think of hiring a graduate. Their university years gave them broad knowledge. Then a company trains them on its own tools and style. LLMs follow the same two-step path: **pretraining** teaches general language, and **fine-tuning** specialises it.

## Simple Definition

> **Pretraining** is learning general language and world knowledge from a huge text collection. **Fine-tuning** is continuing to train that already-capable model on a smaller, focused dataset so it performs a specific task or adopts a specific style.

## Why Is It Important?

Pretraining from scratch is out of reach for almost everyone because of its compute and data cost. Fine-tuning lets you reuse that investment: you start from a strong model and adapt it with far less data and money. Knowing the difference also stops you from fine-tuning when an easier option would work better.

## How Does It Work?

```mermaid
%% title: Pretraining then fine-tuning
flowchart TD
    D1[("Huge general text")]:::store --> P["Pretraining"]:::ai
    P --> BM["Base model"]:::ai
    D2[("Small task-specific dataset")]:::store --> FT["Fine-tuning"]:::ai
    BM --> FT
    FT --> SM(["Specialised model"]):::ok
```

This idea is called **transfer learning**: knowledge learned on one broad task transfers to many narrow ones.

### Comparison

| | Pretraining | Fine-tuning |
|---|---|---|
| Data | Vast, general, mostly unlabeled | Small, curated, often example pairs |
| Goal | Broad language ability | A task, format, tone or domain |
| Cost | Extreme | Modest, sometimes small |
| Who does it | Model labs | Labs and application teams |
| Result | Base model | Adapted model |

### What fine-tuning data looks like

Usually hundreds to thousands of high-quality examples of the behaviour you want, such as input and ideal output:

```json
{"input": "Customer: my order hasn't arrived", "output": "I'm sorry about the delay! Could you share your order number so I can check its status?"}
```

Exact file formats differ per provider, so follow their fine-tuning guide.

### Efficient fine-tuning

Updating every parameter is expensive. Techniques such as **LoRA** train only a small set of added parameters while the original stays frozen, cutting memory and cost sharply. See [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora).

## Real-World Examples

- **Brand voice:** a retailer fine-tunes a model to always write product copy in its house style.
- **Classification:** a helpdesk fine-tunes a small model to sort tickets into its own categories.
- **Domain language:** a clinic trains on its documentation style so notes follow a fixed template.

## Practical Applications

Try options in this order, moving on only if needed:

1. **Better prompting** with clear instructions and a few examples.
2. **Retrieval (RAG)** when the model needs your changing or private facts. See [RAG vs Fine-Tuning](/topics/rag/rag-vs-fine-tuning).
3. **Fine-tuning** when you need a consistent style, format or narrow skill that prompting cannot reliably deliver, or when you want a small cheap model to match a bigger one on one task.

Fine-tuning is mainly good for **behaviour**, not for adding **facts**. Facts that change belong in retrieval.

## Related Terminology

- **Base model:** output of pretraining.
- **Instruction tuning:** a kind of fine-tuning that teaches following requests.
- **Domain adaptation:** fine-tuning on specialised text such as legal or medical.
- **Catastrophic forgetting:** losing earlier skills while learning new ones.
- **Overfitting:** memorising training examples rather than generalising.

## Common Mistakes and Limitations

- **Fine-tuning to teach facts.** It is unreliable for that and goes stale. Use retrieval.
- **Too little or messy data.** Quality matters more than quantity.
- **Skipping evaluation.** Keep a test set and compare against the plain model with a good prompt.
- **Ignoring maintenance.** When the base model is replaced, your fine-tune may need redoing.
- **Overlooking availability.** Not every model or provider supports fine-tuning; check current docs.

## Related Topics

- [LLM Training Process](/topics/large-language-models/llm-training-process)
- [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models)
- [RAG vs Fine-Tuning](/topics/rag/rag-vs-fine-tuning)

## Summary

Pretraining builds broad ability at enormous cost; fine-tuning adapts that ability to your task with a small dataset. Use fine-tuning for style, format and narrow skills, use retrieval for facts, and always try prompting first and measure the result.
