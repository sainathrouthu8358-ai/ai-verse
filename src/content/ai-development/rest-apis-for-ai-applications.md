---
description: How plain HTTP requests and JSON apply to model calls, shown with raw fetch and curl so you see what SDKs do under the hood.
difficulty: beginner
keywords: rest, http, json, fetch, curl, post, headers, status codes, raw api call
related: ai-development/using-ai-sdks, ai-development/api-requests-and-responses, ai-development/understanding-ai-apis, ai-development/error-handling
---

## Introduction

If you have called a REST API from JavaScript or PHP, you already know how to call an AI API. A model call is just an HTTP `POST` with a JSON body and a JSON reply. Seeing it raw demystifies every SDK.

## Simple Definition

> A **REST API** is a web API you use with ordinary HTTP requests (URL, method, headers, body) that exchange JSON.

## Why Is It Important?

- It works from any language, including PHP in WordPress.
- When an SDK lacks a feature or hides an error, raw HTTP lets you debug.
- Status codes tell you exactly what went wrong.

## How Does It Work?

```mermaid
%% title: One REST call and how to react to the status
sequenceDiagram
    autonumber
    participant A as Your server
    participant P as Provider endpoint
    A->>P: POST /v1/endpoint, headers (auth, content-type, version), JSON body
    alt 200 success
        P-->>A: 200 + JSON reply
        Note over A: Read the body
    else 400 bad request
        P-->>A: 400
        Note over A: Fix your code
    else 401 or 403
        P-->>A: 401 / 403
        Note over A: Check the key
    else 429 or 5xx
        P-->>A: 429 / 5xx
        Note over A: Wait and retry with backoff
    end
```

| Part | Example |
|---|---|
| Method | `POST` |
| URL | the provider's messages/chat endpoint |
| Headers | `Content-Type: application/json`, key header |
| Body | `{"model": "...", "messages": [...]}` |
| Response | `200` + JSON, or an error status |

Common status codes:

| Code | Meaning | What to do |
|---|---|---|
| 200 | Success | Read the body |
| 400 | Bad request (invalid body) | Fix your code |
| 401/403 | Bad key / not allowed | Check the key |
| 429 | Too many requests | Wait and retry |
| 5xx | Provider problem | Retry with backoff |

## Real-World Examples

A WordPress plugin using `wp_remote_post` to call a model; a shell script classifying a file with `curl`; a serverless function with no SDK to keep its bundle tiny.

## Practical Applications

Use raw HTTP for quick experiments, unsupported languages and debugging. Use an SDK for production in a supported language.

## Code Examples

curl (the header names below follow Anthropic's API; other providers use `Authorization: Bearer ...`):

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "'"$MODEL_ID"'",
    "max_tokens": 200,
    "messages": [{"role": "user", "content": "Say hello"}]
  }'
```

The same with `fetch` on a Node 18+ server:

```ts
const response = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: {
    "x-api-key": process.env.ANTHROPIC_API_KEY!,
    "anthropic-version": "2023-06-01",
    "content-type": "application/json",
  },
  body: JSON.stringify({
    model: process.env.MODEL_ID,
    max_tokens: 200,
    messages: [{ role: "user", content: "Say hello" }],
  }),
});

if (!response.ok) {
  // The error body usually explains the problem
  throw new Error(`API error ${response.status}: ${await response.text()}`);
}
const data = await response.json();
console.log(data.content[0].text);
```

And Python with `requests`:

```python
import os, requests

r = requests.post(
    "https://api.anthropic.com/v1/messages",
    headers={
        "x-api-key": os.environ["ANTHROPIC_API_KEY"],
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
    },
    json={"model": os.environ["MODEL_ID"], "max_tokens": 200,
          "messages": [{"role": "user", "content": "Say hello"}]},
    timeout=60,
)
r.raise_for_status()
print(r.json()["content"][0]["text"])
```

## Related Terminology

- **Header** — metadata sent with a request.
- **Payload / body** — the JSON you send.
- **Status code** — the number summarising the result.
- **Timeout** — how long you wait before giving up.

## Common Mistakes

- Not checking `response.ok` and parsing an error as if it were an answer.
- Missing timeouts; model calls can be slow.
- Calling from the browser, which exposes the key (and is usually blocked by CORS anyway).
- Retrying 400 errors; only retry 429 and 5xx.

## Related Topics

[Using AI SDKs](/topics/ai-development/using-ai-sdks), [API Requests and Responses](/topics/ai-development/api-requests-and-responses), [Error Handling](/topics/ai-development/error-handling).

## Summary

- A model call is an HTTP POST with JSON in and JSON out.
- Check status codes and set timeouts.
- Raw HTTP is great for debugging; SDKs are better for production.
- Always call from the server.
