---
description: Small language models are compact LLMs that run cheaply, quickly and even on your own laptop. Learn what they are, how they get good, and when to pick one over a giant model.
difficulty: intermediate
keywords: SLM, small language model, distillation, local LLM, quantization, efficiency, on-device, parameters
related: advanced-ai/model-quantization, advanced-ai/edge-ai-and-on-device-ai, generative-ai/open-source-vs-closed-source, ai-frameworks/ollama
---

## Introduction

When people talk about LLMs they usually mean huge models running in a data center. But there is a quieter trend: **small language models (SLMs)**, which are far smaller yet surprisingly capable at focused jobs. As a web developer, think of it like choosing between a full application server and a tiny serverless function. You do not always need the big one.

## Simple Definition

> A **small language model** is a language model with relatively few parameters (roughly from a few hundred million to a handful of billions), small enough to run on a single consumer machine or modest server.

"Small" is a moving target. What counted as large a few years ago is small today, so treat any size boundary as a rough convention, not a rule.

A **parameter** is one of the learned numbers inside the model. More parameters generally means more memory needed and slower generation.

## Why Is It Important?

- **Cost.** Smaller models need less hardware per request, so serving them is cheaper.
- **Speed.** Fewer calculations per token means lower latency, which matters for autocomplete and voice.
- **Privacy.** Running locally means sensitive text never leaves the device or your network.
- **Offline use.** No network connection or vendor outage to worry about.
- **Control.** You can fine-tune and deploy them yourself.

## How Does It Work?

An SLM is architecturally the same kind of model as a big LLM (a [transformer](/topics/large-language-models/how-llms-work)). The difference is in how it is made small and still useful.

```mermaid
%% title: Common routes to a capable small model
flowchart TD
    subgraph R1["Distillation"]
        direction TB
        T["Large teacher model"]:::ai --> G["Generates or labels training examples"]:::service
        G --> S["Small student model learns from them"]:::ai
    end
    subgraph R2["Better data"]
        direction TB
        CD["Carefully curated training data"]:::store --> SM["Smaller model trained longer on better text"]:::ai
    end
    subgraph R3["Quantization"]
        direction TB
        TM["Trained model"]:::ai --> Q["Fewer bits per number"]:::service
        Q --> F["Fits in less memory"]:::ok
    end
    R1 ~~~ R2
    R2 ~~~ R3
```

1. **Distillation.** A large model acts as a teacher. The small student is trained to imitate its outputs, absorbing much of its behavior in a smaller body.
2. **Better data.** Quality beats quantity. Filtered, well-structured training text lets a small model punch above its size.
3. **Quantization.** Storing each number with fewer bits shrinks memory use. See [Model Quantization](/topics/advanced-ai/model-quantization).
4. **Specialization.** Fine-tuning on one domain (support tickets, SQL, product data) makes a small model strong where it matters.

### Rough trade-offs

| | Small model | Large model |
|---|---|---|
| Cost per request | Low | Higher |
| Latency | Low | Higher |
| Runs locally | Often yes | Rarely |
| Broad knowledge | Limited | Wide |
| Complex multi-step reasoning | Weaker | Stronger |
| Narrow, well-defined tasks | Often good enough | Often overkill |

## Real-World Examples

- **Autocomplete in an editor:** needs answers in milliseconds, so a small model tuned for code is a good fit.
- **Classifying support emails** into categories: a fine-tuned small model can match a big one on this narrow task.
- **Private note summarization** on a laptop, where documents must not be uploaded.
- **Routing:** a small model decides whether a question is easy (answer cheaply) or hard (forward to a bigger model).

## Practical Applications

- Extraction, classification, tagging and formatting tasks.
- Local development and prototyping with tools like [Ollama](/topics/ai-frameworks/ollama), with no API bill.
- Cost-saving "cascades": try the small model first, escalate only when its confidence or a validation check fails.
- Embedded features in desktop and mobile apps (see [Edge AI and On-Device AI](/topics/advanced-ai/edge-ai-and-on-device-ai)).

## Code Examples

An *illustrative* sketch of a cascade. `callSmall` and `callLarge` are placeholders for your own model calls.

```ts
type Answer = { text: string; ok: boolean };

async function answer(question: string): Promise<string> {
  const small: Answer = await callSmall(question); // cheap, fast
  if (small.ok) return small.text;                 // passed our validation check
  const large: Answer = await callLarge(question); // expensive fallback
  return large.text;
}
```

The key design question is how `ok` is decided: a schema check, a length rule, or a classifier. Measure it with real examples (see [Model Evaluation and Benchmarks](/topics/advanced-ai/evaluation-and-benchmarks)).

```mermaid
%% title: Small model first, large model as fallback
flowchart TD
    Q(["Question"]):::client --> S["Call small model: cheap and fast"]:::ai
    S --> V{"Passes validation?<br/>schema, length rule or classifier"}
    V -- "Yes" --> A(["Return small model answer"]):::ok
    V -- "No" --> L["Call large model: expensive fallback"]:::ai
    L --> A2(["Return large model answer"]):::ok
```

## Related Terminology

- **Distillation** — training a small model to mimic a larger one.
- **Parameter count** — a rough size measure, such as "3B" for three billion.
- **Quantization** — lowering numeric precision to save memory.
- **Open-weight model** — a model whose trained weights you can download and run.
- **Latency** — time from request to response.

## Common Mistakes and Limitations

- Assuming a small model will handle open-ended, multi-step reasoning as well as a large one. Test it.
- Judging by a benchmark score instead of your own task data.
- Ignoring the cost of hosting: running your own GPU server all day can cost more than pay-per-use APIs at low volume.
- Skipping safety layers. A local model still needs [guardrails](/topics/advanced-ai/ai-guardrails).
- Forgetting that small models tend to hallucinate more on obscure facts. See [AI Hallucinations](/topics/generative-ai/ai-hallucinations).

## Related Topics

[Model Quantization](/topics/advanced-ai/model-quantization), [Edge AI and On-Device AI](/topics/advanced-ai/edge-ai-and-on-device-ai), [Open-Source vs Closed-Source AI Models](/topics/generative-ai/open-source-vs-closed-source), [Ollama](/topics/ai-frameworks/ollama).

## Summary

- SLMs are compact language models that trade breadth for speed, cost and privacy.
- They get good through distillation, better data, quantization and specialization.
- They shine on narrow tasks and as the cheap first stage of a cascade.
- Always test on your own data; do not assume small equals good enough.
