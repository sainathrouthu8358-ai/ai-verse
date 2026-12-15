---
description: Compare open-weight and proprietary AI models on control, cost, privacy, convenience and capability, with a practical framework for deciding between them.
difficulty: intermediate
keywords: open-weight, open source, proprietary, closed models, self-hosting, license, fine-tuning, vendor lock-in
related: ai-models/meta-llama, ai-models/hugging-face, ai-models/how-to-select-the-right-ai-model, ai-models/comparing-different-ai-models
---

## Introduction

AI models come in two broad flavours. With a **proprietary** model, you call someone else's servers and never see the model itself. With an **open-weight** model, the trained model files are published, so you can download and run them on your own hardware. Neither is universally better; the right choice depends on your project.

## Simple Definition

> **Proprietary models** are accessed only through the owner's API or product. **Open-weight models** have downloadable weights (the learned numbers), subject to a license.

Note that open-weight is not the same as **open source**. Open source normally means code under a license that allows broad use, and often training data and methods too. Many open-weight models share the weights but not the training data, and their licenses can restrict some uses. Always read the license.

## Why Is It Important?

This choice shapes your costs, your privacy position, your engineering workload and how easily you can change providers later.

## How Does It Work?

```mermaid
%% title: Where the model runs
flowchart LR
    subgraph P["Proprietary"]
        direction TB
        P1["Your server"]:::service -- "API request" --> P2["Provider API"]:::external
        P2 --> P3["Provider's GPUs"]:::ai
    end
    subgraph O["Open-weight"]
        direction TB
        O1["Your server"]:::service -- "local request" --> O2["Your own GPUs<br/>or a rented host"]:::external
        O2 --> O3[("Model weights you control")]:::store
    end
```

You can also use open-weight models without owning hardware: many companies host them and sell API access. That gives you open-model flexibility with API convenience, though you lose some of the control.

### Side-by-side comparison

| Factor | Proprietary | Open-weight |
|---|---|---|
| Setup effort | Minimal: get a key, send requests | Higher: servers, GPUs, serving software |
| Peak capability | Often where the most capable models appear, though the gap changes over time | Often close behind, and strong for many tasks |
| Cost at low volume | Pay per use, no fixed cost | Fixed infrastructure cost may be wasteful |
| Cost at high, steady volume | Can grow large | Can be cheaper if you keep hardware busy |
| Privacy and data control | Data goes to a third party, governed by their terms | Data can stay entirely in your environment |
| Customisation | Limited fine-tuning options, depending on provider | Full control: fine-tune, quantize, modify |
| Maintenance | Provider handles scaling and updates | You handle scaling, updates, monitoring |
| Stability | Provider may retire or change models | You can keep a specific version indefinitely |
| Lock-in | Higher | Lower |

## Real-World Examples

- A solo developer building a prototype uses a proprietary API; it is working in an afternoon.
- A hospital group runs an open-weight model inside its own network so patient data never leaves.
- A company with millions of simple daily classifications fine-tunes a small open-weight model and runs it on its own servers to cut cost.

## Practical Applications

A simple decision guide:

| If you need... | Lean toward |
|---|---|
| Fastest start, no infrastructure | Proprietary |
| Highest capability on hard tasks | Test proprietary first |
| Strict data residency or air-gapped use | Open-weight, self-hosted |
| Heavy customisation or fine-tuning | Open-weight |
| Predictable cost at very high volume | Open-weight (after measuring) |
| Offline or on-device use | Open-weight |

A common path: prototype on a proprietary API, build your eval set, then test whether an open-weight model meets the bar. Because many servers offer an OpenAI-compatible interface, switching can be as small as changing a base URL and model name, but expect to retune prompts.

## Code Examples

Keeping the provider behind configuration makes either path possible. Run on the server.

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL, // provider API or your own server
});
```

## Related Terminology

- **Weights:** the learned numbers inside a model.
- **Self-hosting:** running models on infrastructure you control.
- **Fine-tuning:** additional training on your own data.
- **Quantization:** compressing weights to save memory.
- **Inference:** running a model to produce output.

## Common Mistakes and Limitations

- Assuming self-hosting is automatically cheaper. Count GPUs, engineers' time, idle capacity and monitoring.
- Assuming open-weight means unrestricted. Licenses differ.
- Assuming proprietary is automatically safer. Read data-retention and training terms either way.
- Deciding by ideology or hype rather than testing both on your tasks.
- Forgetting security work: self-hosting makes you responsible for protecting the model server and your data.

## Related Topics

- [Meta Llama](/topics/ai-models/meta-llama)
- [Hugging Face](/topics/ai-models/hugging-face)
- [How to Select the Right AI Model](/topics/ai-models/how-to-select-the-right-ai-model)
- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)

## Summary

Proprietary models trade control for convenience and often peak capability; open-weight models trade convenience for control, privacy and customisation. Start with whichever gets you a working prototype fastest, measure on your own data, and let constraints such as privacy, volume and customisation decide when to switch.
