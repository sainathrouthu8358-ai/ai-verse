---
description: Compare writing rules by hand with letting a system learn rules from data, and learn how to choose the right approach for a problem.
difficulty: beginner
keywords: traditional programming, machine learning, rules, data, model, deterministic, probabilistic
related: ai-fundamentals/introduction-to-artificial-intelligence, ai-fundamentals/rule-based-systems, ai-fundamentals/how-ai-systems-work, machine-learning/introduction-to-machine-learning
---

## Introduction

As a developer you are used to telling the computer exactly what to do. AI flips that around for certain problems: you show the computer examples and it works out what to do. This article compares the two approaches so you know when each one fits.

## Simple Definition

> **Traditional programming:** a developer writes explicit rules; the program applies them to input and produces output.
>
> **AI (machine learning):** a developer supplies examples with known answers; an algorithm learns the rules and stores them in a *model*, which is then applied to new input.

## Why Is It Important?

Choosing the wrong approach is the most common beginner mistake. Using AI to add two numbers wastes money and adds errors. Using hand-written rules to detect fraud or understand speech leads to endless, fragile code. Good developers know which tool matches the problem.

## How Does It Work?

```mermaid
%% title: Where the rules come from: traditional programming vs machine learning
flowchart LR
    subgraph TP["Traditional programming"]
        direction TB
        T1["Rules written by a developer"]:::human --> T3["Program"]:::service
        T2["Data"]:::store --> T3
        T3 --> T4(["Answers"]):::ok
    end
    subgraph ML["Machine learning"]
        direction TB
        M1["Data"]:::store --> M3["Learning algorithm"]:::ai
        M2["Known answers"]:::store --> M3
        M3 --> M4["Rules, the trained model"]:::ai
        M5["New data"]:::store --> M6["Model"]:::ai
        M4 --> M6
        M6 --> M7(["Predictions"]):::ok
    end
```

### Example: is this email spam?

**Traditional approach.** You write rules such as "if the subject contains 'FREE MONEY', mark as spam". Spammers change wording, so you add more rules forever.

**AI approach.** You collect thousands of emails labeled spam or not spam. A learning algorithm discovers which patterns (words, links, sender behavior) predict spam. When spammers adapt, you retrain on fresh data.

### Key differences

| | Traditional programming | AI / machine learning |
|---|---|---|
| Logic comes from | Developer's head | Patterns in data |
| Output | Deterministic: same input, same output | Probabilistic: a best guess, sometimes wrong |
| Best for | Clear, stable rules | Fuzzy or complex patterns |
| Debugging | Read the code, find the bug | Inspect data, metrics and examples |
| Changing behavior | Edit code | Change data or retrain |
| Explainability | Easy to trace | Often hard to explain |
| Cost | Cheap to run | Needs data, compute and monitoring |

## Real-World Examples

- **Traditional:** calculating tax, validating a form, sorting a table, WordPress template logic.
- **AI:** recognizing faces, translating languages, recommending videos, detecting fraud, writing summaries.
- **Hybrid:** an online store uses rules for pricing and AI for product recommendations, all in one app.

## Practical Applications

Ask yourself these questions before adding AI:

1. Can I describe the rules clearly? If yes, write code.
2. Do I need exactly the same answer every time? If yes, write code.
3. Is the problem too messy for rules (images, language, behavior)? Consider AI.
4. Do I have enough good data or a trustworthy API? If not, AI may not be practical.

## Code Examples

Here is the same idea in tiny form. First, a hand-written rule:

```ts
// Traditional: the developer decides the threshold.
function isExpensive(price: number): boolean {
  return price > 100;
}
```

Now a toy "learned" version. It finds the threshold from labeled examples instead of being told:

```ts
// Examples: [price, wasMarkedExpensive]
const examples: [number, boolean][] = [[20, false], [60, false], [90, false], [150, true], [200, true]];

// "Training": pick the midpoint between the highest "cheap" and lowest "expensive" price.
const maxCheap = Math.max(...examples.filter(e => !e[1]).map(e => e[0]));   // 90
const minExpensive = Math.min(...examples.filter(e => e[1]).map(e => e[0])); // 150
const learnedThreshold = (maxCheap + minExpensive) / 2;                       // 120

// "Inference": apply the learned rule to new data.
const isExpensiveLearned = (price: number) => price > learnedThreshold;
console.log(isExpensiveLearned(130)); // true
```

Real machine learning does the same in spirit, but with millions of examples and far more complex patterns than one number.

## Related Terminology

- **Model** - the learned rules.
- **Training** - the process of learning from data.
- **Inference** - using a trained model on new input.
- **Deterministic** - always gives the same output for the same input.
- **Probabilistic** - gives likely answers with some uncertainty.

## Common Mistakes/Limitations

- **Using AI when simple code works.** It is slower, costlier and less predictable.
- **Expecting perfect accuracy.** Learned systems make mistakes; plan for them.
- **Ignoring data quality.** The model only learns what the data shows.

## Related Topics

Read [Rule-Based Systems](/topics/ai-fundamentals/rule-based-systems) for the rule-driven approach in depth and [How AI Systems Work](/topics/ai-fundamentals/how-ai-systems-work) for the learning pipeline.

## Summary

- Traditional programming: rules in, answers out. AI: examples in, rules out.
- Code is predictable and explainable; AI handles fuzzy problems but can be wrong.
- Choose rules for clear logic and AI for messy patterns, and combine them when useful.
