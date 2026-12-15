---
description: You cannot fix what you cannot see. Learn how traces, spans, token, cost and latency metrics, prompt versioning and feedback loops let you monitor AI systems in production.
difficulty: advanced
keywords: observability, tracing, spans, logging, monitoring, latency, token usage, cost tracking, prompt versioning, feedback
related: advanced-ai/evaluation-and-benchmarks, advanced-ai/ai-guardrails, ai-development/pricing-and-cost, ai-development/error-handling
---

## Introduction

An AI feature that worked in testing can quietly degrade in production: answers get slower, costs creep up, a prompt edit breaks a corner case. In a normal web app you would check logs and dashboards. AI apps need the same, plus a few extras, because the "logic" lives partly in prompts and model output.

## Simple Definition

> **AI observability** is collecting enough data about each AI request (inputs, outputs, steps, timing, cost and user reactions) that you can understand what happened and why.

Monitoring tells you *that* something is wrong. Observability helps you find *why*.

## Why Is It Important?

- **Debugging.** "The bot gave a bad answer" is unfixable until you can see the exact prompt, retrieved documents and output.
- **Cost control.** Token usage scales with traffic and with prompt length.
- **Performance.** LLM calls are slow; you need to know where time goes.
- **Quality over time.** Models, data and user behavior drift.
- **Compliance.** Some contexts require an audit trail (see [AI Governance](/topics/advanced-ai/ai-governance)).

## How Does It Work?

### Traces and spans

A **trace** is the full record of one user request. It is made of **spans**, each span being one step with a start time, end time and details.

```mermaid
%% title: One trace for a RAG question
flowchart TD
    subgraph TR["Trace: one user request"]
        direction TB
        Q(["User question"]):::client --> E["Span: embed query"]:::service
        E --> V["Span: vector search"]:::service
        V --> L["Span: LLM call"]:::ai
        L --> O["Span: output validation"]:::service
    end
    O --> R(["Response"]):::ok
    TR -. "each span records start, end, details" .-> M[("Trace store")]:::store
```

If a response took 6 seconds, the spans show whether retrieval or the model was slow. This is the same idea as distributed tracing in backend systems, and many teams reuse existing tooling for it.

### What to record

| Signal | Examples |
|---|---|
| Request data | Prompt template version, final prompt, model name, parameters |
| Output | Response text, tool calls, finish reason, validation result |
| Performance | Total latency, time to first token, retries, errors |
| Usage and cost | Input tokens, output tokens, estimated cost per request |
| Quality | User thumbs up/down, eval scores, guardrail triggers |
| Context | User or session ID (pseudonymous), feature, environment |

### Prompt versioning

Prompts are code. Give each one a version ID, store it in version control, and log the version with every trace. When quality changes, you can tie it to a specific prompt edit and roll back.

### Feedback loops

```mermaid
%% title: Closing the loop
flowchart TD
    T[("Production traces")]:::store --> F["Flag bad ones:<br/>user feedback, failed checks"]:::service
    F --> E["Add them to the eval set"]:::store
    E --> X["Fix prompt or retrieval"]:::service
    X --> R["Re-run evals"]:::service
    R --> D(["Deploy"]):::ok
    D -. "New traces" .-> T
```

Every failure you capture becomes a test case in your [eval set](/topics/advanced-ai/evaluation-and-benchmarks). That is how the system improves instead of just being watched.

## Real-World Examples

- A support bot's cost doubles after a prompt grows longer; token metrics per prompt version reveal the cause.
- Users complain about wrong answers; traces show the retrieval step returned an outdated document.
- Latency alerts fire; spans show a downstream provider timing out, prompting a fallback model.

## Practical Applications

- Dashboards for latency percentiles, error rate, tokens and cost per feature.
- Alerts on spikes in cost, refusals or validation failures.
- Sampling production traffic for periodic human or automated review.

## Code Examples

A minimal *illustrative* tracing wrapper. `callModel` stands in for your provider call and is assumed to return text plus token counts; adapt field names to your SDK.

```ts
type LlmResult = { text: string; inputTokens: number; outputTokens: number };

async function traced(
  name: string,
  promptVersion: string,
  prompt: string,
  callModel: (p: string) => Promise<LlmResult>
): Promise<string> {
  const start = Date.now();
  try {
    const res = await callModel(prompt);
    console.log(JSON.stringify({
      span: name,
      promptVersion,
      latencyMs: Date.now() - start,
      inputTokens: res.inputTokens,
      outputTokens: res.outputTokens,
      ok: true,
    }));
    return res.text;
  } catch (err) {
    console.log(JSON.stringify({
      span: name, promptVersion, latencyMs: Date.now() - start, ok: false,
      error: err instanceof Error ? err.message : "unknown",
    }));
    throw err;
  }
}
```

Note that it logs metadata, not the raw prompt. Logging full text helps debugging but may capture personal data; decide deliberately (see [AI Guardrails](/topics/advanced-ai/ai-guardrails) for redaction).

## Related Terminology

- **Trace / span** — a whole request and its individual steps.
- **TTFT** — time to first token, key for streaming UX.
- **p95 latency** — the time 95% of requests beat; reveals slow tails.
- **Drift** — behavior changing over time as data or models change.
- **Sampling** — recording only a fraction of traces to control volume.

## Common Mistakes and Limitations

- Logging raw user text, including secrets and personal data, with no retention policy.
- Tracking cost only in the monthly bill instead of per request and feature.
- Not recording the prompt version, so changes cannot be correlated.
- Collecting data but never feeding failures back into evals.
- Relying on thumbs-up rates alone: few users give feedback and it skews toward extremes.
- Silent provider-side model updates can change behavior; log the exact model identifier.

## Related Topics

[Model Evaluation and Benchmarks](/topics/advanced-ai/evaluation-and-benchmarks), [AI Guardrails](/topics/advanced-ai/ai-guardrails), [AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost), [Error Handling](/topics/ai-development/error-handling).

## Summary

- Observability records what each AI request did, how long it took, what it cost and how it was received.
- Traces and spans localize problems; prompt versions tie changes to outcomes.
- Feedback loops convert production failures into evals and fixes.
- Be careful what you log: privacy matters.
