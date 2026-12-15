---
description: A step-by-step decision process for matching an AI model to your use case, with a framework for tiers, constraints and when to use more than one model.
difficulty: intermediate
keywords: choose model, model selection, decision framework, model tiers, routing, fallback, cost, latency, privacy
related: ai-models/comparing-different-ai-models, ai-models/open-weight-vs-proprietary-models, ai-models/introduction-to-ai-models, ai-development/understanding-ai-apis
---

## Introduction

"Which model should I use?" has no permanent answer, because the options change monthly. What stays stable is the process. This article gives you a decision method you can reuse every time you start a feature or revisit a choice.

## Simple Definition

> **Model selection** is choosing the cheapest, fastest model that meets your quality bar and respects your constraints, rather than the most powerful model available.

## Why Is It Important?

Model choice affects your bill, your response time, your privacy obligations and your user experience. Picking the biggest model "to be safe" can make an app slow and expensive. Picking too small can make it unreliable. A deliberate choice is cheap insurance.

## How Does It Work?

Work through four steps.

```mermaid
%% title: Selection process
flowchart TD
    A(["Start"]):::client --> B["1. Define the task and quality bar"]:::service
    B --> C["2. List hard constraints"]:::service
    C --> D["3. Shortlist 2 to 4 candidates<br/>start at the smallest tier"]:::service
    D --> E["4. Test on your own eval set"]:::ai
    E --> F{"Meets the quality bar?"}
    F -- "No: move up a tier or change candidates" --> D
    F -- "Yes" --> G(["Pick the winner, keep a runner-up as fallback"]):::ok
```

### Step 1: Define the task

Write one sentence: input, output, and what "good" means. Is it classification, extraction, summarising, chat, coding, or multi-step agent work? Simple tasks like tagging or extraction rarely need a top-tier model.

### Step 2: List hard constraints

These can eliminate options before any testing.

| Constraint | Questions |
|---|---|
| Privacy and compliance | Can data leave your servers? Which regions are required? Does the provider train on your data? |
| Latency | Is it interactive (needs fast first token) or a background job? |
| Budget | What is the acceptable cost per request or per user? |
| Context size | How long are the typical and worst-case inputs? |
| Features | Vision, audio, tool calling, structured output, fine-tuning? |
| Hosting | Hosted API only, or must you self-host? |

Constraints narrow the field before you test anything. A typical way they combine:

```mermaid
%% title: Hard constraints narrow the shortlist
flowchart TD
    A["Task and quality bar defined"]:::service --> B{"Can data leave your servers?"}
    B -- "No" --> C["Self-hosted open-weight model<br/>or provider with suitable data terms"]:::store
    B -- "Yes" --> D{"Need vision, audio or tool calling?"}
    D -- "Yes" --> E["Keep only models with those features"]:::service
    D -- "No" --> F["All models still possible"]:::service
    E --> G{"Latency or budget tight?"}
    F --> G
    G -- "Yes" --> H["Start with a small or fast tier"]:::ai
    G -- "No" --> I["Start mid-range, go larger if tests fail"]:::ai
```

### Step 3: Shortlist by tier

Most providers offer a ladder, and the names differ but the idea is the same:

| Tier | Strengths | Good for |
|---|---|---|
| Small / fast | Low cost, low latency | Classification, extraction, routing, simple chat |
| Mid-range | Balanced | Most product features, RAG answers, drafting |
| Large / reasoning | Best at hard problems, slower, costlier | Complex analysis, planning, difficult code |

Start at the smallest tier that could plausibly work and move up only if tests fail.

### Step 4: Test and decide

Run your shortlist on a real eval set, as described in [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models). Record quality, latency and cost per request. Pick the winner, then keep the runner-up as a fallback.

## Real-World Examples

- **Tagging blog posts:** a small model is enough; cost matters because of volume.
- **Legal-style document analysis:** a large model for accuracy, with human review.
- **Customer chat with sensitive data:** a self-hosted open-weight model or a provider with suitable data terms.
- **Voice assistant:** latency dominates, so the fastest adequate model wins.

## Practical Applications

- **Routing:** send easy requests to a small model and hard ones to a large one.
- **Fallbacks:** if your primary provider errors or rate-limits, switch to a backup.
- **Abstraction layer:** keep model names in config and wrap calls in one function so switching is a small change.

```javascript
const MODELS = {
  fast: process.env.MODEL_FAST,
  smart: process.env.MODEL_SMART,
};

export function pickModel(task) {
  return task.isHard ? MODELS.smart : MODELS.fast;
}
```

## Related Terminology

- **Model tier:** a provider's size and capability level.
- **Routing:** choosing a model per request.
- **Fallback:** a backup option when the first fails.
- **Vendor lock-in:** difficulty switching away from a provider.

## Common Mistakes and Limitations

- Starting with the largest model and never revisiting.
- Letting a benchmark replace testing on your own data.
- Hard-coding model names across the codebase.
- Forgetting that models get deprecated; plan to retest periodically.
- Ignoring privacy terms until after launch.

## Related Topics

- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [Introduction to AI Models](/topics/ai-models/introduction-to-ai-models)

## Summary

Define the task, list constraints, shortlist by tier, and test on your own data. Choose the smallest model that clears your quality bar, keep a fallback, and keep model names configurable so you can adapt as the field moves.
