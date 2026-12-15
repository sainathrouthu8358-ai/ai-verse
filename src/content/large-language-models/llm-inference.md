---
description: How a trained LLM generates text one token at a time, what makes it slow and expensive, and the practical levers developers have to control speed and cost.
difficulty: intermediate
keywords: inference, generation, autoregressive, decoding, latency, throughput, KV cache, batching, GPU, time to first token
related: large-language-models/prompt-processing, large-language-models/temperature-and-top-p, large-language-models/quantization, advanced-ai/ai-inference-optimization
---

## Introduction

Training builds a model once. **Inference** is what happens every time someone uses it. Every chatbot reply, summary or code suggestion is an inference run, and at scale it is where most of the ongoing cost and waiting time lives.

## Simple Definition

> **Inference** is running a trained model to produce output for new input. For an LLM, that means generating the answer one token at a time.

## Why Is It Important?

- It sets the **latency** your users feel.
- It is the main driver of your **bill**, since hosted providers charge per token processed and generated.
- It decides what hardware you need if you self-host.
- Knowing its shape helps you design faster, cheaper features.

## How Does It Work?

LLMs are **autoregressive**: each new token depends on all the tokens before it, including the ones the model just wrote.

```mermaid
%% title: The generation loop
flowchart TD
    P(["Prompt tokens"]):::client --> PF["Prefill: read the whole prompt in one pass"]:::ai
    PF --> PR["Predict: probabilities for the next token"]:::ai
    PR --> SA["Sample one token"]:::service
    SA --> AP["Append token to the text"]:::service
    AP --> ST{"Stop token or length limit?"}
    ST -- "No: repeat" --> PR
    ST -- "Yes" --> DN(["Finished answer"]):::ok
```

1. **Prefill.** The prompt is read in one parallel pass ([Prompt Processing](/topics/large-language-models/prompt-processing)).
2. **Predict.** The model outputs probabilities over its vocabulary.
3. **Sample.** One token is chosen using settings such as [temperature and top-p](/topics/large-language-models/temperature-and-top-p).
4. **Append and repeat.** The new token joins the text and the loop runs again, until the model emits an end marker or hits your maximum length.

### Why generation is slow

Each token needs a full pass through the model, and passes cannot be run in parallel for a single answer because every token needs the previous one. The bottleneck is often **memory bandwidth**: the GPU must move billions of weights through its processors for every token. That is why bigger models are slower and why [quantization](/topics/large-language-models/quantization) helps.

### Speed-up techniques

| Technique | Idea |
|---|---|
| KV cache | Remember past attention results so they are not recomputed |
| Batching | Serve many users' requests together on one GPU |
| Quantization | Store weights with fewer bits |
| Speculative decoding | A small model drafts tokens, a big one verifies them in bulk |
| Smaller model | Fewer parameters to move per token |
| Prompt caching | Reuse processing of repeated prefixes |

Hosted providers apply many of these for you; self-hosting tools such as vLLM or llama.cpp implement them too.

## Real-World Examples

- **Chat widget:** users care about time to first token, so you stream output.
- **Overnight product-description job:** latency does not matter, so you can use cheaper batch options if your provider offers them.
- **On-device assistant:** a small quantized model runs locally, trading some quality for privacy and zero per-token fees.

## Practical Applications

- **Cap output length** with a maximum-token setting so runaway answers do not cost you.
- **Stream** responses ([Streaming AI Responses](/topics/ai-development/streaming-responses)).
- **Right-size the model** for each task.
- **Track input and output tokens** per feature. Output tokens are typically priced higher than input tokens, so concise answers save money. Check your provider's current pricing page.

## Related Terminology

- **Latency:** delay for one request.
- **Throughput:** total tokens served per second across all users.
- **Tokens per second:** generation speed.
- **Decoding:** the generate-next-token phase.
- **Stop sequence:** text that tells generation to end.

## Common Mistakes and Limitations

- **Treating output length as free.** Long answers cost both time and money.
- **Ignoring tail latency.** A few slow requests can ruin the experience.
- **Optimising throughput when the problem is latency**, or the reverse. They trade off against each other.
- **Assuming local is always cheaper.** GPUs, ops work and idle time add up.

## Related Topics

- [Prompt Processing](/topics/large-language-models/prompt-processing)
- [Quantization](/topics/large-language-models/quantization)
- [AI Inference Optimization](/topics/advanced-ai/ai-inference-optimization)

## Summary

Inference is the repeated loop of reading a prompt, predicting a token, sampling it and appending it. Its sequential nature and memory demands make it the main source of delay and cost. Use streaming, token limits, the smallest suitable model and caching, and measure tokens per feature.
