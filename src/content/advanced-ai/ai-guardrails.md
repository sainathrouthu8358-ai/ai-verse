---
description: Guardrails are input and output controls that keep AI apps safe, on-topic and well-formed. Learn filters, schema validation, PII handling, topic limits and layered defense.
difficulty: advanced
keywords: guardrails, input filter, output filter, schema validation, PII, topic limits, content moderation, layered defense, validation
related: advanced-ai/ai-safety-and-security, prompt-engineering/prompt-injection-and-security, advanced-ai/ai-observability, ai-development/error-handling
---

## Introduction

A language model will answer almost anything, in almost any format, and sometimes badly. If you wire it straight into your product, you inherit that unpredictability. **Guardrails** are the checks you place around the model so that what goes in and what comes out stays within bounds. Think of them like form validation and permissions in a web app: you never trust raw input or raw output.

## Simple Definition

> **AI guardrails** are rules and checks, applied before and after a model call, that block, fix or flag inputs and outputs that are unsafe, off-topic, malformed or leaking sensitive data.

## Why Is It Important?

- **Safety.** Prevent harmful or embarrassing output reaching users.
- **Privacy.** Stop personal data being sent to a model or shown to the wrong person.
- **Reliability.** Downstream code expects valid JSON, not a chatty paragraph.
- **Scope.** A recipe bot should not give legal advice.
- **Security.** Reduce the damage from prompt injection (see [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security)).

## How Does It Work?

```mermaid
%% title: Guardrails around a model call
flowchart TD
    U(["User input"]):::client --> IG{"Input guardrails pass?"}
    IG -- "No" --> RJ(["Rejected or sanitized"]):::fail
    IG -- "Yes" --> M["Model"]:::ai
    M --> OG{"Output guardrails pass?"}
    OG -- "Yes" --> OK(["Answer to user"]):::ok
    OG -- "No: retry" --> M
    OG -- "No: retries used up" --> FB(["Fallback message"]):::fail
```

### Input guardrails

- **Length and format limits** to stop oversized or odd requests.
- **PII detection and redaction.** PII is personally identifiable information such as emails, phone numbers or IDs. Mask it before it reaches the model or logs.
- **Topic limits.** Check that the request is in scope, using keyword rules or a small classifier model.
- **Injection screening.** Flag phrases that try to override instructions. This helps but is never complete.
- **Rate limiting** per user.

### Output guardrails

- **Schema validation.** If you asked for JSON, parse it and check required fields and types. Retry on failure.
- **Content moderation.** Use a moderation classifier or provider endpoint for harmful content.
- **Grounding checks.** For [RAG](/topics/rag/rag-evaluation), verify claims are supported by retrieved sources.
- **PII and secret scanning** of the response.
- **Action limits.** If the model can call tools, validate arguments and require confirmation for risky actions.

### Layered defense

No single check is reliable. Combine them, and do not depend on the system prompt alone, since prompts can be argued around.

| Layer | Example |
|---|---|
| Prompt | Clear instructions and role |
| Input checks | Redaction, scope, length |
| Model-side safety | Provider's built-in safeguards |
| Output checks | Schema, moderation, grounding |
| Permissions | Least-privilege tool access, human approval |
| Monitoring | Alerts on guardrail triggers (see [AI Observability](/topics/advanced-ai/ai-observability)) |

## Real-World Examples

- A banking assistant redacts account numbers before the model sees them.
- A kids' learning app runs every answer through a moderation check.
- An extraction API rejects any response that does not match its JSON schema and retries once.
- A support bot answers only questions about the company's product and politely declines others.

## Practical Applications

Customer-facing chatbots, document extraction pipelines, internal assistants with access to company data, and any agent that can take actions.

## Code Examples

Illustrative input and output guardrails in TypeScript. The regexes are deliberately simple; real PII detection needs more care.

```ts
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const MAX_INPUT = 2000;

function guardInput(text: string): { ok: boolean; text: string; reason?: string } {
  if (text.length > MAX_INPUT) return { ok: false, text, reason: "too_long" };
  const redacted = text.replace(EMAIL, "[email]");
  return { ok: true, text: redacted };
}

type Ticket = { category: "billing" | "bug" | "other"; summary: string };

function parseTicket(raw: string): Ticket | null {
  try {
    const data = JSON.parse(raw);
    const okCategory = ["billing", "bug", "other"].includes(data.category);
    if (okCategory && typeof data.summary === "string" && data.summary.length < 500) {
      return data as Ticket;
    }
  } catch {
    // invalid JSON falls through
  }
  return null; // caller retries or shows a fallback
}
```

Usage: run `guardInput` before the model call, and `parseTicket` on the output. If it returns `null`, retry once, then fall back.

## Related Terminology

- **Moderation** — classifying content as harmful or allowed.
- **PII** — personally identifiable information.
- **Schema validation** — checking structure and types of output.
- **Allow-list / deny-list** — permitted versus forbidden items.
- **Grounding** — tying answers to supplied sources.
- **False positive** — a harmless request wrongly blocked.

## Common Mistakes and Limitations

- Relying only on "do not do X" in the system prompt.
- Overly strict filters that block legitimate users. Measure false positives.
- Keyword lists as the only topic filter, which are easy to bypass.
- Validating the format but not the meaning: valid JSON can still be wrong.
- Forgetting guardrails on tool calls and retrieved content, not just chat text.
- Treating guardrails as finished. Attackers and usage patterns change, so test regularly with [red-teaming](/topics/advanced-ai/ai-safety-and-security).

## Related Topics

[AI Safety and Security](/topics/advanced-ai/ai-safety-and-security), [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security), [AI Observability](/topics/advanced-ai/ai-observability), [Error Handling](/topics/ai-development/error-handling).

## Summary

- Guardrails are checks before and after the model that keep AI apps safe, on-topic and well-formed.
- Typical tools: length limits, PII redaction, topic checks, moderation, schema validation.
- Use layers; no single control is enough, and prompts alone are weak.
- Tune for both safety and usability, and monitor what triggers.
