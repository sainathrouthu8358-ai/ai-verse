---
description: Meta's Llama open-weight models: what open-weight means, how developers run or host them, and the trade-offs against hosted APIs.
difficulty: intermediate
keywords: Meta, Llama, open-weight, self-hosting, Ollama, fine-tuning, license, quantization, llama.cpp
related: ai-models/open-weight-vs-proprietary-models, ai-models/hugging-face, ai-models/mistral-ai, ai-models/deepseek
---

## Introduction

Llama is a family of language models released by Meta. Its importance comes less from any single model and more from the fact that the trained weights can be downloaded. That allowed a large community of tools, fine-tunes and hosting services to grow around it.

## Simple Definition

> **Llama** is Meta's family of **open-weight** language models. Open-weight means you can download the trained model files and run them yourself, under a license.

Open-weight is not exactly the same as **open source**. Meta's license has its own terms and conditions, so read it before commercial use, especially for very large deployments.

## Why Is It Important?

- **Control:** you can run the model on your own hardware, so data need not leave your network.
- **Customisation:** you can fine-tune it on your own data.
- **Cost model:** instead of paying per token, you pay for compute, which can be cheaper at scale and costlier at low volume.
- **Ecosystem:** many other models and tools are built to be compatible with it.

## How Does It Work?

```flow
title: Ways to use Llama
Download weights (e.g. from Hugging Face) -> Run locally with a tool such as Ollama or llama.cpp
Download weights -> Serve on your GPU server with an inference engine -> Your app calls it
Pick a hosting company -> Call their API -> Llama runs on their hardware
```

Meta releases several **sizes** (measured in billions of parameters). Smaller ones run on a laptop or modest GPU; larger ones need serious hardware. Some releases are **instruction-tuned** versions that follow requests, and some are multimodal. Exact versions and licenses change, so check Meta's official pages.

**Quantization** shrinks a model by storing its numbers with lower precision, letting larger models fit into less memory at some quality cost.

## Real-World Examples

- A developer runs a small Llama model locally to prototype without API fees.
- A hospital hosts a model inside its private network for internal summarisation.
- A startup fine-tunes a model for a narrow task like classifying support tickets.
- A product calls a third-party host's Llama endpoint through an OpenAI-compatible API.

## Practical Applications

Use Llama when privacy, offline use, predictable high-volume cost or deep customisation matter. Use hosted proprietary APIs when you want the top capability with minimal setup. A common pattern is to prototype on an API and move a stable, high-volume task to a self-hosted model later.

## Comparison

| | Llama (open-weight) | Hosted proprietary API |
|---|---|---|
| Setup effort | Higher | Very low |
| Data stays with you | Yes, if self-hosted | Sent to provider |
| Cost structure | Hardware or hosting | Per token |
| Fine-tuning freedom | High | Limited to what provider offers |
| Peak capability | Often a step behind the very top models, but varies | Usually the frontier |
| Maintenance | You handle updates, scaling, security | Provider handles it |

## Related Terminology

- **Weights:** the trained numbers that make up a model.
- **Inference engine:** software that runs a model efficiently (for example vLLM or llama.cpp).
- **Fine-tuning:** additional training on your own data.
- **Quantization:** lowering numeric precision to save memory.
- **GPU memory (VRAM):** the main constraint for running models.

## Common Mistakes/Limitations

- **Assuming it is free.** Hardware, electricity and engineering time cost money.
- **Underestimating memory needs.** A model must fit in VRAM or RAM, with extra room for context.
- **Ignoring the license.** Check commercial and acceptable-use terms.
- **Expecting parity with frontier APIs** on every task. Test on your own data.
- **Skipping safety work.** Self-hosting means you own moderation and security.

## Related Topics

- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [Hugging Face](/topics/ai-models/hugging-face)
- [Mistral AI](/topics/ai-models/mistral-ai)
- [DeepSeek](/topics/ai-models/deepseek)

## Summary

Llama is Meta's open-weight model family. You can download, run, host and fine-tune it, trading convenience for control. It suits privacy-sensitive, offline or high-volume uses and supports a huge ecosystem, but you take on infrastructure work and must follow the license. Check Meta's pages for current versions.
