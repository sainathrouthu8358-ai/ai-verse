---
description: How quantization shrinks an LLM by storing its numbers with fewer bits, why it lets big models run on small hardware, and what quality you give up.
difficulty: advanced
keywords: quantization, INT8, 4-bit, GGUF, precision, FP16, model compression, memory, llama.cpp, QLoRA
related: large-language-models/parameters-and-model-size, large-language-models/llm-inference, advanced-ai/model-quantization, advanced-ai/lora-and-qlora
---

## Introduction

A 7-billion-parameter model stored at normal precision needs around 14 GB just for its weights. That does not fit on many laptops or phones. **Quantization** is the main trick for making such models smaller and faster, by storing each number less precisely.

## Simple Definition

> **Quantization** reduces the number of bits used to store each model weight (for example from 16 bits to 8 or 4), shrinking memory use and often speeding up inference, at the cost of some accuracy.

An everyday analogy is image compression. A JPEG at moderate quality is far smaller than the raw photo and looks almost identical, but push it too far and artefacts appear.

## Why Is It Important?

- **Fits on cheaper hardware.** A model that needed a data-centre GPU may run on a consumer GPU or laptop.
- **Lower serving cost** and often faster token generation, because less data moves through memory.
- **Enables local and on-device AI** for privacy and offline use.
- Widely used by people running [open-weight models](/topics/ai-models/open-weight-vs-proprietary-models) themselves.

## How Does It Work?

Weights are usually trained as 16-bit floating-point numbers. Quantization maps them onto a coarser grid of values.

```mermaid
%% title: The core idea of quantization
flowchart TD
    A["Original weights (16-bit decimals)"]:::store --> B["Find range of values"]:::service
    B --> C["Map each to nearest of a few levels<br/>(for 4-bit, 16 levels)"]:::service
    C --> D["Store small integers plus a scale factor"]:::store
    D --> E["At run time, rescale as needed"]:::service
    D --> F["Much smaller memory"]:::ok
    E --> G{"Quality good enough<br/>on your own tasks?"}
    G -- "Yes" --> H(["Use the quantized model"]):::ok
    G -- "No" --> I["Try more bits, such as 8-bit"]:::fail
```

A tiny example: weights `0.12, -0.53, 0.98` might be stored as integers `1, -4, 8` with a shared scale of about `0.12`. You lose a little precision (0.98 becomes about 0.96) but each number now needs far fewer bits.

### Memory effect (rough)

| Precision | Bits per weight | Approx. size of a 7B model |
|---|---|---|
| 16-bit | 16 | about 14 GB |
| 8-bit | 8 | about 7 GB |
| 4-bit | 4 | about 3.5 GB |

Real files are slightly larger because of scale factors and some layers kept at higher precision.

### Two main approaches

- **Post-training quantization (PTQ):** take a finished model and compress it. Quick and the most common method.
- **Quantization-aware training:** train with the reduction in mind for better quality, at higher cost.

Popular community formats and tools include GGUF files (used by llama.cpp and tools such as Ollama and LM Studio) and various GPU-oriented methods. The names and best options change often, so look at current documentation.

## Real-World Examples

- A developer runs a 4-bit model on a laptop to prototype an offline assistant.
- A startup serves a quantized model on one GPU instead of two, halving hosting cost.
- A fine-tuning method called QLoRA keeps the base weights in 4-bit so large models can be fine-tuned on modest hardware (see [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora)).

## Practical Applications

- Start with 8-bit or a moderate 4-bit variant and **test on your own tasks**.
- Prefer a larger model at 4-bit over a smaller model at 16-bit when memory is fixed. This often, though not always, gives better quality.
- Use quantized models for local development, edge devices and cost-sensitive serving.

## Related Terminology

- **Precision:** how many bits represent each number.
- **FP16 / BF16:** common 16-bit formats.
- **INT8 / INT4:** 8- and 4-bit integers.
- **Calibration:** using sample data to choose good scaling values.
- **Perplexity:** a common score used to compare quality before and after quantizing.

## Common Mistakes and Limitations

- **Going too low.** Below about 4 bits, quality can drop noticeably, especially for reasoning, maths and non-English text.
- **Trusting benchmarks alone.** Check results on your own tasks.
- **Forgetting working memory.** The KV cache and long contexts still need extra memory beyond the weights.
- **Assuming a guaranteed speed-up.** It depends on hardware and software support.
- **Mixing formats.** A file format must match the runtime you use.

## Related Topics

- [Parameters and Model Size](/topics/large-language-models/parameters-and-model-size)
- [LLM Inference](/topics/large-language-models/llm-inference)
- [Model Quantization](/topics/advanced-ai/model-quantization)

## Summary

Quantization stores model weights with fewer bits, cutting memory and often cost, with a small and usually acceptable quality loss. It makes local and low-cost deployment practical. Pick a moderate level, remember working memory, and always evaluate on your real tasks.
