---
description: How to serve models faster and cheaper - batching, KV caching, quantization, speculative decoding, caching and routing. Understand latency, throughput and where the time goes.
difficulty: advanced
keywords: inference optimization, latency, throughput, batching, KV cache, speculative decoding, time to first token, prefix caching, model routing
related: large-language-models/llm-inference, advanced-ai/model-quantization, advanced-ai/gpus-and-tpus, ai-development/pricing-and-cost, ai-development/streaming-responses
---

## Introduction

Training a model happens once. **Inference**, using it, happens on every user request, forever. So even small efficiency gains multiply into big savings. Inference optimization is the craft of getting answers faster and cheaper without making them worse.

## Simple Definition

> **AI inference optimization** is the set of techniques that reduce the time, memory and money needed to generate model outputs.

## Why Is It Important?

- **User experience:** nobody enjoys waiting.
- **Cost:** GPU time is the main bill if you self-host, and token usage is the bill if you use an API.
- **Capacity:** the same hardware serves more users.

## How Does It Work?

### Know your metrics

| Metric | Meaning | Matters for |
|---|---|---|
| Time to first token (TTFT) | Wait before text starts | Chat feel ([Streaming](/topics/ai-development/streaming-responses)) |
| Tokens per second | Speed of generation | Long answers |
| Throughput | Total tokens/sec across all users | Cost per request |
| Latency vs throughput | Often in tension | Tuning choices |

Generation has two phases: **prefill** (read the whole prompt in parallel, compute-heavy) and **decode** (produce one token at a time, memory-bandwidth-heavy). Different tricks help each.

### The main techniques

**1. KV cache.** To produce each new token the model needs the attention keys and values of all earlier tokens. Recomputing them every step would be wasteful, so they are cached. This is standard, but the cache consumes memory that grows with context length and user count.

**2. Batching.** A GPU reading weights to serve one user is mostly idle. Serving many users in one pass shares that read. **Continuous batching** lets new requests join a batch mid-flight instead of waiting for the slowest one, greatly raising throughput.

**3. Quantization.** Smaller weights mean less to read per token, so faster decoding and room for more users. See [Model Quantization](/topics/advanced-ai/model-quantization).

**4. Speculative decoding.** A small, fast "draft" model guesses several tokens ahead; the big model checks them all at once and keeps the correct ones. Output is unchanged but arrives faster, like a junior writing a draft that a senior only reviews.

```mermaid
%% title: Speculative decoding
sequenceDiagram
    autonumber
    participant D as Small draft model
    participant B as Big model
    participant O as Output
    D->>D: Guess several tokens ahead
    D->>B: Proposed tokens
    B->>B: Check all proposed tokens at once
    B->>O: Keep the correct tokens
    B-->>D: Continue from the last accepted token
    Note over D,B: Final output is unchanged, only faster
```

**5. Prompt and prefix caching.** If many requests share a long beginning (system prompt, document), reuse its computed state instead of redoing it. Many API providers offer this as discounted cached input.

**6. Smarter use of models.** Route easy requests to a small model and hard ones to a large one; cap output length; trim prompts; cache whole answers to repeated questions.

```mermaid
%% title: Layers of inference optimization
flowchart TD
    R(["Request"]):::client --> C{"Response cache hit?"}
    C -- "Yes" --> RI(["Return instantly"]):::ok
    C -- "No" --> RO["Router picks model size"]:::service
    RO --> PB["Prefix cache and continuous batching"]:::service
    PB --> M["Quantized model on GPU<br/>KV cache, optional speculative decoding"]:::ai
    M --> S["Streamed tokens"]:::service
    S --> U(["User"]):::client
```

## Real-World Examples

- A support bot caches its long system prompt, cutting both delay and cost on every message.
- An app routes simple FAQ lookups to a [small language model](/topics/advanced-ai/small-language-models) and only escalates complex questions.
- A self-hosted deployment uses continuous batching so one GPU serves dozens of simultaneous chats.

## Practical Applications

If you use hosted APIs, your levers are prompt length, output limits, prompt caching, model choice and streaming ([AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost)). If you self-host, add serving engines that implement continuous batching and KV-cache management, and tune quantization. Open-source serving frameworks exist for this; compare current options.

## Related Terminology

- **Prefill / decode:** the two phases of generation.
- **Paged attention:** managing KV cache memory in blocks to waste less.
- **Distillation:** training a small model to imitate a big one.
- **Autoscaling:** adding or removing servers with demand.
- **P95 latency:** the time that 95 percent of requests beat; shows worst-case feel.

## Common Mistakes / Limitations

- Optimizing without measuring; profile first, using real traffic shapes.
- Chasing average latency and ignoring slow outliers.
- Quantizing or downsizing without re-running your evaluation set.
- Ignoring the KV cache when planning memory for long contexts.
- Over-aggressive response caching that serves stale or user-specific answers to the wrong person.

## Related Topics

- [LLM Inference](/topics/large-language-models/llm-inference)
- [GPUs and TPUs](/topics/advanced-ai/gpus-and-tpus)
- [Small Language Models (SLMs)](/topics/advanced-ai/small-language-models)

## Summary

Inference cost is paid on every request, so it is worth tuning. Cache what repeats (KV, prefixes, answers), batch what can be shared, shrink what you can (quantization, smaller models), and use tricks like speculative decoding for speed. Always measure quality alongside speed.
