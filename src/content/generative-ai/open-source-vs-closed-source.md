---
description: Compare self-hosting open-weight AI models with calling closed vendor APIs, covering cost, privacy, control and how to choose for your project.
difficulty: beginner
keywords: open source, open weights, closed source, API, self-hosting, license, privacy, vendor lock-in, Hugging Face
related: generative-ai/introduction-to-generative-ai, large-language-models/introduction-to-large-language-models, advanced-ai/fine-tuning-ai-models, generative-ai/ai-hallucinations
---

## Introduction

When you add AI to a website, you face an early choice: use a model hosted by a company through an API, or download a model and run it yourself. It is similar to the WordPress choice between a hosted service and self-hosting your own site: convenience versus control.

## Simple Definition

> **Closed-source (proprietary) models** are accessed through a vendor's API; you cannot see or download the model itself. **Open models** publish their trained numbers (the **weights**) so you can download, run and often customize them.

A **weight** is one of the billions of learned numbers that make up the model.

A nuance: "open source" is used loosely. Most popular releases are really **open-weight**: you get the weights and a license, but not necessarily the training data or full training code. Licenses vary, and some restrict commercial use or very large companies, so always read the license.

## Why Is It Important?

This choice affects your costs, your customers' data privacy, your reliability, and how hard it is to switch later. It is one of the first architecture decisions in any AI feature.

## How Does It Work?

```mermaid
%% title: Two ways to use a model: closed API vs open weights
flowchart LR
    subgraph CL["Closed model"]
        direction TB
        C1["Your server"]:::service -- "HTTPS call" --> C2["Vendor hosts the model"]:::external
        C2 -- "Response" --> C1
    end
    subgraph OP["Open model"]
        direction TB
        O1["Your server"]:::service -- "Request" --> O2["Your GPU or rented host runs the model"]:::ai
        O2 -- "Response" --> O1
    end
```

**Closed:** you send text to the vendor, they run the model on their hardware, you pay per use (typically by tokens, the small text chunks models read), and you get an answer. You need an API key stored securely on your server.

**Open:** you download weights from a hub such as Hugging Face, and run them with a serving tool on your own GPU, a rented cloud machine, or a managed host that serves open models. You handle updates, scaling and monitoring.

## Comparison

| Factor | Closed (API) | Open (self-hosted) |
|---|---|---|
| Setup | Minutes | Hours to weeks |
| Top capability | Often leading on hardest tasks | Often close, especially at smaller sizes |
| Cost shape | Pay per use, no hardware | Fixed hardware or hosting, cheap at high volume |
| Privacy | Data goes to a vendor (check terms) | Data can stay on your servers |
| Customization | Limited fine-tuning options | Full fine-tuning and modification |
| Maintenance | Vendor handles it | You handle it |
| Lock-in | Higher; model may change or retire | Lower; you keep the weights |
| Offline use | No | Yes |

## Real-World Examples

- **Startup prototype:** uses a closed API to ship a chatbot in a weekend.
- **Hospital or law firm:** runs an open model on private servers so documents never leave the building.
- **High-volume e-commerce tagging:** a small open model labels millions of products cheaply on its own GPUs.
- **WordPress agency:** calls a closed API for a client's occasional content assistant, since traffic is low and maintenance should be zero.
- **Mobile app:** a tiny open model running on the device for offline features.

## Practical Applications

A common pattern is to **start closed, then optimize**:

1. Prototype with an API to prove the feature has value.
2. Measure quality, volume and cost.
3. If volume is large, data is sensitive, or you need custom behavior, test an open model on the same examples.
4. Keep your code behind a thin wrapper function so swapping models is easy.

## Code Examples

Many open-model servers expose an API shaped like the popular chat APIs, so switching can be a one-line configuration change. This Node.js sketch shows the wrapper idea; run it on the server.

```javascript
// npm install openai   (the SDK works with any compatible endpoint)
import OpenAI from "openai";

// Read endpoint and key from environment variables, never from the browser.
const client = new OpenAI({
  baseURL: process.env.LLM_BASE_URL, // vendor URL OR your self-hosted server URL
  apiKey: process.env.LLM_API_KEY,
});

export async function ask(question) {
  const res = await client.chat.completions.create({
    model: process.env.LLM_MODEL,
    messages: [{ role: "user", content: question }],
  });
  return res.choices[0].message.content;
}
```

Step by step: the base URL decides where requests go, a hosted vendor or your own machine. The model name and key also come from configuration. Your application calls only `ask()`, so changing provider means changing environment variables and re-testing quality, not rewriting the app. Not every provider is compatible, so test before relying on this.

## Related Terminology

- **Open-weight:** weights are downloadable, training details may not be.
- **Self-hosting:** running the model on infrastructure you control.
- **Inference:** using a trained model to produce answers.
- **Quantization:** shrinking weights to lower precision so a model fits on smaller hardware.
- **Vendor lock-in:** being hard to move away from a provider.
- **License:** the legal terms for using a model.

## Common Mistakes/Limitations

- **Assuming open means free.** GPUs, engineers' time and monitoring cost money.
- **Ignoring licenses.** Commercial and redistribution rules differ per model.
- **Choosing by hype.** Test candidates on your own real examples, not leaderboards alone.
- **Underestimating ops.** Self-hosting means uptime, security patches and scaling are yours.
- **Leaking keys.** API keys in frontend code can be stolen and abused.
- **Skipping privacy review.** Read how a vendor stores and uses your data before sending customer information.
- **Hard-coding one provider.** Isolate model calls behind your own function.

## Related Topics

- [Introduction to Generative AI](/topics/generative-ai/introduction-to-generative-ai)
- [Introduction to Large Language Models](/topics/large-language-models/introduction-to-large-language-models)
- [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models)
- [AI Hallucinations](/topics/generative-ai/ai-hallucinations)

## Summary

Closed models offer convenience and strong performance with pay-per-use pricing but less control. Open-weight models give privacy, customization and lower per-unit cost at scale, but you own the operations. Begin with whichever lets you validate the idea fastest, keep your integration swappable, check licenses and data policies, and decide using your own tests.
