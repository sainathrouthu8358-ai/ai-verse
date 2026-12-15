---
description: A practical look at quantization - INT8 and INT4 formats, GPTQ, AWQ and GGUF at a conceptual level, the quality-versus-size trade-off, and the tools used to run quantized models.
difficulty: advanced
keywords: quantization, INT8, INT4, FP16, GPTQ, AWQ, GGUF, bitsandbytes, llama.cpp, post-training quantization, calibration
related: large-language-models/quantization, advanced-ai/lora-and-qlora, advanced-ai/ai-inference-optimization, advanced-ai/gpus-and-tpus, ai-frameworks/ollama
---

## Introduction

The concept article [Quantization](/topics/large-language-models/quantization) explains the core idea: store a model's numbers with fewer bits. This article is the practical follow-up. Which formats exist, what the trade-offs look like, and how to actually run a quantized model.

## Simple Definition

> **Model quantization** converts a model's weights (and sometimes its working memory) from high-precision numbers into lower-precision ones, such as 8-bit or 4-bit integers, to shrink it and speed it up.

## Why Is It Important?

Memory is the usual bottleneck. A back-of-envelope rule: memory for weights is parameters times bytes per parameter.

| Format | Bytes per weight | A 7B model needs about |
|---|---|---|
| FP32 | 4 | 28 GB |
| FP16 / BF16 | 2 | 14 GB |
| INT8 | 1 | 7 GB |
| INT4 | 0.5 | 3.5 GB |

That is the difference between needing a data-center GPU and running on a laptop. (Real files are slightly bigger because of extra scaling data and non-weight memory.)

## How Does It Work?

### Intuition

Think of a photo saved at fewer colors. Fewer colors means a smaller file, and for most photos you barely notice. Quantization does the same for numbers: it rounds each weight to the nearest value in a smaller set.

### A tiny example

Suppose weights range from -1.0 to 1.0 and we use 8 levels (3 bits). The step is about 0.29, so a weight of 0.37 becomes 0.43 (the nearest level). That small rounding error is the "noise" quantization adds. Across billions of weights the errors mostly average out, but not always.

To keep errors small, weights are quantized in small **groups** (for example 64 or 128 at a time), each with its own **scale factor**.

```mermaid
%% title: Quantizing a model and shipping it
flowchart TD
    M["Trained model<br/>16-bit weights"]:::store --> W{"When to quantize?"}
    W -- "After training: PTQ" --> C["Convert weights in groups<br/>with scale factors"]:::service
    W -- "During training: QAT" --> QT["Train while simulating low precision"]:::ai
    C --> Q["8-bit or 4-bit model"]:::store
    QT --> Q
    Q --> K{"Quality on your tasks<br/>close to the original?"}
    K -- "No: try other method or bits" --> W
    K -- "Yes" --> S(["Ship the smaller model"]):::ok
```

### When quantization happens

- **Post-training quantization (PTQ):** compress an already-trained model. Cheap and the most common.
- **Quantization-aware training (QAT):** train while simulating low precision so the model adapts. Better quality, more work.

### Common methods, conceptually

```mermaid
%% title: Choosing a quantized format
flowchart TD
    S{"What are you doing?"}
    S -- "Running on CPU, laptop or Ollama" --> G["GGUF"]:::service
    S -- "Serving on a GPU for speed" --> P["GPTQ or AWQ"]:::service
    S -- "Fine-tuning on a small GPU" --> B["bitsandbytes 4-bit (QLoRA)"]:::service
```

- **GPTQ:** quantizes layer by layer, using a small calibration dataset to pick roundings that minimize output error.
- **AWQ:** notices that a small fraction of weights matter most (judged by typical activations) and protects them, so 4-bit holds quality well.
- **GGUF:** a file format used by `llama.cpp` and friends, designed for CPU and mixed CPU/GPU inference. Variants (named like Q4 or Q8 with suffixes) trade size against quality.
- **bitsandbytes:** a library that quantizes on the fly when loading a model, handy for [QLoRA](/topics/advanced-ai/lora-and-qlora).

Method names and variants evolve quickly, so check current docs.

## Real-World Examples

- A developer runs a chat model locally through [Ollama](/topics/ai-frameworks/ollama) or [LM Studio](/topics/ai-frameworks/lm-studio); those downloads are usually 4-bit GGUF files.
- A company serves a 4-bit model on one GPU instead of two, halving hardware cost.
- An app stores a small quantized model for on-device use.

## Practical Applications

1. Pick the largest model that fits your memory *after* quantizing; a bigger 4-bit model often beats a smaller 16-bit one.
2. Test on your own tasks, not just generic scores.
3. Combine with serving tricks in [AI Inference Optimization](/topics/advanced-ai/ai-inference-optimization).

## Code Examples

Illustrative only; check current `transformers` and `bitsandbytes` documentation.

```python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

config = BitsAndBytesConfig(load_in_8bit=True)   # or load_in_4bit=True
model = AutoModelForCausalLM.from_pretrained(
    "your-model-name", quantization_config=config, device_map="auto"
)
```

And a rough memory estimator:

```python
def weights_gb(params_billion, bits):
    return params_billion * 1e9 * bits / 8 / 1e9

print(weights_gb(7, 16), weights_gb(7, 4))   # 14.0 3.5
```

## Related Terminology

- **Precision / bit width:** how many bits represent each number.
- **Calibration data:** sample inputs used to choose good roundings.
- **Scale and zero-point:** values that map integers back to real numbers.
- **Outliers:** unusually large weights or activations that are hard to quantize.
- **KV cache quantization:** compressing the model's attention memory as well as the weights.

## Common Mistakes / Limitations

- Assuming all 4-bit models are equal; method and calibration matter.
- Going below 4 bits and being surprised by quality drops, especially in reasoning, math and code.
- Judging quality only by a single benchmark rather than your own test set.
- Forgetting that memory also holds the KV cache and activations, not just weights.
- Expecting a speedup everywhere; it depends on hardware support for the format.

## Related Topics

- [Quantization](/topics/large-language-models/quantization) (the concept)
- [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora)
- [AI Inference Optimization](/topics/advanced-ai/ai-inference-optimization)

## Summary

Quantization trades a small amount of accuracy for large savings in memory and often speed. 8-bit is nearly free; 4-bit is the sweet spot for many uses; below that, test carefully. Pick the format by where you will run it: GGUF for local and CPU, GPTQ or AWQ for GPU serving, bitsandbytes for quick loading and QLoRA.
