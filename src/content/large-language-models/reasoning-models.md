---
description: Learn what reasoning models are, how "thinking before answering" works, when they beat standard models, and the trade-offs in cost and latency.
difficulty: intermediate
keywords: reasoning models, chain of thought, thinking tokens, test-time compute, extended thinking, reinforcement learning, latency, cost
related: large-language-models/llm-inference, large-language-models/how-llms-work, ai-agents/planning-and-reasoning, large-language-models/tokens-and-tokenization
---

## Introduction

A standard LLM starts writing its answer immediately. A **reasoning model** first works through the problem, producing a long chain of intermediate steps, and only then gives its final answer. It is like the difference between blurting out an answer and working it out on scratch paper.

## Simple Definition

> A **reasoning model** is an LLM trained to spend extra effort generating step-by-step "thinking" before its final response, which improves results on problems that need multiple steps.

## Why Is It Important?

Regular models often stumble on tasks such as multi-step maths, tricky logic, debugging code or planning. Writing out intermediate steps gives the model room to break down the problem, check itself and try alternatives. For these tasks the improvement can be large. It also changes how you budget for cost and speed.

## How Does It Work?

Because an LLM generates one token at a time, every token it writes becomes input for the next. If it writes helpful intermediate steps, later tokens can rely on them. This idea is known as **chain-of-thought**, and you can even prompt for it ("think step by step").

Reasoning models go further: they are **trained**, often with reinforcement learning that rewards correct final answers, to produce useful reasoning on their own.

```mermaid
%% title: Standard model vs reasoning model
flowchart LR
    subgraph STD["Standard model"]
        direction TB
        S1(["Prompt"]):::client --> S2["Answer directly"]:::ai
    end
    subgraph RSN["Reasoning model"]
        direction TB
        R1(["Prompt"]):::client --> R2["Thinking tokens: plan, try, check"]:::ai
        R2 --> R3["Final answer"]:::ai
    end
```

### Test-time compute

Traditionally, better models came from more training. Reasoning models add a second dial: spend more computation **at answer time** by generating more thinking tokens. Many providers expose a setting for how much to think (a budget or effort level). The exact name and options vary, so check the docs.

### Comparison

| | Standard model | Reasoning model |
|---|---|---|
| Speed to first visible answer | Fast | Slower, thinking comes first |
| Cost per request | Lower | Higher, thinking tokens are usually billed as output |
| Simple chat, rewriting, extraction | Great | Often unnecessary |
| Hard maths, logic, code, planning | Okay | Often much better |
| Settings such as temperature | Adjustable | May be fixed or limited |

Some providers return a summary of the thinking, others hide it. Do not assume the displayed reasoning is a perfect record of how the model reached its answer.

## Real-World Examples

- **Debugging assistant:** finds a subtle bug across several functions by tracing logic step by step.
- **Financial or tax calculation helper:** working through each step reduces arithmetic slips (still verify with code).
- **Agent planning:** an [AI agent](/topics/ai-agents/planning-and-reasoning) that must pick a sequence of actions benefits from deliberate planning.
- **FAQ bot:** a poor fit. A fast standard model answers "what are your opening hours?" just as well.

## Practical Applications

- **Route by difficulty:** quick model for simple requests, reasoning model for hard ones.
- **Limit the thinking budget** to control latency and cost.
- **Show progress:** since the wait is longer, display a "working on it" state or stream the final answer.
- **Use for offline jobs** such as analysis or code review, where waiting is acceptable.

## Related Terminology

- **Chain-of-thought:** intermediate reasoning steps written out.
- **Thinking tokens:** tokens spent on reasoning, often billed like output.
- **Test-time compute:** computation spent while answering.
- **Reinforcement learning:** training by reward for good outcomes.

## Common Mistakes and Limitations

- **Using them for everything.** You pay more and wait longer for no gain on easy tasks.
- **Trusting them blindly.** They can still be wrong and can still hallucinate. Verify important results, for example by running generated code or recalculating numbers.
- **Over-prompting.** Heavy step-by-step instructions can be unnecessary since the model already reasons.
- **Ignoring hidden cost.** Thinking tokens count toward usage even if you never see them.
- **Assuming a fixed definition.** Product names and features change fast; check provider documentation.

## Related Topics

- [LLM Inference](/topics/large-language-models/llm-inference)
- [Planning and Reasoning](/topics/ai-agents/planning-and-reasoning)
- [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)

## Summary

Reasoning models think in written steps before answering, trading speed and cost for accuracy on multi-step problems. They shine on maths, logic, code and planning, and are wasteful for simple chat. Route requests by difficulty, set a thinking budget and still verify the results.
