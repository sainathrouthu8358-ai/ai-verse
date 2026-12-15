---
description: Understand provider quotas such as requests per minute, tokens per minute and context windows, and build queues, throttling and budgets that keep users happy.
difficulty: intermediate
keywords: rate limit, 429, RPM, TPM, token limit, context window, max_tokens, queue, throttle, concurrency, retry-after
related: ai-development/error-handling, ai-development/pricing-and-cost, ai-development/streaming-responses, ai-development/ai-application-security
---

## Introduction

AI providers are shared services, so they cap how much any one account can use. Hit a cap and you get an HTTP **429 Too Many Requests** error. Separately, every model has a maximum amount of text it can handle at once. Learning both kinds of limits early saves you from mysterious failures in production.

## Simple Definition

> **Rate limits** restrict how *often* you can call an API (per minute or per day). **Token limits** restrict how *much text* fits in one call. Different rules, same goal: fairness and stability.

## Why Is It Important?

- A burst of traffic (a launch, a bug causing loops) can lock out *all* your users at once.
- Requests that exceed the context window fail outright.
- Limits shape your architecture: queues, caching and per-user quotas.

## How Does It Work?

### The limits you will meet

| Limit | What it caps | Typical symptom |
|---|---|---|
| Requests per minute (RPM) | Number of calls | 429 even with tiny prompts |
| Tokens per minute (TPM) | Input plus output tokens over time | 429 with few but huge prompts |
| Daily or monthly spend/quota | Total usage | Blocked until reset or raised |
| Concurrency | Simultaneous in-flight requests | 429 or slow queueing |
| Context window | Tokens in one request (prompt plus reply) | 400 "prompt too long" |
| `max_tokens` | Length of the reply you allow | Answer cut off mid-sentence |

A **token** is a chunk of text, roughly three-quarters of an English word. See [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).

Limits are usually enforced as a **token bucket**: you get a bucket that refills at a steady rate, each request spends from it, and an empty bucket means 429.

```mermaid
%% title: Staying under the limit
flowchart TD
    A(["User requests"]):::client --> B{"Per-user limit<br/>exceeded?"}:::service
    B -- "Yes" --> R(["Reject the request"]):::fail
    B -- "No" --> Q["Queue"]:::service
    Q --> T["Global throttle<br/>RPM / TPM budget"]:::service
    T --> P["Provider"]:::external
    P --> C{"429?"}:::service
    C -- "No" --> OK(["Return result"]):::ok
    C -- "Yes" --> W["Wait retry-after"]:::neutral
    W -- "Requeue" --> Q
```

### What a 429 gives you

Responses often include a `retry-after` header (seconds to wait) and headers showing remaining quota. Read them instead of guessing. Exact header names differ by provider, so check the docs.

## Real-World Examples

- **Launch day spike:** 5,000 users ask questions in one minute. A queue smooths them into steady calls.
- **Document summarizer:** a 400-page PDF exceeds the context window, so it is split into chunks, summarized, then combined.
- **Abusive user:** one visitor scripts 1,000 requests; a per-user limit stops them before they drain your quota.

## Practical Applications

1. **Count before you send.** Estimate tokens, and trim old chat history or long documents.
2. **Cap output.** Set a sensible `max_tokens` so replies cannot run away.
3. **Queue and throttle** background work (batch jobs) separately from live chat.
4. **Limit per user** so one person cannot consume the shared quota.
5. **Cache** repeated questions to skip calls entirely.

## Code Examples

### A small concurrency limiter plus per-user rate limit (Express)

```ts
import express from "express";
import rateLimit from "express-rate-limit";
import Anthropic from "@anthropic-ai/sdk";

const app = express();
app.use(express.json({ limit: "20kb" })); // reject giant bodies early
const client = new Anthropic();

// Per-user/IP limit: 10 requests per minute
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: true }));

// Global concurrency cap: at most 5 provider calls in flight
class Semaphore {
  private waiting: (() => void)[] = [];
  constructor(private slots: number) {}
  async acquire() {
    if (this.slots > 0) { this.slots--; return; }
    await new Promise<void>((resolve) => this.waiting.push(resolve));
  }
  release() {
    const next = this.waiting.shift();
    if (next) next(); // hand the slot straight to the next waiter
    else this.slots++;
  }
}
const gate = new Semaphore(5);

app.post("/api/ask", async (req, res) => {
  const message = String(req.body.message ?? "").slice(0, 4000); // crude input cap
  await gate.acquire();
  try {
    const result = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 500, // output cap
      messages: [{ role: "user", content: message }],
    });
    // usage shows real token counts; log it for budgeting
    console.log(result.usage.input_tokens, result.usage.output_tokens);
    res.json({ result: result.content });
  } catch (err) {
    const status = (err as { status?: number }).status;
    res.status(status === 429 ? 429 : 502).json({ error: "Busy, please retry shortly." });
  } finally {
    gate.release();
  }
});

app.listen(3000);
```

### Trimming history to fit a token budget

```ts
// Rough estimate: ~4 characters per token for English. Use the provider's
// token-counting feature when you need accuracy.
const approxTokens = (s: string) => Math.ceil(s.length / 4);

function trimHistory(messages: { role: string; content: string }[], budget = 6000) {
  const kept: typeof messages = [];
  let used = 0;
  for (let i = messages.length - 1; i >= 0; i--) { // newest first
    used += approxTokens(messages[i].content);
    if (used > budget) break;
    kept.unshift(messages[i]);
  }
  return kept;
}
```

Step by step: the Express limiter blocks abusers; the semaphore keeps total simultaneous calls within your provider's concurrency allowance; `max_tokens` bounds each reply; and the trimming function keeps the most recent conversation that fits.

## Related Terminology

- **Context window**: the maximum tokens a model can read and write in one request.
- **Throttling**: deliberately slowing requests to stay under a limit.
- **Queue**: a waiting line for requests.
- **Quota tier**: provider plan levels with higher limits as spend grows.
- **Backpressure**: telling upstream callers to slow down.

## Common Mistakes / Limitations

- Only retrying on 429 without reducing the load that caused it.
- Counting requests but not tokens, then hitting TPM limits.
- Sending the entire chat history forever.
- Forgetting that the *reply* also uses tokens in the budget.
- One shared quota with no per-user limits.
- Estimates that are off for code, emoji and non-English text, which use more tokens.

## Related Topics

[Error Handling](/topics/ai-development/error-handling), [AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost), [Streaming AI Responses](/topics/ai-development/streaming-responses), [AI Application Security](/topics/ai-development/ai-application-security).

## Summary

- Rate limits cap how often you call; token limits cap how much you send and receive.
- Expect 429s, read `retry-after`, and back off.
- Protect shared capacity with per-user limits, queues and concurrency caps.
- Trim context, cap `max_tokens`, and cache to stay comfortably under every limit.
