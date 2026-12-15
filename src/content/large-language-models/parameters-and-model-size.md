---
description: What "7B" or "70B" means in a model name, what parameters actually are, and how model size relates to capability, speed, memory and cost.
difficulty: beginner
keywords: parameters, weights, model size, 7B, 70B, billion parameters, scaling, memory, VRAM, small models
related: large-language-models/quantization, large-language-models/llm-inference, ai-models/open-weight-vs-proprietary-models, deep-learning/weights-and-biases
---

## Introduction

You will often see model names like "7B", "13B" or "70B". The "B" stands for **billion**, and the number counts the model's **parameters**. It is the most common shorthand for "how big is this model?" This article explains what is being counted and what size does, and does not, tell you.

## Simple Definition

> **Parameters** are the adjustable numbers inside a neural network. Training tunes them until the model predicts text well. A "7B model" has roughly seven billion of them.

Think of a huge mixing desk with billions of tiny dials. Nobody sets them by hand. Training nudges every dial, over and over, until the output sounds right. The final dial positions are the model's "knowledge".

## Why Is It Important?

- **Capability.** More parameters generally give a model more capacity to store patterns, facts and skills.
- **Hardware.** Every parameter must sit in memory while the model runs, so size decides what machine you need.
- **Speed and cost.** Bigger models do more arithmetic per token, so they are slower and pricier to run.
- **Choosing a model.** You rarely need the biggest one. Picking the smallest model that does the job well is a core skill.

## How Does It Work?

Parameters are mostly the **weights** (see [Weights and Biases](/topics/deep-learning/weights-and-biases)) inside the transformer's layers: the matrices used in attention and in the feed-forward blocks, plus the table that maps each token to a vector. Making a model bigger usually means more layers, wider layers, or both.

### Size means memory

Each parameter is stored as a number. At 16 bits (2 bytes) per number:

```flow
title: Rough memory just to hold the weights
7B parameters -> x 2 bytes -> about 14 GB
70B parameters -> x 2 bytes -> about 140 GB
```

This is only the weights. Running a model also needs working memory that grows with the conversation length. Storing numbers with fewer bits shrinks this a lot, which is covered in [Quantization](/topics/large-language-models/quantization).

### Size versus capability

| Aspect | Smaller model | Larger model |
|---|---|---|
| Speed | Fast | Slower |
| Cost per request | Low | Higher |
| Runs on a laptop or phone | Often yes | Rarely |
| Complex reasoning, rare knowledge | Weaker | Stronger |
| Simple tasks (classify, extract, reformat) | Often good enough | Overkill |

### Size is not everything

Parameter count is a blunt measure. Two models of equal size can differ widely because of **training data quality, how long they were trained, and the training recipe**. A newer small model can beat an older large one. Some models use a **mixture of experts** design: the total parameter count is large, but only a fraction is active for each token, so they run faster than their total size suggests.

## Real-World Examples

- **Product tagging for an online shop:** a small model sorts thousands of listings into categories cheaply. A giant model would add cost with no visible benefit.
- **Legal or research assistant:** a larger model is worth paying for when answers need nuanced reasoning over long documents.
- **Offline app:** a few-billion-parameter model running on the user's device keeps data private and works without internet.

## Practical Applications

1. **Start small, scale up.** Test a task with a small model first. Move up only where quality is clearly lacking.
2. **Route by difficulty.** Send easy requests to a cheap model and hard ones to a stronger one.
3. **Plan hardware.** If you self-host, estimate weight memory from the parameter count before renting a GPU.
4. **Read provider docs.** Hosted providers often do not publish parameter counts, and the lineups change often. Judge models by your own tests rather than by size.

## Related Terminology

- **Weights:** the learned numbers; people often use "weights" and "parameters" interchangeably.
- **Dense model:** all parameters are used for every token.
- **Mixture of experts (MoE):** only selected parts are used per token.
- **Open weights:** the parameter files are downloadable, so you can run them yourself.
- **VRAM:** the memory on a GPU, usually the limiting factor for self-hosting.

## Common Mistakes and Limitations

- **"Bigger is always better."** Beyond a point, a clear prompt or good retrieval helps more than extra size.
- **Comparing counts across designs.** A MoE model's total and active counts are very different numbers.
- **Forgetting working memory.** Weights are not the whole memory bill.
- **Confusing size with context length.** Parameters are about the model's stored knowledge; the [context window](/topics/large-language-models/context-window) is about how much text it can read at once.

## Related Topics

- [Context Window](/topics/large-language-models/context-window)
- [Quantization](/topics/large-language-models/quantization)
- [LLM Inference](/topics/large-language-models/llm-inference)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)

## Summary

Parameters are the learned numbers inside a model, and "7B" means about seven billion of them. More parameters usually mean more capability but also more memory, latency and cost. Size is only one factor, since data and training matter too. Choose the smallest model that meets your quality bar, and verify with your own tests.
