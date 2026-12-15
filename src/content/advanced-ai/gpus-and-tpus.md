---
description: Why AI runs on GPUs and TPUs instead of ordinary CPUs - parallel math, memory bandwidth, and how to size hardware for a model. Includes a back-of-envelope memory calculation.
difficulty: intermediate
keywords: GPU, TPU, CPU, accelerator, VRAM, memory bandwidth, matrix multiplication, CUDA, tensor cores
related: advanced-ai/distributed-training, advanced-ai/model-quantization, advanced-ai/ai-inference-optimization, large-language-models/parameters-and-model-size, large-language-models/llm-inference
---

## Introduction

Neural networks are, at heart, enormous piles of multiplication and addition. A normal CPU does a few complicated things very quickly. A **GPU** does thousands of simple things at the same time, which is exactly what AI needs.

## Simple Definition

> **GPUs and TPUs** are accelerator chips built for massively parallel math. GPUs (graphics processing units) began in video games; TPUs (tensor processing units) are chips designed specifically for neural network math.

## Why Is It Important?

Hardware decides what you can run, how fast, and what it costs. Understanding it helps you answer practical questions: Will this model fit? Why is my response slow? Should I rent or call an API?

## How Does It Work?

### Why parallelism wins

Imagine adding 1,000 pairs of numbers. A CPU is a brilliant mathematician working through them mostly one after another. A GPU is a stadium of 10,000 students each adding one pair at once. Model layers are huge matrix multiplications, which split perfectly across that crowd.

| | CPU | GPU | TPU |
|---|---|---|---|
| Cores | Few, powerful | Thousands, simple | Matrix units, specialized |
| Strength | General tasks, branching logic | Parallel math, flexible | Large-scale tensor workloads |
| Ecosystem | Everywhere | Broad software support | Tied to specific cloud and frameworks |

Modern GPUs also have specialized units for low-precision matrix math, which is one reason [quantization](/topics/advanced-ai/model-quantization) speeds things up.

### Memory is the real constraint

A GPU has its own fast memory called **VRAM**. The whole model must usually sit there. Two numbers matter:

- **Capacity:** does the model fit?
- **Bandwidth:** how fast can weights be read? Generating each token requires reading essentially all weights, so for chat, speed is often limited by memory bandwidth, not raw compute.

```flow
title: Where a token's time goes
Weights in VRAM -> Streamed to compute units -> Matrix math -> Next token
(Slow step is usually the streaming, not the math)
```

### Back-of-envelope sizing

```python
# Illustrative estimate; real usage is higher
def vram_estimate_gb(params_billion, bits=16, overhead=1.2):
    weights = params_billion * 1e9 * bits / 8 / 1e9
    return weights * overhead       # overhead for KV cache, activations

print(vram_estimate_gb(7, 16))   # ~16.8 GB
print(vram_estimate_gb(7, 4))    # ~4.2 GB
```

Long contexts and many simultaneous users grow the KV cache (the attention memory), so leave headroom.

## Real-World Examples

- A developer runs a small model on a laptop GPU or CPU for private experiments.
- A startup rents cloud GPUs by the hour for fine-tuning, then shuts them down.
- A large lab trains on clusters of thousands of accelerators ([Distributed Training](/topics/advanced-ai/distributed-training)).

## Practical Applications

- **Prototyping:** call a hosted API; no hardware needed.
- **Fine-tuning:** rent a single cloud GPU and use [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora).
- **Self-hosting:** estimate VRAM, choose a quantization level, and load-test.
- **Buy vs rent:** renting suits spiky or experimental work; owning pays off only with steady heavy use.

## Related Terminology

- **CUDA:** NVIDIA's software platform for GPU computing; other vendors have equivalents.
- **FLOPs:** floating-point operations, a measure of compute.
- **Tensor cores / matrix units:** hardware blocks for matrix multiplication.
- **NPU:** a neural processing unit, the small accelerator in many phones and laptops ([Edge AI and On-Device AI](/topics/advanced-ai/edge-ai-and-on-device-ai)).
- **Throughput vs latency:** total work per second versus time for one result.

## Common Mistakes / Limitations

- Counting only weight size and forgetting KV cache and activations.
- Buying on peak compute numbers when bandwidth is the bottleneck.
- Leaving rented GPUs running idle, which is an expensive way to learn.
- Assuming more GPUs scale linearly; networking and software overhead intervene.
- Hardware choices date quickly; compare current options rather than memorizing models.

## Related Topics

- [AI Inference Optimization](/topics/advanced-ai/ai-inference-optimization)
- [Distributed Training](/topics/advanced-ai/distributed-training)
- [Parameters and Model Size](/topics/large-language-models/parameters-and-model-size)

## Summary

AI runs on accelerators because its math is massively parallel. VRAM capacity decides whether a model fits and memory bandwidth often decides how fast it talks. Estimate memory before you commit, quantize to fit, and rent before you buy.
