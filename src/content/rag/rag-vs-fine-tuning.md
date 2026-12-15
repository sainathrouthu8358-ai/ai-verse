---
description: RAG adds knowledge at question time; fine-tuning changes how a model behaves. Learn the differences, a decision table, and when to combine them.
difficulty: intermediate
keywords: RAG vs fine-tuning, fine-tuning, knowledge, behavior, style, freshness, cost, hallucination, decision
related: rag/introduction-to-rag, rag/why-rag, advanced-ai/fine-tuning-ai-models, large-language-models/pretraining-vs-fine-tuning, rag/rag-architecture
---

## Introduction

A common beginner question: "I want the AI to know my company's documents. Should I fine-tune a model or use RAG?" The short answer is that they solve different problems. An analogy: **RAG is an open-book exam** (the model looks things up), while **fine-tuning is extra schooling** (the model's habits and skills change). If you need facts, give it a book. If you need a different way of working, send it to school.

## Simple Definition

> **RAG** supplies knowledge at question time by retrieving documents into the prompt. **Fine-tuning** continues training a model on examples so its behaviour (style, format, skill) changes permanently.

## Why Is It Important?

Picking wrongly wastes weeks. Teams often fine-tune to "teach facts", then find the model still hallucinates and the facts are stale the next month. Others use RAG when they really needed consistent tone or output format.

## How Does It Work?

```flow
title: Where the knowledge lives
RAG: Documents -> Vector store -> Retrieved at question time -> Prompt -> Model
Fine-tuning: Example pairs -> Training run -> Updated model weights -> Model
```

- **RAG** changes the *input*. The model stays the same. Update a document and the next answer reflects it.
- **Fine-tuning** changes the *model*. Knowledge is stored diffusely in weights, which is hard to inspect, update or cite. See [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models) and [Pretraining vs Fine-Tuning](/topics/large-language-models/pretraining-vs-fine-tuning).

```mermaid
%% title: RAG or fine-tuning: decision flow
flowchart TD
    S(["Model gives poor results"]):::client --> P{"Does better prompting<br/>fix it?"}
    P -- "Yes" --> OK1(["Keep prompting"]):::ok
    P -- "No" --> W{"What is the problem?"}
    W -- "Missing, private or<br/>changing knowledge" --> R["Use RAG"]:::service
    W -- "Behaviour: format, style,<br/>narrow task, cost at scale" --> F["Consider fine-tuning"]:::ai
    W -- "Both" --> C["Combine: fine-tuned model<br/>fed by RAG for facts"]:::service
    R --> N{"Need citations or<br/>per-user access?"}
    N -- "Yes" --> OK2(["RAG fits well"]):::ok
    N -- "No" --> OK3(["RAG is still the faster start"]):::ok
```

### Decision table

| Question | Prefer RAG | Prefer fine-tuning |
|---|---|---|
| Need up-to-date or frequently changing facts? | Yes | No |
| Need citations and traceability? | Yes | Hard |
| Private documents with access control? | Yes (filter per user) | Risky, data baked in |
| Need a consistent tone, brand voice or format? | Partly (prompting) | Yes |
| Need a specialised skill or classification style? | Rarely | Yes |
| Want to reduce hallucinations on your content? | Yes | Not reliably |
| Small team, fast start? | Yes | Slower |
| Very short prompts at huge scale (cost per call)? | Larger prompts | Can shorten prompts |

### Rules of thumb

1. Start with prompting. Often enough.
2. Add RAG when the problem is **missing knowledge**.
3. Consider fine-tuning when the problem is **behaviour**: format, style, narrow task accuracy, or latency and cost at scale.
4. Combine them when both matter, for example a fine-tuned model that writes in your support style, fed by RAG for the facts.

## Real-World Examples

- **Product support bot:** RAG over help articles. Prices and policies change weekly.
- **Legal clause classifier:** fine-tuning on thousands of labelled clauses; the task is a skill, not a lookup.
- **Brand-voice writer:** fine-tuned or well-prompted for tone, plus RAG for product facts.
- **Medical-coding assistant:** fine-tuning for the coding conventions, RAG for the current code book.

## Practical Applications

Most application developers should reach for RAG first: it needs no training data, no GPU time, and it is easy to debug (read the retrieved chunks). Fine-tuning becomes attractive later, once you have hundreds or thousands of high-quality examples and a clear behavioural gap that prompts cannot close.

## Code Examples

The difference shows up in where the data goes. With RAG, your facts go into the prompt:

```python
# RAG: knowledge arrives at question time
messages = [{"role": "user", "content": f"<sources>{retrieved_text}</sources>\n\nQuestion: {question}"}]
```

With fine-tuning, you prepare many example conversations (commonly one JSON object per line, in the format your provider specifies), then run a training job:

```json
{"messages": [{"role": "user", "content": "Customer asks for a refund after 40 days."}, {"role": "assistant", "content": "Thanks for reaching out. Our refund window is 30 days, but let me see what I can do..."}]}
```

Each line teaches a pattern of behaviour. Exact file formats and APIs differ per provider, so follow their current fine-tuning guide.

## Related Terminology

- **Weights:** the numbers inside a model that training changes.
- **Parametric knowledge:** what the model stored during training.
- **Non-parametric knowledge:** what you retrieve from outside the model.
- **Prompt engineering:** steering behaviour with instructions and examples.
- **Catastrophic forgetting:** losing earlier skills after narrow training.

## Common Mistakes

- Fine-tuning to inject facts that change often.
- Assuming a fine-tuned model will not hallucinate on your data.
- Using RAG to fix style problems that a prompt or fine-tune would solve better.
- Fine-tuning with a small, noisy dataset.
- Treating the two as rivals instead of complements.

## Related Topics

[Introduction to RAG](/topics/rag/introduction-to-rag), [Why RAG Is Needed](/topics/rag/why-rag), [Fine-Tuning AI Models](/topics/advanced-ai/fine-tuning-ai-models), [RAG Architecture](/topics/rag/rag-architecture).

## Summary

- RAG adds knowledge at question time; fine-tuning changes behaviour.
- Choose RAG for fresh, private, citable facts; fine-tuning for style, format and narrow skills.
- Start with prompting, then RAG, then fine-tuning if a behavioural gap remains.
- They combine well.
