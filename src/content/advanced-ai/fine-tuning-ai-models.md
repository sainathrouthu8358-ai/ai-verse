---
description: Fine-tuning continues training a pretrained model on your own examples to change its behavior or style. Learn when it beats prompting or RAG, how data is formatted, and the risks.
difficulty: advanced
keywords: fine-tuning, SFT, supervised fine-tuning, preference tuning, DPO, RLHF, training data, JSONL, overfitting, catastrophic forgetting
related: large-language-models/pretraining-vs-fine-tuning, rag/rag-vs-fine-tuning, advanced-ai/lora-and-qlora, prompt-engineering/introduction-to-prompt-engineering, advanced-ai/model-quantization
---

## Introduction

A pretrained model is like a graduate who has read most of the internet. They are smart but generic. **Fine-tuning** is on-the-job training: you show the model hundreds or thousands of examples of exactly how you want it to behave, and it adjusts itself to match.

## Simple Definition

> **Fine-tuning** means continuing to train an already-trained model on a smaller, specialized dataset so that it permanently changes how it responds.

## Why Is It Important?

Prompts are temporary instructions; fine-tuning bakes behavior into the weights. That gives you:

- **Consistent style and format** without long prompts every request.
- **Shorter prompts**, so lower cost and latency.
- **Narrow-task accuracy**, such as classifying tickets into your own categories.
- **Smaller models doing big-model work** on one specific task.

## How Does It Work?

Training adjusts the model's weights to reduce error on your examples (see [Gradient Descent](/topics/deep-learning/gradient-descent)). Instead of starting from random numbers, you start from a model that already understands language, so you need far less data and compute than the original training.

```mermaid
%% title: Fine-tuning pipeline
flowchart TD
    C(["Collect examples"]):::client --> F["Clean and format as JSONL"]:::service
    F --> S["Split into train and validation"]:::service
    S --> T["Train on the base model"]:::ai
    T --> E["Evaluate on held-out data"]:::service
    E --> D{"Good enough?"}
    D -- "No: improve data or settings" --> F
    D -- "Yes" --> DP(["Deploy"]):::ok
```

### Fine-tune, prompt, or RAG?

| Your problem | Best first tool |
|---|---|
| Model does not follow my instructions | Better prompt |
| Model lacks my company's facts, or facts change often | [RAG](/topics/rag/introduction-to-rag) |
| Need a consistent tone, format or specialized skill | Fine-tuning |
| Prompt is huge and repeated on every call | Fine-tuning |
| Need citations to sources | RAG |

A handy rule: **RAG gives the model knowledge; fine-tuning gives it habits.** More in [RAG vs Fine-Tuning](/topics/rag/rag-vs-fine-tuning).

```mermaid
%% title: Prompt, RAG or fine-tuning?
flowchart TD
    P(["Model output is not good enough"]):::client --> Q1{"Does it ignore<br/>your instructions?"}
    Q1 -- "Yes" --> PR["Improve the prompt first"]:::service
    Q1 -- "No" --> Q2{"Missing facts, or facts<br/>change often? Need citations?"}
    Q2 -- "Yes" --> RG["Use RAG"]:::store
    Q2 -- "No" --> Q3{"Need consistent tone, format,<br/>skill, or a huge repeated prompt?"}
    Q3 -- "Yes" --> FT["Fine-tune"]:::ai
    Q3 -- "No" --> PR
```

### Data format

Most chat fine-tuning uses one JSON object per line (JSONL), each a short conversation. Exact field names vary by provider and library, so check the docs, but the shape looks like this:

```json
{"messages": [
  {"role": "system", "content": "You are a concise support agent."},
  {"role": "user", "content": "How do I reset my password?"},
  {"role": "assistant", "content": "Go to Settings > Security > Reset password. A link will be emailed to you."}
]}
```

Quality beats quantity. A few hundred excellent, consistent examples often outperform thousands of messy ones. The model learns whatever patterns your data contains, including your mistakes.

### SFT versus preference tuning

- **Supervised fine-tuning (SFT):** "Given this input, produce this output." You show the right answer.
- **Preference tuning:** you show *pairs* of answers, a better one and a worse one, and the model learns to favor the better. Methods include RLHF (reinforcement learning from human feedback) and the simpler DPO (direct preference optimization). This is how models are made more helpful or polite and less harmful.

Most practical projects start and end with SFT. Preference tuning is useful when "good" is easier to judge than to write.

### Full fine-tuning versus efficient methods

Updating every weight of a large model needs a lot of GPU memory. Techniques like [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora) train only a tiny add-on, which is why most people use them.

## Real-World Examples

- A legal firm tunes a model to always output clauses in its house template.
- An e-commerce company tunes a small model to extract product attributes into JSON, replacing a pricey large-model call.
- A brand tunes a model on past marketing copy to match its voice.

## Practical Applications

Hosted providers offer fine-tuning endpoints where you upload a file and get a custom model name back. For open models you train locally or on rented GPUs using libraries such as [Hugging Face Transformers](/topics/ai-frameworks/hugging-face-transformers). Either way, build an evaluation set first so you can prove the tuned model beats the plain one.

## Related Terminology

- **Base model / instruct model:** a raw pretrained model versus one already tuned to follow instructions.
- **Epoch:** one pass over the training data.
- **Learning rate:** how big each weight adjustment is.
- **Validation set:** examples held back to check the model is not just memorizing.

## Common Mistakes / Limitations

- **Using it to add facts.** The model may learn the wording but hallucinate details. Use retrieval for facts.
- **Overfitting.** Too many epochs make the model memorize your examples and do worse on new inputs ([Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)).
- **Catastrophic forgetting.** Heavy tuning on a narrow task can erode general abilities.
- **Bad or biased data.** Garbage in, permanent garbage out. Also check for private data you should not train on.
- **Skipping the baseline.** Always compare against a well-prompted untuned model.
- **Maintenance cost.** When a better base model arrives, you must re-tune.

## Related Topics

- [Pretraining vs Fine-Tuning](/topics/large-language-models/pretraining-vs-fine-tuning)
- [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora)
- [Introduction to Prompt Engineering](/topics/prompt-engineering/introduction-to-prompt-engineering)

## Summary

Fine-tuning teaches a model habits: a style, a format, a narrow skill. Try prompting and RAG first, prepare a small, clean, consistent dataset, hold out data for evaluation, and watch for overfitting and forgetting. Use SFT for most jobs and preference tuning when you can rank answers better than you can write them.
