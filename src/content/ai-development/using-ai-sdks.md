---
description: Official client libraries that save you from raw HTTP: what they handle for you, how to use them in TypeScript and Python, and when to reach for raw requests instead.
difficulty: beginner
keywords: sdk, client library, anthropic sdk, openai sdk, typescript, python, retries, streaming helpers, types
related: ai-development/rest-apis-for-ai-applications, ai-development/api-requests-and-responses, ai-development/streaming-responses, ai-development/error-handling
---

## Introduction

An **SDK** (Software Development Kit) is a library from the provider that wraps their REST API in friendly functions. Instead of building URLs, headers and JSON by hand, you call `client.messages.create(...)`.

## Simple Definition

> An **AI SDK** is an official client library that makes API calls for you, adding types, retries, streaming helpers and error classes.

## Why Is It Important?

- **Less code, fewer typos.** Headers, versions and auth are handled.
- **Types.** In TypeScript your editor autocompletes fields and flags mistakes.
- **Reliability.** Most SDKs retry transient errors and apply timeouts by default.
- **Streaming made easy.** Helpers parse the event stream for you.

## How Does It Work?

```mermaid
%% title: Raw HTTP vs SDK: who does the work
flowchart LR
    subgraph RAW["RAW HTTP: you write it all"]
        direction TB
        R1["Your code"]:::service --> R2["Build JSON, headers, key<br/>retry, parse events"]:::service
        R2 -- "HTTPS" --> R3["Provider API"]:::external
    end
    subgraph SDK["SDK: library does it"]
        direction TB
        S1["Your code<br/>client.messages.create"]:::service --> S2["SDK adds key, retries<br/>parses, typed result"]:::service
        S2 -- "HTTPS" --> S3["Provider API"]:::external
    end
```

| | Raw HTTP | SDK |
|---|---|---|
| Setup | None | `npm install` / `pip install` |
| Types | You write them | Included |
| Retries | You write them | Built in |
| Streaming | Parse events yourself | Helper methods |
| New features | Immediately usable | After SDK update |
| Languages | Any | Mainly JS/TS and Python, a few others |

SDKs read the key from an environment variable by default, which keeps it out of your code.

## Real-World Examples

A Node backend using the Anthropic or OpenAI SDK; a Python data script using the same; a team writing a provider-agnostic helper that wraps whichever SDK they chose.

## Practical Applications

Use the SDK for production services in a supported language. Set a sensible `timeout` and `max_retries`, and catch the SDK's error types.

## Code Examples

Install and call (TypeScript):

```bash
npm install @anthropic-ai/sdk
```

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  maxRetries: 2,        // automatic retry on transient errors
  timeout: 30_000,      // milliseconds
});

try {
  const msg = await client.messages.create({
    model: process.env.MODEL_ID!,
    max_tokens: 300,
    messages: [{ role: "user", content: "Give me one tip for writing prompts." }],
  });
  console.log(msg.content[0].type === "text" && msg.content[0].text);
} catch (err) {
  if (err instanceof Anthropic.APIError) {
    console.error(err.status, err.message); // e.g. 429 or 401
  } else {
    throw err;
  }
}
```

Python:

```python
import os
from anthropic import Anthropic

client = Anthropic()  # reads ANTHROPIC_API_KEY

msg = client.messages.create(
    model=os.environ["MODEL_ID"],
    max_tokens=300,
    messages=[{"role": "user", "content": "Give me one tip for writing prompts."}],
)
print(msg.content[0].text)
```

OpenAI's SDK has the same feel:

```python
from openai import OpenAI

client = OpenAI()  # reads OPENAI_API_KEY
r = client.chat.completions.create(
    model=os.environ["MODEL_ID"],
    messages=[{"role": "user", "content": "Give me one tip for writing prompts."}],
)
print(r.choices[0].message.content)
```

Step by step: create a client once (reused across requests), call one method with model, limits and messages, then read the text from the typed response.

## Related Terminology

- **Client** — the object holding config such as key and timeout.
- **Typed response** — response with known fields your editor understands.
- **Wrapper** — your own thin function around an SDK.
- **Framework** — higher-level libraries (agents, chains) built on SDKs.

## Common Mistakes

- Creating a new client on every request; make one and reuse it.
- Ignoring SDK version updates, then missing new features or deprecation notices.
- Importing the SDK in browser code.
- Adding a heavy framework when a ten-line SDK call suffices.

## Related Topics

[REST APIs for AI Applications](/topics/ai-development/rest-apis-for-ai-applications), [API Requests and Responses](/topics/ai-development/api-requests-and-responses), [Streaming AI Responses](/topics/ai-development/streaming-responses).

## Summary

- SDKs wrap the REST API with types, retries and helpers.
- Install, create one client, call a method.
- Catch the SDK's error types; set timeouts.
- Use raw HTTP only for unsupported languages or debugging.
