---
description: DeepSeek is a Chinese AI lab known for capable reasoning models offered at low cost, with open weights and an OpenAI-compatible API. Learn the benefits and cautions.
difficulty: intermediate
keywords: DeepSeek, reasoning model, open-weight, mixture of experts, OpenAI-compatible API, data privacy, self-hosting
related: ai-models/meta-llama, ai-models/open-weight-vs-proprietary-models, ai-models/openai-api, ai-models/comparing-different-ai-models
---

## Introduction

DeepSeek is an AI research company based in China. It drew wide attention for releasing models with strong reasoning ability while pricing its API low and publishing model weights. For developers it is a useful example of a cost-focused alternative to the biggest Western providers.

## Simple Definition

> **DeepSeek** is both a company and its family of language models, including general chat models and **reasoning** models that work through a problem step by step before answering.

## Why Is It Important?

- It showed that competitive models can be built and offered at lower prices, which pushed the whole market on cost.
- Many of its models are open-weight, so you can host them yourself or use third-party hosts.
- Its API follows the same style as OpenAI's, so switching or testing it is easy.

## How Does It Work?

DeepSeek has published research describing efficiency techniques, notably a **mixture-of-experts (MoE)** design. In an MoE model only a fraction of the parameters are active for each token, which lowers the compute needed per answer. Its reasoning models are trained to produce an internal chain of thought before the final answer, which helps on maths, logic and code but uses more tokens.

```flow
title: Ways to use DeepSeek
DeepSeek's own API -> Your backend with a key -> Hosted models
Open weights -> Self-host on your servers -> Full control of data
Third-party cloud host -> Their API -> Same models, different provider terms
```

Names, versions, pricing and which models are open vary over time. Use DeepSeek's official documentation for current details.

## Real-World Examples

- A startup uses a reasoning model for code generation and debugging at lower per-token cost.
- A research team self-hosts weights to keep sensitive data internal.
- A developer tests the same prompts across providers by changing only the base URL and model name.

## Code Examples

Because the API is OpenAI-compatible, the OpenAI SDK can call it by changing the base URL:

```ts
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const response = await client.chat.completions.create({
  model: process.env.DEEPSEEK_MODEL!, // take the model name from DeepSeek's docs
  messages: [{ role: "user", content: "Write a regex that matches a UK postcode." }],
});

console.log(response.choices[0].message.content);
```

Keep this on the server, with the key in an environment variable.

## Practical Applications

Good candidates include code help, maths and logic tasks, bulk text processing where cost matters, and experiments with self-hosted reasoning. Weigh these against reliability and compliance requirements before putting it in a product.

## Strengths and Limitations

| Strengths | Limitations |
|---|---|
| Low price per token on the hosted API | Data sent to the hosted API goes to servers governed by the provider's terms and jurisdiction |
| Strong reasoning for the cost | Reasoning output can be slow and token-heavy |
| Open weights for many models | Full-size models need large hardware to self-host |
| OpenAI-compatible API | Fewer enterprise features and integrations than larger vendors |

## Related Terminology

- **Reasoning model:** generates intermediate thinking before the answer.
- **Mixture of experts:** an architecture that activates only parts of the model per token.
- **Open-weight:** downloadable model files under a license.
- **Distilled model:** a smaller model trained to imitate a larger one.

## Common Mistakes

- **Sending sensitive or regulated data to the hosted API** without a review of privacy and legal requirements. Self-hosting weights is the alternative.
- **Judging by price alone.** Reasoning tokens can raise real cost and latency.
- **Assuming outputs are uniform on every topic.** Models can reflect training and policy choices, so test on your domain.
- **Hard-coding model names** that may be replaced.
- **Skipping evaluation.** Run your own test set before relying on it.

## Related Topics

- [Meta Llama](/topics/ai-models/meta-llama)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [OpenAI API](/topics/ai-models/openai-api)
- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)

## Summary

DeepSeek is a lab known for cost-efficient, capable models, including reasoning models, available as a cheap hosted API and as open weights. Its OpenAI-compatible interface makes trials easy. Check privacy, hosting and compliance carefully, evaluate on your own tasks, and read the official docs for current models and prices.
