---
description: How LLMs are compared using benchmarks and leaderboards, why those scores can mislead, and how to build a simple evaluation for your own application.
difficulty: intermediate
keywords: benchmarks, evaluation, leaderboard, MMLU, human preference, LLM-as-judge, contamination, evals, test set
related: advanced-ai/evaluation-and-benchmarks, ai-models/comparing-different-ai-models, large-language-models/llm-training-process, rag/rag-evaluation
---

## Introduction

Every new model release comes with charts showing it beating the competition. How much should you trust them? To choose models wisely, you need to understand how evaluation works, and why the most useful test is often one you write yourself.

## Simple Definition

> **LLM evaluation** is measuring how well a model performs on tasks. A **benchmark** is a fixed, shared set of questions with a scoring method, so different models can be compared.

## Why Is It Important?

- You must pick among many models, and cost, speed and quality all matter.
- Upgrading a model or changing a prompt can quietly break things. Evaluation catches that.
- Marketing numbers can mislead, so you need a critical eye.

## How Does It Work?

### Kinds of benchmarks

| Type | What it tests | Example style |
|---|---|---|
| Knowledge | Facts and understanding across subjects | Multiple-choice exams |
| Reasoning and maths | Multi-step problem solving | Word problems with one right answer |
| Coding | Writing working code | Run unit tests on generated code |
| Instruction following | Obeying format and constraints | Checkable rules like "exactly three bullets" |
| Safety | Refusing harmful requests, resisting attacks | Red-team prompt sets |

### How answers are scored

```mermaid
%% title: Three scoring methods
flowchart TD
    A(["Model answers"]):::client --> E["Exact match or tests"]:::service
    A --> H["Human preference"]:::human
    A --> J["LLM-as-judge"]:::ai
    E --> E2["Automatic and cheap, only for answers with one right form"]:::neutral
    H --> H2["People compare two answers side by side, closest to real usefulness"]:::neutral
    J --> J2["A strong model grades answers, scalable but has its own biases"]:::neutral
```

Public **leaderboards** often use human preference votes, where people compare anonymous answers from two models and the votes are aggregated into rankings.

### Why scores can mislead

- **Contamination:** if benchmark questions leaked into training data, the model may have memorised them.
- **Saturation:** once top models all score near the maximum, the test no longer separates them.
- **Narrow tasks:** a high exam score does not mean your support bot will answer well.
- **Prompt sensitivity:** results change with prompt wording, settings and how answers are extracted.
- **Style bias:** judges, human or model, tend to favour longer, confident answers.
- **Self-reported results:** vendors choose which numbers to show.

## Real-World Examples

- **E-commerce search assistant:** the team keeps 100 real customer questions with ideal answers and re-runs them on every model or prompt change.
- **Code review tool:** generated suggestions are checked by running tests, an objective metric.
- **Support bot:** a model grader scores tone and policy compliance, with humans spot-checking a sample.

## Practical Applications

Build a small **eval set** for your application:

1. Collect 50 to 200 realistic inputs, including awkward and adversarial ones.
2. Write the expected answer or a checklist for each (must cite the policy, must not invent prices).
3. Run candidate models and prompts on all of them.
4. Score with code where possible, with a judge model or humans otherwise.
5. Track cost and latency alongside quality.
6. Re-run whenever anything changes.

```mermaid
%% title: The evaluation loop
flowchart TD
    A["Collect realistic inputs"]:::service --> B["Write expected answers or checklists"]:::human
    B --> C["Run candidate models and prompts"]:::ai
    C --> D["Score with code, a judge model or humans"]:::service
    D --> E["Track cost and latency alongside quality"]:::service
    E --> F{"Model, prompt or anything else changed?"}
    F -- "Yes: re-run" --> C
    F -- "No" --> G(["Pick the best option"]):::ok
```

A very small harness sketch:

```js
// Run on your server or in a script
const cases = [
  { q: "What is your return window?", mustInclude: "30 days" },
];

async function runEval(askModel) {
  let pass = 0;
  for (const c of cases) {
    const answer = await askModel(c.q); // your function that calls your chosen LLM
    if (answer.includes(c.mustInclude)) pass++;
  }
  console.log(`${pass}/${cases.length} passed`);
}
```

`askModel` is your own wrapper around whichever provider you use. The check is deliberately simple. Start with string checks, then add richer scoring as needed.

## Related Terminology

- **Eval:** a test suite for your AI feature.
- **Ground truth:** the known correct answer.
- **Regression:** quality getting worse after a change.
- **Red teaming:** deliberately trying to make a model misbehave.
- **Held-out set:** test data kept away from training.

## Common Mistakes and Limitations

- **Picking a model from a leaderboard alone.**
- **Testing only easy cases.**
- **Tuning on your test set**, which inflates scores.
- **Ignoring cost and latency** when comparing quality.
- **Forgetting to re-test** after model updates. Provider models can change over time, so check release notes.

## Related Topics

- [Model Evaluation and Benchmarks](/topics/advanced-ai/evaluation-and-benchmarks)
- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)
- [RAG Evaluation](/topics/rag/rag-evaluation)

## Summary

Benchmarks give a rough, shared yardstick, but contamination, saturation and narrow scope limit what they tell you. Treat leaderboards as a starting shortlist, then make your own eval set from real tasks and re-run it whenever you change models or prompts.
