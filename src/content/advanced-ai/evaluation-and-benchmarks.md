---
description: Go beyond leaderboards. Learn how to design your own eval set, use LLM-as-judge carefully, spot benchmark contamination, and build task-specific evals you can trust.
difficulty: advanced
keywords: evals, evaluation, benchmark, LLM-as-judge, contamination, golden set, regression testing, rubric, task-specific evaluation
related: large-language-models/llm-evaluation-and-benchmarks, machine-learning/evaluation-metrics, rag/rag-evaluation, ai-agents/ai-agent-evaluation
---

## Introduction

"Does it work?" is the hardest question in AI development. Traditional code is deterministic: a unit test passes or fails. LLM output varies, and "good" is often a matter of degree. Without measurement you are guessing, and every prompt tweak might silently break something else. This article is about building that measurement. For how public leaderboards work, see [LLM Evaluation and Benchmarks](/topics/large-language-models/llm-evaluation-and-benchmarks); here we focus on evaluating *your* application.

## Simple Definition

> An **eval** is a repeatable test: a set of inputs, a way to score the outputs, and a number (or report) you can compare between versions.

A **benchmark** is a shared public eval used to compare models. Your own eval is a private one built around your product.

## Why Is It Important?

- Public benchmarks measure general ability, not your task.
- Evals let you change prompts, models or retrieval and know whether things improved.
- They catch **regressions** (things that used to work and now do not).
- They turn arguments ("I think this prompt is better") into evidence.

## How Does It Work?

```mermaid
%% title: The eval loop
flowchart TD
    C(["Collect real examples"]):::client --> W["Write expected behavior or rubric"]:::service
    W --> R["Run the system on them"]:::service
    R --> S["Score outputs"]:::service
    S --> F["Inspect failures"]:::human
    F --> CH["Change prompt, model or data"]:::service
    CH --> RR["Re-run the same eval"]:::service
    RR --> CP{"Compare to previous score:<br/>better?"}
    CP -- "No: investigate regression" --> F
    CP -- "Yes" --> K(["Keep the change"]):::ok
```

### 1. Designing an eval set

- **Start from real inputs.** Pull genuine user questions, tickets or documents, not only ones you invent.
- **Cover the spread:** common cases, edge cases, adversarial ones, and cases where the right answer is "I do not know" or "refuse".
- **Start small.** Even 30 to 100 well-chosen cases beats none. Grow it every time you find a bug: each production failure becomes a new test.
- **Keep a held-out portion** you do not tune against, so you do not overfit your prompt to the test.
- **Version it** like code.

### 2. Ways to score

| Method | Good for | Caveat |
|---|---|---|
| Exact / programmatic checks | JSON validity, required fields, regex, code that must compile or pass tests | Only captures what you can code |
| Reference comparison | Short factual answers | Many valid phrasings |
| Human review | Tone, helpfulness, nuance | Slow, inconsistent without a rubric |
| LLM-as-judge | Scalable grading of open-ended text | Biased; see below |

Prefer the cheapest reliable method. Programmatic checks first, a judge only where needed.

### 3. LLM-as-judge, with caveats

An **LLM-as-judge** uses a model to grade another model's output against a rubric. It scales well but has known quirks:

- **Position bias:** it may prefer whichever answer is shown first. Randomize order.
- **Length bias:** longer answers often score higher regardless of quality.
- **Self-preference:** a model may favor text in its own style.
- **Vague rubrics give vague scores.** Use specific criteria with small scales (pass/fail or 1 to 3).
- **Calibrate against humans:** label a sample by hand and check how often the judge agrees. If it does not, fix the rubric.

```mermaid
%% title: Calibrating an LLM judge against humans
flowchart TD
    S["Sample of outputs"]:::store --> H["Humans label by hand"]:::human
    S --> J["LLM judge grades with rubric<br/>randomized answer order"]:::ai
    H --> CMP{"Judge agrees with humans<br/>often enough?"}
    J --> CMP
    CMP -- "No" --> FX["Fix the rubric"]:::service
    FX --> J
    CMP -- "Yes" --> US(["Use the judge at scale"]):::ok
```

### 4. Contamination

**Contamination** means test questions leaked into a model's training data, so a high score may reflect memorization rather than ability. This is a reason to distrust public scores and to keep your private eval set out of public places.

### 5. Task-specific evals

Match the eval to the system: [RAG](/topics/rag/rag-evaluation) needs retrieval quality plus faithfulness to the sources; [agents](/topics/ai-agents/ai-agent-evaluation) need checks on tool choices and end results across multiple runs; classification can use metrics like precision and recall (see [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics)).

## Real-World Examples

- A support bot team keeps 200 past tickets with approved answers and re-runs them before each prompt change.
- A data-extraction pipeline checks every output against a JSON schema and compares fields to known-correct values.
- A writing tool uses a judge with a three-point tone rubric, validated against human ratings.

## Practical Applications

Run evals in CI before deploying prompt or model changes, compare two candidate models on your data, and monitor production samples with the same rubrics (see [AI Observability](/topics/advanced-ai/ai-observability)).

## Code Examples

A minimal *illustrative* eval runner. `generate` is your own function that calls the model.

```ts
type Case = { input: string; mustInclude: string[] };

async function runEval(cases: Case[], generate: (q: string) => Promise<string>) {
  let passed = 0;
  const failures: { input: string; output: string }[] = [];

  for (const c of cases) {
    const output = await generate(c.input);
    const ok = c.mustInclude.every((s) => output.toLowerCase().includes(s.toLowerCase()));
    if (ok) passed++;
    else failures.push({ input: c.input, output });
  }
  console.log(`Pass rate: ${passed}/${cases.length}`);
  return failures; // read these; they tell you what to fix
}
```

Because model output varies, consider running each case several times and tracking the pass rate.

## Related Terminology

- **Golden set** — curated inputs with trusted expected results.
- **Regression** — a previously working behavior that breaks.
- **Rubric** — written scoring criteria.
- **Overfitting to the eval** — tuning so much against a test set that it stops predicting real performance.
- **Inter-rater agreement** — how consistently different graders (human or model) agree.

## Common Mistakes and Limitations

- Trusting leaderboard rank instead of testing your own task.
- Evaluating only happy-path examples.
- Using one number as truth. Read the failures.
- Changing the eval set and the system at the same time, so scores are not comparable.
- An unvalidated judge model.
- Too small a set: a few cases may swing wildly from run to run.

## Related Topics

[LLM Evaluation and Benchmarks](/topics/large-language-models/llm-evaluation-and-benchmarks), [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics), [RAG Evaluation](/topics/rag/rag-evaluation), [AI Agent Evaluation](/topics/ai-agents/ai-agent-evaluation), [AI Observability](/topics/advanced-ai/ai-observability).

## Summary

- Evals are repeatable tests that make AI changes measurable.
- Build them from real inputs, include edge cases, keep a held-out slice, and grow them with every bug.
- Prefer programmatic checks; use LLM judges with specific rubrics and human calibration.
- Beware contamination and leaderboard over-trust.
- Match the eval to the system type.
