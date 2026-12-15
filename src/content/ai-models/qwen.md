---
description: Learn about Qwen, Alibaba's open-weight model family with strong multilingual and coding abilities, and how developers can run it or call it.
difficulty: intermediate
keywords: Qwen, Alibaba, open-weight, multilingual, Chinese, coding, self-hosting, Hugging Face
related: ai-models/deepseek, ai-models/meta-llama, ai-models/hugging-face, ai-models/open-weight-vs-proprietary-models
---

## Introduction

Qwen (pronounced roughly "chwen") is a family of models built by Alibaba's cloud and AI teams. It is one of the most widely used open-weight families, and you will often see Qwen models near the top of community lists and as the base for fine-tuned variants.

## Simple Definition

> **Qwen** is Alibaba's model family, released in many sizes, with many versions published as downloadable open weights and others offered through Alibaba Cloud's hosted API.

## Why Is It Important?

- **Wide range of sizes.** Small versions run on a laptop or a single consumer GPU; large ones need serious servers. You can pick the size that fits your budget.
- **Multilingual strength.** Qwen is particularly strong in Chinese and English and covers many other languages, which matters for global products.
- **Specialised variants.** The family includes code-focused, vision-language and other specialised models, not only general chat.
- **Competition.** Strong open models push down prices and keep proprietary providers honest.

## How Does It Work?

Qwen models are transformer language models, like the rest of the field. What makes them practical is how they are distributed.

```flow
title: Ways to use Qwen
Hugging Face weights -> Local runner or your GPU server -> Your app
Alibaba Cloud hosted API -> Your server -> Your app
Third-party hosts -> Your server -> Your app
```

1. **Download the weights** from a hub such as Hugging Face and run them with a local tool or an inference server.
2. **Use Alibaba Cloud's hosted service**, which exposes the models over an API.
3. **Use a third-party inference host** that serves popular open models for you.

Licenses vary between model sizes and versions. Some use permissive licenses; others have conditions. Always read the license on the specific model page.

## Real-World Examples

- A company serving customers in several Asian markets uses Qwen for chat in multiple languages.
- A developer runs a small Qwen model locally for private code assistance without sending code to a third party.
- A research team fine-tunes a mid-sized Qwen model on its own domain data.

## Practical Applications

- Multilingual chatbots and translation-style tasks.
- Code completion and explanation using code-specialised variants.
- Image-and-text understanding with vision-language variants.
- On-device or self-hosted assistants where data must stay in-house.

## Code Examples

Many inference servers expose an OpenAI-compatible endpoint. If you serve a Qwen model that way, your client code can look like this. The base URL and model name depend on your setup. Run it from your server.

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.LLM_API_KEY ?? "not-needed-locally",
  baseURL: process.env.LLM_BASE_URL, // e.g. your own inference server
});

const out = await client.chat.completions.create({
  model: "<qwen-model-name-on-your-server>",
  messages: [{ role: "user", content: "Translate 'good morning' into French." }],
});
console.log(out.choices[0].message.content);
```

## Related Terminology

- **Open-weight:** downloadable trained model files.
- **Inference server:** software that loads a model and answers requests.
- **Fine-tuning:** further training a model on your own examples.
- **Quantization:** shrinking a model's numbers so it needs less memory, usually with a small quality loss.

## Common Mistakes and Limitations

- Picking the largest size by default. Test smaller sizes first; they may be good enough and far cheaper.
- Ignoring the license and data-governance rules of your company or country when choosing a provider region.
- Assuming benchmark results transfer to your task. Test on your own prompts.
- Under-estimating the effort of running models yourself: GPUs, updates, monitoring and safety filtering are your job.

## Related Topics

- [DeepSeek](/topics/ai-models/deepseek)
- [Meta Llama](/topics/ai-models/meta-llama)
- [Hugging Face](/topics/ai-models/hugging-face)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)

## Summary

Qwen is a broad, multilingual open-weight family from Alibaba, available in sizes from tiny to huge and through several access routes. It is a strong candidate for self-hosting, multilingual apps and fine-tuning. Check the current model list and license on the official pages before you build.
