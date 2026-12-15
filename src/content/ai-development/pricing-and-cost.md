---
description: Learn how AI APIs charge per token, do the cost math with clearly labelled example numbers, and apply practical tactics to keep your bill predictable.
difficulty: intermediate
keywords: pricing, cost, tokens, input tokens, output tokens, budget, caching, batching, model routing, cost per request
related: ai-development/rate-limits-and-token-limits, ai-development/api-requests-and-responses, ai-development/ai-application-security, ai-development/deploying-ai-applications
---

## Introduction

With normal hosting you pay a roughly fixed monthly fee. With AI APIs you pay **per use**, measured in tokens, so a popular feature or a runaway loop can change your bill overnight. The good news: the math is simple, and a few habits keep costs predictable.

## Simple Definition

> **AI API pricing** is usually *price per million tokens*, with separate rates for **input tokens** (what you send) and **output tokens** (what the model writes). Cost = tokens used x price.

## Why Is It Important?

- Costs scale with usage, not with servers, so you must plan for success.
- Output tokens usually cost more than input tokens, and long prompts are paid for on **every** call.
- Without limits, one bug or one abusive user can burn a month's budget.

## How Does It Work?

Every response reports its token usage. Your bill sums these across all calls.

> **All prices below are invented example numbers for teaching only.** Real prices differ by provider and model and change often. Always check your provider's pricing page.

Example rates: **$3 per 1M input tokens**, **$15 per 1M output tokens**.

One chat request with a 2,000-token prompt and a 500-token reply:

- Input: 2,000 / 1,000,000 x $3 = **$0.006**
- Output: 500 / 1,000,000 x $15 = **$0.0075**
- Total: **$0.0135** per request

At 10,000 requests per day: 10,000 x $0.0135 = **$135/day**, around $4,050 per month. Cut the prompt to 1,000 tokens and the reply cap to 300 tokens and each request costs $0.0075, roughly 44% less.

```flow
title: Where the money goes
Your prompt (system + history + user) -> Input tokens x input price
Model reply -> Output tokens x output price
Input cost + Output cost -> Cost per request -> x requests per day -> Monthly bill
```

The paths a request can take, from cheapest to most expensive:

```mermaid
%% title: Cost-saving request path
flowchart TD
    A(["Request"]):::client --> B{"Same question<br/>in cache?"}:::store
    B -- "Yes" --> H(["Cached answer: zero tokens"]):::ok
    B -- "No" --> C{"Daily budget<br/>reached?"}:::service
    C -- "Yes" --> X(["Fail safely, tell user"]):::fail
    C -- "No" --> D{"Easy task?"}:::service
    D -- "Yes" --> S["Smaller, cheaper model"]:::ai
    D -- "No" --> L["Larger model"]:::ai
    S --> U["Log usage and cost"]:::service
    L --> U
    U --> R(["Return reply"]):::ok
```

### Main levers

| Lever | Effect |
|---|---|
| Smaller or cheaper model for easy tasks | Often the biggest saving |
| Shorter prompts and trimmed history | Lowers input cost on every call |
| `max_tokens` cap, concise instructions | Lowers output cost |
| Prompt caching (where offered) | Repeated prefix billed at a reduced rate |
| Response caching | Identical questions cost nothing |
| Batch APIs (where offered) | Discounted, slower, for non-urgent jobs |
| Per-user quotas | Prevents one user draining the budget |

## Real-World Examples

- **FAQ bot:** the top 50 questions make up most traffic. Caching answers eliminates most model calls.
- **Model routing:** a small model classifies tickets, and only the hard ones go to a larger model.
- **Nightly report:** run through a batch endpoint when speed does not matter.

## Practical Applications

1. Log `usage` for every call with a feature name and user ID.
2. Compute cost in code and chart it daily.
3. Set budget alerts and hard spending limits in your provider dashboard.
4. Estimate cost per user action *before* launch, then multiply by expected users.

## Code Examples

### Cost tracker with a daily budget guard

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// EXAMPLE rates only (USD per 1M tokens). Load real ones from config.
const RATES = { inputPerM: 3, outputPerM: 15 };
const DAILY_BUDGET_USD = 50;

let spentToday = 0; // in production keep this in Redis or a database, reset daily

function costOf(inputTokens: number, outputTokens: number): number {
  return (inputTokens / 1e6) * RATES.inputPerM + (outputTokens / 1e6) * RATES.outputPerM;
}

export async function askWithBudget(userId: string, prompt: string) {
  if (spentToday >= DAILY_BUDGET_USD) {
    throw new Error("Daily AI budget reached"); // fail safely, tell the user nicely
  }

  const response = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 400, // caps worst-case output cost
    messages: [{ role: "user", content: prompt }],
  });

  const cost = costOf(response.usage.input_tokens, response.usage.output_tokens);
  spentToday += cost;
  console.log(JSON.stringify({ userId, cost: cost.toFixed(5), usage: response.usage }));

  return response;
}
```

### Simple response cache

```ts
const cache = new Map<string, string>();

export async function cachedAnswer(question: string): Promise<string> {
  const key = question.trim().toLowerCase();
  const hit = cache.get(key);
  if (hit) return hit; // zero tokens spent

  const response = await askWithBudget("system", question);
  const block = response.content[0];
  const text = block.type === "text" ? block.text : "";
  cache.set(key, text);
  return text;
}
```

Step by step: `costOf` converts token counts to dollars; each call adds to a running total and refuses new work when the budget is exhausted; the cache returns stored answers for repeated questions. In production, use shared storage and expiry, and only cache answers that do not depend on private user data.

## Related Terminology

- **Input / output tokens**: tokens sent vs generated.
- **Prompt caching**: provider discount for re-used prompt prefixes.
- **Batch processing**: submit many jobs for cheaper, delayed results.
- **Model routing**: choosing a model by task difficulty.
- **Unit economics**: cost per user action versus revenue per user.

## Common Mistakes / Limitations

- Estimating cost from the user's message alone, forgetting system prompt and history.
- Unlimited `max_tokens` and chatty replies.
- Retry loops that silently multiply cost.
- Using the largest model for every task.
- No per-user quota on a free tier.
- Hard-coding rates that later change.
- Ignoring hidden token use, such as long tool results or documents pasted into the prompt.

## Related Topics

[Rate Limits and Token Limits](/topics/ai-development/rate-limits-and-token-limits), [API Requests and Responses](/topics/ai-development/api-requests-and-responses), [AI Application Security](/topics/ai-development/ai-application-security), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- You pay per token, with output usually pricier than input.
- Estimate cost per request, then multiply by expected volume.
- Biggest wins: right-size the model, trim prompts, cap output, cache.
- Track usage in code, set budgets and alerts, and limit each user.
