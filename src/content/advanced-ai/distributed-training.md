---
description: When a model or dataset is too big for one GPU, training is split across many. Learn data, model, pipeline and tensor parallelism, plus ZeRO/FSDP, in plain English.
difficulty: advanced
keywords: distributed training, data parallel, model parallel, pipeline parallelism, tensor parallelism, FSDP, ZeRO, DDP, all-reduce, torch.distributed
related: advanced-ai/gpus-and-tpus, advanced-ai/fine-tuning-ai-models, large-language-models/llm-training-process, deep-learning/gradient-descent, large-language-models/parameters-and-model-size
---

## Introduction

Training a large model on a single GPU would take years, or be impossible because it does not fit in memory. **Distributed training** splits the work across many GPUs, sometimes thousands, spread over many machines.

## Simple Definition

> **Distributed training** is training one model using multiple processors that cooperate, by sharing either the data, the model, or both.

## Why Is It Important?

Two walls force it:

1. **Time:** more GPUs finish the same data sooner.
2. **Memory:** training needs far more memory than inference. For each parameter you store the weight, its gradient (see [Gradient Descent](/topics/deep-learning/gradient-descent)), and optimizer state. A rough rule of thumb with common settings is around 16 bytes per parameter, so a 7B model needs roughly 100 GB before counting activations. No single common GPU holds that.

## How Does It Work?

Think of a team grading 10,000 exams. You can give each grader different exams (data parallel), split one very long exam into sections for different graders (model parallel), or set up an assembly line (pipeline).

```mermaid
%% title: Ways to split the work across GPUs
flowchart TD
    subgraph DP["Data parallelism"]
        direction TB
        D1["Full model copy on every GPU"]:::ai --> D2["Each GPU gets different data batches"]:::client
    end
    subgraph PP["Pipeline parallelism"]
        direction TB
        P1["GPU A: layers 1 to 10"]:::ai --> P2["GPU B: layers 11 to 20"]:::ai
    end
    subgraph TP["Tensor parallelism"]
        direction TB
        T1["One layer's matrices"]:::store --> T2["Split across several GPUs"]:::ai
    end
    DP ~~~ PP
    PP ~~~ TP
```

### Data parallelism

Every GPU holds a full copy of the model and processes a different slice of each batch. After computing gradients, GPUs average them using an **all-reduce** operation so all copies stay identical, then each applies the same update. Simple and the most common. It requires the whole model to fit on one GPU.

```mermaid
%% title: Data parallel training step with gradient averaging
sequenceDiagram
    autonumber
    participant G1 as GPU 1 (full model)
    participant G2 as GPU 2 (full model)
    participant G3 as GPU 3 (full model)
    Note over G1,G3: Each GPU receives a different slice of the batch
    G1->>G1: Forward and backward pass
    G2->>G2: Forward and backward pass
    G3->>G3: Forward and backward pass
    G1-->>G3: All-reduce: average gradients
    G2-->>G3: All-reduce: average gradients
    Note over G1,G3: All GPUs now hold the same averaged gradients
    G1->>G1: Apply the same update
    G2->>G2: Apply the same update
    G3->>G3: Apply the same update
```

### Model parallelism

When the model does not fit:

- **Pipeline parallelism:** different groups of layers live on different GPUs. Batches are cut into micro-batches so GPUs are not left idle (idle time is called the "bubble").
- **Tensor parallelism:** a single big matrix multiplication is split across GPUs. Needs very fast links between them.

### Sharding: ZeRO and FSDP

Data parallelism wastes memory by copying everything everywhere. **ZeRO** (from DeepSpeed) and **FSDP** (Fully Sharded Data Parallel, in PyTorch) split weights, gradients and optimizer state across GPUs, gathering pieces just in time. You keep data-parallel simplicity but fit much larger models.

### Communication is the cost

GPUs must exchange data constantly. Fast links inside a machine and fast networking between machines matter as much as the chips. Poor networking makes added GPUs yield diminishing returns.

## Real-World Examples

- Pretraining a frontier LLM uses a mix of all methods at once, called 3D parallelism.
- Fine-tuning a mid-sized model across four GPUs with FSDP.
- Training an image model with simple data parallelism on one machine with 8 GPUs.

## Practical Applications

For most developers: stay on one GPU with [LoRA and QLoRA](/topics/advanced-ai/lora-and-qlora) as long as possible. If you need more, use data parallelism, then FSDP/DeepSpeed, via higher-level tools such as `accelerate` or a trainer library, rather than writing communication code yourself.

## Code Examples

Illustrative skeleton of PyTorch DistributedDataParallel; check current PyTorch docs.

```python
import torch, torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP

dist.init_process_group("nccl")           # one process per GPU
rank = dist.get_rank()
torch.cuda.set_device(rank % torch.cuda.device_count())

model = MyModel().cuda()
model = DDP(model)                        # gradients averaged automatically
# use a DistributedSampler so each process sees different data
```

Launched with a tool like `torchrun --nproc_per_node=4 train.py`.

## Related Terminology

- **Rank / world size:** a process's ID, and the total number of processes.
- **All-reduce:** combine values from all GPUs and give everyone the result.
- **Gradient accumulation:** simulate a big batch by summing several small ones.
- **Mixed precision:** use 16-bit math to save memory and time.
- **Checkpointing:** saving progress so a failed run can resume.

## Common Mistakes / Limitations

- Distributing before you need to; complexity is high and bugs are subtle.
- Ignoring network speed and wondering why scaling is poor.
- Forgetting to shard data, so every GPU sees the same examples.
- Not checkpointing; long runs on many machines will hit a failure.
- Changing batch size across GPUs without adjusting the learning rate.

## Related Topics

- [GPUs and TPUs](/topics/advanced-ai/gpus-and-tpus)
- [LLM Training Process](/topics/large-language-models/llm-training-process)
- [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models)

## Summary

Distributed training spreads a job across many accelerators. Data parallelism copies the model and splits data; pipeline and tensor parallelism split the model; ZeRO and FSDP split the memory overhead. Communication speed is the hidden limit, and most developers should avoid it until one GPU truly is not enough.
