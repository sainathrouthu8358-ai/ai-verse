---
description: Make your AI app survive real-world failures with timeouts, retries using exponential backoff and jitter, fallbacks, and clear messages for users.
difficulty: intermediate
keywords: error handling, retry, exponential backoff, jitter, timeout, 429, 5xx, fallback, AbortController, idempotent
related: ai-development/rate-limits-and-token-limits, ai-development/streaming-responses, ai-development/using-ai-sdks, ai-development/deploying-ai-applications
---

## Introduction

AI APIs fail more often than a typical database: they are slow, heavily shared, and rate limited. Some failures are your fault (bad request), some are temporary (the provider is busy), and some are permanent (wrong key). Good error handling means treating each kind differently so users see a helpful message instead of a spinner that never ends.

## Simple Definition

> **Error handling** is planning for what your app does when an API call is slow, rejected or broken: wait and retry when that helps, stop when it will not, and fail gracefully either way.

## Why Is It Important?

- A single 20-second hang can freeze a whole request handler.
- Naive instant retries during an outage make it worse (a **retry storm**).
- Users forgive "Please try again" far more than a blank screen.

## How Does It Work?

First, classify by HTTP status code (the number in every response):

| Status | Meaning | Retry? |
|---|---|---|
| 400 / 422 | Your request is invalid | No, fix the request |
| 401 / 403 | Bad key or no permission | No, alert yourself |
| 408 / timeout | Took too long | Yes, with limit |
| 429 | Rate limited, slow down | Yes, honour `retry-after` |
| 500 / 502 / 503 / 529 | Provider problem or overloaded | Yes, with backoff |

### Exponential backoff with jitter

**Exponential backoff** waits longer after each failure: 1s, 2s, 4s, 8s. **Jitter** adds randomness so a thousand clients do not all retry at the exact same moment.

```mermaid
%% title: Retry decision with backoff, jitter and fallback
flowchart TD
    A(["Call API with timeout"]):::client --> B{"Error?"}:::service
    B -- "No" --> OK(["Return result"]):::ok
    B -- "Yes" --> C{"Retryable?<br/>408, 429, 5xx"}:::service
    C -- "No: 400, 401, 403" --> F1(["Fail fast with a clear message"]):::fail
    C -- "Yes" --> D{"Max attempts<br/>reached?"}:::service
    D -- "No" --> W["Wait: backoff + jitter<br/>(honour retry-after on 429)"]:::neutral
    W --> A
    D -- "Yes" --> G(["Fallback or friendly error"]):::fail
```

Also set a **timeout** on every call and a **maximum attempt count**, otherwise retries can run forever.

## Real-World Examples

- **Chat widget:** on a 429, wait a few seconds, retry quietly; after three tries show "We're busy, try again in a moment."
- **Summaries job:** switch to a cheaper backup model if the primary keeps returning 5xx.
- **Streaming reply cut off:** keep the text received so far and offer a "Continue" button.

## Practical Applications

Wrap every provider call in one shared helper, so retry rules live in a single place. Log status codes and request IDs, and alert on rising error rates. Only retry operations that are safe to repeat (**idempotent**): re-asking a question is harmless, re-sending an email tool action is not.

## Code Examples

### Retry helper with backoff, jitter and timeout

```ts
import Anthropic from "@anthropic-ai/sdk";

// maxRetries: 0 so OUR helper controls retry behaviour
const client = new Anthropic({ maxRetries: 0 });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isRetryable(err: unknown): boolean {
  const status = (err as { status?: number }).status;
  if (status === undefined) return true; // network error or timeout
  return status === 408 || status === 429 || status >= 500;
}

async function withRetry<T>(fn: (signal: AbortSignal) => Promise<T>, maxAttempts = 4): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000); // 30 s timeout per attempt
    try {
      return await fn(controller.signal);
    } catch (err) {
      if (attempt >= maxAttempts || !isRetryable(err)) throw err;

      // Prefer the server's hint on 429, otherwise exponential backoff
      const headers = (err as { headers?: Record<string, string> }).headers;
      const retryAfter = Number(headers?.["retry-after"]);
      const backoff = Math.min(1000 * 2 ** (attempt - 1), 10_000); // 1s, 2s, 4s ... capped
      const jitter = Math.random() * 500; // spread clients apart
      await sleep(Number.isFinite(retryAfter) ? retryAfter * 1000 : backoff + jitter);
    } finally {
      clearTimeout(timer);
    }
  }
}

export async function ask(prompt: string) {
  return withRetry((signal) =>
    client.messages.create(
      { model: "claude-sonnet-5-5", max_tokens: 500, messages: [{ role: "user", content: prompt }] },
      { signal }, // request options: lets AbortController cancel the call
    ),
  );
}
```

### Express route with a graceful failure

```ts
app.post("/api/chat", async (req, res) => {
  try {
    const reply = await ask(req.body.message);
    res.json({ reply });
  } catch (err) {
    const status = (err as { status?: number }).status;
    console.error("AI call failed", { status }); // never log the API key or full user data
    res.status(status === 429 ? 429 : 503).json({
      error: "The assistant is busy right now. Please try again shortly.",
    });
  }
});
```

Step by step: each attempt gets a fresh timeout; only retryable errors loop; waits grow exponentially with random jitter; after the last attempt the error reaches the route, which returns a calm message without leaking internal details.

Note that official SDKs already retry some errors by default. If you add your own layer, disable one of them so retries do not multiply (3 x 4 = 12 calls).

## Related Terminology

- **Timeout**: the longest you will wait for a response.
- **Idempotent**: safe to repeat with the same result.
- **Circuit breaker**: temporarily stop calling a failing service.
- **Fallback**: a backup model, cached answer, or simplified feature.
- **Graceful degradation**: working in reduced form instead of failing completely.

## Common Mistakes / Limitations

- Retrying 400 or 401 errors, which can never succeed.
- Retrying immediately with no delay, or with no jitter.
- No timeout, so one stuck call holds a connection forever.
- Stacking retries in the SDK, your helper and a proxy.
- Showing raw provider error text to users.
- Ignoring mid-stream failures: a stream can fail after a 200 status was already sent.

## Related Topics

[Rate Limits and Token Limits](/topics/ai-development/rate-limits-and-token-limits), [Streaming AI Responses](/topics/ai-development/streaming-responses), [Using AI SDKs](/topics/ai-development/using-ai-sdks), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- Classify errors: fix 4xx, retry 429 and 5xx.
- Use timeouts, capped attempts, exponential backoff and jitter.
- Respect `retry-after` and avoid stacked retry layers.
- Offer fallbacks and friendly messages so failures stay invisible or understandable.
