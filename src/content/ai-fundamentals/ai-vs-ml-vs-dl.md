---
description: AI, machine learning and deep learning are nested ideas, not synonyms. See how they relate with a simple picture and examples.
difficulty: beginner
keywords: AI, ML, DL, machine learning, deep learning, neural network, nested
related: ai-fundamentals/introduction-to-artificial-intelligence, machine-learning/introduction-to-machine-learning, deep-learning/introduction-to-deep-learning, large-language-models/introduction-to-large-language-models
---

## Introduction

News articles use "AI", "machine learning" and "deep learning" as if they meant the same thing. They do not. Think of them as **Russian nesting dolls**: each one lives inside the larger one.

## Simple Definition

```mermaid
%% title: AI, machine learning, deep learning and LLMs are nested
flowchart TD
    subgraph AI["Artificial Intelligence: machines doing tasks that need intelligence"]
        direction TB
        R["Hand-coded logic and rules"]:::neutral
        subgraph ML["Machine Learning: learns patterns from data"]
            direction TB
            C["Classic ML: spam filter, price prediction"]:::neutral
            subgraph DL["Deep Learning: many-layered neural networks"]
                direction TB
                L["Large Language Models: ChatGPT, Claude"]:::ai
            end
        end
    end
```

- **Artificial Intelligence (AI)** — the broad goal: machines doing tasks that need intelligence. This includes hand-coded logic.
- **Machine Learning (ML)** — a way to reach that goal: the system learns patterns from data instead of following only hand-written rules.
- **Deep Learning (DL)** — a type of ML that uses many-layered **neural networks**. It excels at images, audio and language.
- **Large Language Models (LLMs)** — deep-learning models trained on enormous amounts of text. ChatGPT and Claude are built on them.

## Why Is It Important?

Choosing the right level saves money and time. A rule-based check or a small ML model is often cheaper, faster, easier to debug and more predictable than calling a giant LLM. Knowing the differences lets you say "this needs deep learning" or "an `if` statement is enough".

## How Does It Work?

| | AI (broad) | Machine learning | Deep learning |
|---|---|---|---|
| How rules are created | Written by hand *or* learned | Learned from data | Learned from data, in many layers |
| Typical data size | Any | Small to medium | Large to huge |
| Feature design | Manual | Often manual ("feature engineering") | The network discovers features itself |
| Compute needed | Low | Moderate | High (GPUs) |
| Explainability | High for rules | Medium | Low |
| Examples | Chess rules engine, expert systems | Spam filter, price prediction | Face recognition, translation, ChatGPT |

The big difference between classic ML and deep learning is **feature engineering**. In classic ML, a person decides what to measure (for a house price: size, rooms, location). In deep learning, you give the network raw pixels or words and it learns the useful features itself.

## Real-World Examples

- **AI but not ML:** a customer-support flow that follows a fixed decision tree written by hand.
- **ML but not deep learning:** predicting which customers will cancel using a random forest on a spreadsheet of usage data.
- **Deep learning:** recognizing a face in a phone's camera.
- **LLM:** drafting a reply to a customer's email.

## Practical Applications

A simple decision guide for a developer:

1. Is the logic fully known and stable? → **Write normal code.**
2. Do you have labeled/tabular data and need predictions? → **Classic ML.**
3. Is the input images, audio or free text? → **Deep learning.**
4. Do you need flexible language understanding or generation? → **An LLM through an API.**

## Related Terminology

- **Neural network** — layers of simple connected units that learn from data.
- **Feature** — a measurable input property, such as "number of bedrooms".
- **GPU** — a graphics processor that is very good at the math neural networks need.

## Related Topics

See [Introduction to Machine Learning](/topics/machine-learning/introduction-to-machine-learning) and [Introduction to Deep Learning](/topics/deep-learning/introduction-to-deep-learning).

## Summary

- AI ⊃ Machine Learning ⊃ Deep Learning ⊃ LLMs.
- ML learns from data; deep learning does it with many-layered neural networks.
- Use the simplest tool that solves the problem — not every feature needs an LLM.
