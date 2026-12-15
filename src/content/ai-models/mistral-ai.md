---
description: Meet Mistral AI, the European lab that ships both open-weight models you can download and hosted models you call through an API. Learn where it fits in your toolbox.
difficulty: intermediate
keywords: Mistral, Mistral AI, open-weight, Le Chat, la Plateforme, Mixtral, Codestral, European AI, self-hosting
related: ai-models/meta-llama, ai-models/open-weight-vs-proprietary-models, ai-models/hugging-face, ai-models/cohere
---

## Introduction

Mistral AI is a company based in France that builds language models. It became well known for a simple strategy: release some models for anyone to download, and sell others through a hosted API. That makes it a useful middle ground between fully closed providers and purely community projects.

## Simple Definition

> **Mistral AI** is a model provider that offers **open-weight** models (the trained numbers are published so you can run them yourself) and **hosted** models (you call them over the internet and pay per use).

An *open-weight* model is not always the same as *open source*. You can download and run the weights, but the license decides what you may do with them, and the training data is usually not shared.

## Why Is It Important?

- **Choice of deployment.** You can start with the hosted API and later move to self-hosting if privacy or cost requires it.
- **European provider.** Teams with data-residency or regulatory concerns in Europe often evaluate Mistral for that reason.
- **Efficient models.** Mistral has a reputation for strong quality at small sizes, which means cheaper and faster inference.

## How Does It Work?

Mistral publishes models in a few broad groups. Names and versions change often, so check the official docs for the current list.

| Group | What it is for | How you usually get it |
|---|---|---|
| General chat models (small to large tiers) | Text generation, reasoning, tool use | Hosted API, some open-weight |
| Code-focused models | Completion and code editing | Hosted API, some open-weight |
| Embedding models | Turning text into vectors for search | Hosted API |
| Multimodal / vision models | Understanding images alongside text | Hosted API, some open-weight |

Some of its models use a **mixture-of-experts** design: the model contains many specialist sub-networks and only activates a few for each token. This keeps the cost of each response closer to a smaller model while keeping quality closer to a larger one.

```flow
title: Two ways to use Mistral
Your app -> Mistral hosted API -> Response
Download open weights -> Your own GPU or cloud server -> Your app
```

## Real-World Examples

- A startup in Europe uses the hosted API for a support chatbot because it prefers an EU-based provider.
- A company with strict privacy rules downloads an open-weight model and runs it inside its own network.
- A developer tool uses a code-specialised model for autocomplete suggestions.

## Practical Applications

- Chat assistants and summarisation where a small, fast model is enough.
- Retrieval-augmented generation (RAG) using Mistral embedding models plus a chat model.
- Function calling and structured JSON output for automation workflows.
- Prototyping through the hosted API, then evaluating self-hosting for scale.

## Code Examples

Mistral's chat endpoint follows the familiar chat pattern: a list of messages in, a message out. This sketch uses plain `fetch` from a server-side route so the key never reaches the browser. Confirm the URL and model name in the official docs, since model names change.

```javascript
// server-side only
const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
  },
  body: JSON.stringify({
    model: "<model-name-from-docs>",
    messages: [{ role: "user", content: "Explain tokens in one sentence." }],
  }),
});
const data = await res.json();
console.log(data.choices[0].message.content);
```

## Related Terminology

- **Open-weight:** the model files are downloadable.
- **Self-hosting:** running a model on hardware you control.
- **Mixture of experts (MoE):** a design that activates only part of the model per token.
- **Inference:** running a trained model to get an answer.

## Common Mistakes and Limitations

- Assuming "open" means "free for any use". Read the license of each model; some allow commercial use freely and others do not.
- Self-hosting without budgeting for GPUs, monitoring and updates.
- Hard-coding model names. Providers retire models; keep the name in configuration.
- Expecting every feature (vision, tools, huge context) in every model. Capabilities differ per model.

## Related Topics

- [Meta Llama](/topics/ai-models/meta-llama)
- [Hugging Face](/topics/ai-models/hugging-face)
- [Cohere](/topics/ai-models/cohere)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)

## Summary

Mistral AI gives you two doors: a hosted API for convenience and open weights for control. It is a strong candidate when you want efficient models, a European provider, or the option to self-host later. Always check the current model list, license and docs before committing.
