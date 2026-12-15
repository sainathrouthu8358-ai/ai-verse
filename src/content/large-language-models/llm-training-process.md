---
description: A beginner-friendly tour of how an LLM is built, from collecting data through pretraining, instruction tuning and alignment, and why each stage exists.
difficulty: intermediate
keywords: training, pretraining, instruction tuning, RLHF, alignment, next-token prediction, data curation, loss, GPUs
related: large-language-models/pretraining-vs-fine-tuning, deep-learning/gradient-descent, deep-learning/loss-functions, advanced-ai/distributed-training
---

## Introduction

A raw neural network knows nothing. Turning it into a helpful assistant takes several stages, each with a different goal. Understanding them explains why models know so much, why they follow instructions, and why they sometimes still get things wrong.

## Simple Definition

> **LLM training** is the process of adjusting a model's billions of parameters, using enormous amounts of text, so that it becomes good at predicting text and then at behaving as a helpful, safe assistant.

## Why Is It Important?

- It explains where a model's **knowledge and its cut-off date** come from.
- It shows why models inherit **biases and gaps** from their data.
- It helps you decide when to use a model as is, when to add retrieval, and when fine-tuning makes sense.
- It reveals why training is done by a few well-funded organisations while most developers build on top.

## How Does It Work?

```mermaid
%% title: The usual LLM training pipeline
flowchart TD
    D[("Web, books, code and curated data")]:::store --> C["Collect and clean data"]:::service
    C --> PT["Pretraining: predict the next token"]:::ai
    PT --> BM["Base model"]:::ai
    EX[("Prompt and answer examples")]:::store --> IT["Instruction tuning: learn to follow requests"]:::ai
    BM --> IT
    PF[("Human or AI preference rankings")]:::store --> AL["Alignment: favour preferred answers"]:::ai
    IT --> AL
    AL --> EV{"Passes evaluation and safety tests?"}
    EV -- "Yes" --> RL(["Release"]):::ok
    EV -- "No" --> FX["Improve data or training and retry"]:::fail
```

### 1. Data collection and cleaning

Training text comes from sources such as web pages, books, code and licensed or curated datasets. Raw data is messy, so teams filter low-quality text, remove duplicates, and try to strip sensitive information. Data quality has a huge effect on the final model.

### 2. Pretraining

The model is shown text with the next token hidden and asked to guess it. A **loss function** measures how wrong the guess was (see [Loss Functions](/topics/deep-learning/loss-functions)), and **gradient descent** (see [Gradient Descent](/topics/deep-learning/gradient-descent)) nudges every parameter slightly to do better. Repeat this trillions of times. To predict text well, the model ends up absorbing grammar, facts, code patterns and some reasoning ability. This stage uses vast numbers of GPUs or TPUs for weeks or months, spread across many machines ([Distributed Training](/topics/advanced-ai/distributed-training)).

The result is a **base model**. It is great at continuing text but not at being an assistant: ask it a question and it might continue with more questions.

### 3. Instruction tuning

The base model is then trained on many examples of prompts paired with good responses, written or curated by people. It learns the pattern "request in, helpful answer out". This is far smaller and cheaper than pretraining.

### 4. Alignment

Next, the model is nudged toward responses people prefer: helpful, honest, and not harmful. A common approach is to have humans (or other models) rank multiple answers, then train the model to favour the higher-ranked ones. Techniques such as **RLHF** (reinforcement learning from human feedback) and newer preference-optimisation methods fall here. Exact recipes differ by lab and change quickly.

### 5. Evaluation and safety testing

Before release the model is tested on benchmarks and probed for unsafe behaviour. See [LLM Evaluation and Benchmarks](/topics/large-language-models/llm-evaluation-and-benchmarks).

### Compared at a glance

| Stage | Data | Goal | Relative cost |
|---|---|---|---|
| Pretraining | Huge, mostly unlabeled text | General language and knowledge | Very high |
| Instruction tuning | Curated prompt and answer pairs | Follow instructions | Low to moderate |
| Alignment | Preference rankings | Helpful, safe style | Low to moderate |

## Real-World Examples

- A support bot answers politely and stays on topic because of instruction tuning and alignment, not because of pretraining alone.
- A model that does not know about last month's product launch simply has a training cut-off earlier than that.
- A model that writes decent JavaScript saw a lot of code during pretraining.

## Practical Applications

As an application developer you almost never pretrain. You pick a trained model, and then improve results with better prompts, [retrieval](/topics/rag/why-rag) for fresh or private data, or light fine-tuning for a specific style or task.

## Related Terminology

- **Base model:** the pretrained model before assistant-style tuning.
- **Training cut-off:** the date after which the model has seen little or no data.
- **Epoch:** one pass through the training data.
- **RLHF:** training with human preference feedback.
- **Synthetic data:** training examples generated by other models.

## Common Mistakes and Limitations

- **Thinking the model looks things up.** Pretraining stores patterns in parameters; it is not a database of documents.
- **Assuming it knows recent events.** Use retrieval or tools for current information.
- **Assuming alignment guarantees safety or truth.** It lowers risk but does not remove [hallucinations](/topics/generative-ai/ai-hallucinations).
- **Believing your data trains the model instantly.** Chatting with a model does not change its parameters.

## Related Topics

- [Pretraining vs Fine-Tuning](/topics/large-language-models/pretraining-vs-fine-tuning)
- [Parameters and Model Size](/topics/large-language-models/parameters-and-model-size)
- [LLM Evaluation and Benchmarks](/topics/large-language-models/llm-evaluation-and-benchmarks)

## Summary

LLMs are built in stages: collect and clean data, pretrain on next-token prediction to gain broad knowledge, instruction-tune to follow requests, then align with human preferences. Most of the cost sits in pretraining. As an app developer, you usually build on a finished model and adapt it with prompts, retrieval or fine-tuning.
