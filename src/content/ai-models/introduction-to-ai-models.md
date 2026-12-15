---
description: What an AI model actually is, and how models differ in size, speed, cost and ability, so you can think clearly about choosing one.
difficulty: beginner
keywords: AI model, model family, parameters, open-weight, proprietary, latency, cost, context window, provider
related: ai-models/comparing-different-ai-models, ai-models/how-to-select-the-right-ai-model, ai-models/open-weight-vs-proprietary-models, large-language-models/tokens-and-tokenization
---

## Introduction

When you build with AI, the first practical question is: which model? Before comparing names, you need a clear picture of what a model is and which properties actually differ between them. This article gives you that foundation for the rest of the category.

## Simple Definition

> An **AI model** is a trained program, stored as a large file of numbers (called **weights** or **parameters**), that turns an input into an output. A language model takes text in and predicts text out.

Training is the expensive step: the model reads huge amounts of data and adjusts its numbers. Using a trained model is called **inference**. As an application developer you almost always do inference only.

## Why Is It Important?

Models are not interchangeable. Choosing badly shows up as slow responses, a surprising bill, wrong answers, or a product that cannot legally send data to a third party. Understanding the differences lets you make this a deliberate engineering decision rather than "use whatever is famous".

## How Does It Work?

A **provider** (OpenAI, Google, Anthropic, Meta and others) trains models and releases them in **families**. A family is a set of related models, usually offered in tiers. You reach a model in one of three ways:

```mermaid
%% title: Ways to reach a model
flowchart TD
    A["Your application"]:::service --> B{"How do you reach<br/>the model?"}
    B -- "Hosted API" --> C["Provider runs the model"]:::external
    B -- "Open weights, third-party host" --> D["Cloud company runs the model"]:::external
    B -- "Open weights, self-hosted" --> E[("Download the weights")]:::store
    E --> F["Run on your own hardware"]:::service
    C -- "HTTPS request" --> G["Model"]:::ai
    D -- "Their API" --> G
    F --> G
    G -- "Response" --> A
```

### The main ways models differ

| Property | What it means | Why you care |
|---|---|---|
| Size / capability | Roughly, how many parameters and how well it was trained | Bigger models usually reason better but cost more |
| Speed (latency) | Time to the first token and tokens per second | Matters for chat and anything interactive |
| Cost | Usually priced per **token** (a piece of a word) in and out | Drives your monthly bill |
| Context window | How much text the model can consider at once | Limits document size and conversation length |
| Modalities | Text, images, audio, video in or out | Decides whether it can read screenshots or speak |
| Openness | Weights available, or only an API | Affects privacy, control and hosting options |
| Special skills | Reasoning, coding, tool use, multilingual | Some models are tuned for specific jobs |

### Tiers inside a family

Most providers offer a small and fast tier, a balanced middle tier, and a large, most capable tier. Some also offer **reasoning** models that spend extra time "thinking" before answering. Names and numbers change often, so always read the provider's official documentation for the current lineup and pricing rather than trusting an article, including this one.

## Real-World Examples

- A support chatbot uses a small, fast, cheap model because most questions are simple and users expect instant replies.
- A contract-analysis tool uses a larger model with a big context window because accuracy and long documents matter more than speed.
- A company with strict privacy rules runs an open-weight model on its own servers so data never leaves its network.

## Practical Applications

As a developer, treat the model as a **configuration value**, not a hard-coded decision. Keep the model name in an environment variable or config file so you can swap it. Build a small set of test questions from your real use case and run candidate models against it. That habit pays off more than any ranking you read online.

## Related Terminology

- **LLM (large language model):** a model trained mainly on text to predict the next token.
- **Multimodal:** accepts or produces more than text, such as images.
- **Open-weight:** the trained weights are downloadable, though the license may still have limits.
- **Fine-tuning:** further training a model on your own examples.
- **Benchmark:** a standard test used to compare models. Useful, but not the same as your task.

## Common Mistakes/Limitations

- **Assuming the biggest model is best.** For many tasks a smaller model is good enough and far cheaper.
- **Trusting leaderboards blindly.** Benchmarks measure generic tasks, and models are sometimes tuned to them.
- **Hard-coding a model name** everywhere, then scrambling when it is retired. Providers deprecate models on a schedule.
- **Ignoring that models can be wrong.** Any model can state false things confidently.

## Related Topics

- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)
- [How to Select the Right AI Model](/topics/ai-models/how-to-select-the-right-ai-model)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)

## Summary

A model is a trained file of numbers that you run to get outputs. Models differ in capability, speed, cost, context size, modalities and openness, and providers sell them as families with tiers. Keep the choice configurable, test on your own data, and check official documentation for what is current.
