---
description: LoRA and QLoRA fine-tune big models by training tiny add-on matrices, often on a single GPU. Learn the idea, the memory savings, and an illustrative Hugging Face peft example.
difficulty: advanced
keywords: LoRA, QLoRA, PEFT, adapters, low-rank, rank, 4-bit, bitsandbytes, parameter-efficient fine-tuning
related: advanced-ai/fine-tuning-ai-models, advanced-ai/model-quantization, advanced-ai/gpus-and-tpus, large-language-models/parameters-and-model-size, ai-frameworks/hugging-face-transformers
---

## Introduction

Fully fine-tuning a 7-billion-parameter model means updating 7 billion numbers, and holding extra training data about each of them in GPU memory. That needs expensive multi-GPU machines. **LoRA** and **QLoRA** are tricks that make fine-tuning fit on one modest GPU by changing almost nothing in the model.

## Simple Definition

> **LoRA (Low-Rank Adaptation)** freezes the original model and trains a pair of very small matrices that are added on top. **QLoRA** does the same but keeps the frozen model in 4-bit precision to save even more memory.

These are *parameter-efficient fine-tuning* (PEFT) methods.

## Why Is It Important?

- Trains often under 1 percent of the parameters.
- Needs far less GPU memory, so hobbyists and small teams can tune large models.
- The result is a small file (an **adapter**, often megabytes) rather than a full model copy.
- One base model can serve many adapters, for example one per customer.

## How Does It Work?

### The intuition

Imagine a huge reference book (the base model). Rather than reprinting it with edits, you stick a thin set of sticky-note corrections on certain pages. The book stays unchanged; the notes tweak what you read.

### The math, lightly

A weight matrix inside the model might be 4096 by 4096, which is about 16.8 million numbers. Fine-tuning would learn a change to all of them. LoRA's insight is that the useful change is "simple" and can be written as the product of two skinny matrices:

- Matrix A: 4096 by r
- Matrix B: r by 4096

With rank **r = 8**, that is 2 x 4096 x 8 = 65,536 numbers instead of 16.8 million, about 0.4 percent. During the forward pass the output is the original result plus the small learned correction. After training you can keep the adapter separate or merge it into the base weights.

```mermaid
%% title: LoRA on one layer
flowchart TD
    X(["Input"]):::client --> W["Frozen original weights"]:::store
    X --> A["Small matrix A<br/>trainable"]:::ai
    A --> B["Small matrix B<br/>trainable"]:::ai
    W -- "Output A" --> S["Add the two outputs"]:::service
    B -- "Output B: learned correction" --> S
    S --> Y(["Final output"]):::ok
```

### Adding quantization: QLoRA

QLoRA stores the frozen base model in 4-bit numbers (see [Model Quantization](/topics/advanced-ai/model-quantization)) and trains LoRA adapters in higher precision on top. Memory use for the base weights drops by roughly 4x versus 16-bit, which is what lets a mid-sized model fit on a single consumer-class GPU.

```mermaid
%% title: QLoRA: 4-bit frozen base plus trainable adapters
flowchart TD
    subgraph BASE["Frozen base model"]
        direction TB
        Q["Base weights stored in 4-bit"]:::store
    end
    subgraph AD["Trainable adapters"]
        direction TB
        L["LoRA adapter matrices<br/>higher precision"]:::ai
    end
    D(["Training data"]):::client --> FW["Forward pass"]:::service
    Q --> FW
    L --> FW
    FW --> LS["Compute loss"]:::service
    LS -- "Gradients update only adapters" --> L
    L --> O["Save small adapter file"]:::ok
```

| | Full fine-tuning | LoRA | QLoRA |
|---|---|---|---|
| Weights trained | All | Small adapters | Small adapters |
| Base model precision | Full | Full / 16-bit | 4-bit |
| GPU memory | Very high | Moderate | Low |
| Output file | Whole model | Adapter | Adapter |

## Real-World Examples

- A developer tunes an open model to write WordPress plugin code in a house style using one rented GPU.
- A SaaS company keeps one base model in memory and swaps per-client adapters.
- A hobbyist adapts a chat model to a fictional character's voice overnight.

## Practical Applications

Use LoRA/QLoRA as the default when you fine-tune open-weight models. Pair it with a clean dataset and a held-out evaluation set.

## Code Examples

Illustrative only. Library APIs change, so check the current `peft`, `transformers` and `bitsandbytes` docs before relying on this.

```python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model

# QLoRA-style: load the base model in 4-bit
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)
model = AutoModelForCausalLM.from_pretrained("your-base-model", quantization_config=bnb)

# LoRA settings: rank, scaling, and which layers get adapters
config = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05,
                    target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM")
model = get_peft_model(model, config)
model.print_trainable_parameters()   # shows the tiny trainable fraction
```

Layer names in `target_modules` differ between model families. From here you train with your usual training loop or a trainer class.

## Related Terminology

- **Rank (r):** the width of the skinny matrices; higher means more capacity and more memory.
- **Alpha:** a scaling factor for the adapter's effect.
- **Adapter:** the saved LoRA weights.
- **Merging:** folding an adapter permanently into the base weights.

## Common Mistakes / Limitations

- Setting rank too high "just in case"; start small and increase only if quality is lacking.
- Expecting LoRA to teach large amounts of new knowledge; it is best at style and task adaptation.
- Forgetting that a QLoRA adapter was trained against a quantized base, so mismatched bases can hurt quality.
- Skipping evaluation and trusting the training loss alone.

## Related Topics

- [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models)
- [Model Quantization](/topics/advanced-ai/model-quantization)
- [Parameters and Model Size](/topics/large-language-models/parameters-and-model-size)

## Summary

LoRA freezes the model and learns small low-rank corrections; QLoRA also compresses the frozen model to 4-bit. Together they turn a multi-GPU job into a single-GPU one, with small, swappable adapter files as the result.
