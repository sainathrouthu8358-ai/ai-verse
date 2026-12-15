---
description: Show an AI answer word by word as it is generated, instead of making users stare at a spinner. Learn how streaming works and how to implement it end to end.
difficulty: intermediate
keywords: streaming, SSE, server-sent events, stream, fetch, ReadableStream, chunks, latency, time to first token
related: ai-development/server-sent-events, ai-development/websockets, ai-development/error-handling, ai-development/understanding-ai-apis
---

## Introduction

An LLM can take 10–30 seconds to write a long answer. If your UI waits for the full response, users see a blank screen and assume the app is broken. **Streaming** sends the answer in small pieces as soon as they're generated, so text begins appearing in under a second — the typing effect you see in ChatGPT.

## Simple Definition

> **Streaming** means the server sends a response in many small chunks over one open connection, instead of one big message at the end.

## Why Is It Important?

- **Perceived speed.** Total time is unchanged, but *time to first token* drops from many seconds to a fraction of one.
- **Better UX.** Users can start reading, and can stop a wrong answer early.
- **Fewer timeouts.** Long generations don't hit a gateway timeout while the connection stays alive with data flowing.

## How Does It Work?

```mermaid
%% title: Streaming a reply, with the cancel path
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Your server
    participant M as LLM provider
    Note over B: User sends a message
    B->>S: POST /api/chat
    S->>M: Request with stream: true
    loop Until the model finishes
        M-->>S: Next text piece
        S-->>B: SSE event
        Note over B: Append text
    end
    M-->>S: Final event (usage)
    S-->>B: Done event
    opt Cancel
        Note over B: User leaves or clicks stop
        B--xS: Closed
        S->>M: Stop provider call
    end
```

1. Your server asks the provider for a streamed response (`stream: true`).
2. The model generates one token at a time and the provider pushes them as events.
3. Your server forwards each piece to the browser, usually as **Server-Sent Events** ([SSE](/topics/ai-development/server-sent-events)).
4. The browser reads the stream and appends each piece to the screen.
5. A final event signals completion (often with usage/token counts).

### SSE vs WebSockets

| | SSE | WebSockets |
|---|---|---|
| Direction | Server → client | Two-way |
| Built on | Plain HTTP | Separate protocol |
| Best for | Chat text streaming | Voice, collaborative apps |
| Reconnect | Automatic | Manual |

For text chat, SSE is usually the simplest choice.

## Real-World Examples

- **Support chat widget:** answers type out live, so customers can read the first sentence immediately.
- **AI writing assistant in a CMS:** drafts appear progressively; the editor can click *Stop*.
- **Code assistants:** code appears line by line as it's generated.

## Practical Applications

Use streaming for any user-facing text generation longer than a sentence or two. Skip it for short outputs, background jobs, or when you must validate the *complete* result (such as strict JSON) before showing anything.

## Code Examples

### Server (Node.js + Express)

```ts
import express from "express";
import Anthropic from "@anthropic-ai/sdk";

const app = express();
app.use(express.json());
const client = new Anthropic(); // key comes from the environment, never the browser

app.post("/api/chat", async (req, res) => {
  // Tell the browser this is an event stream
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = client.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 1000,
      messages: [{ role: "user", content: req.body.message }],
    });

    // Forward each text piece as one SSE event
    stream.on("text", (text) => res.write(`data: ${JSON.stringify({ text })}\n\n`));
    await stream.finalMessage();
    res.write("data: [DONE]\n\n");
  } catch {
    res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
  } finally {
    res.end();
  }
});

app.listen(3000);
```

### Browser (fetch + ReadableStream)

```ts
async function ask(message: string, onText: (t: string) => void) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // Events are separated by a blank line; keep any partial event in the buffer
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const event of events) {
      const data = event.replace(/^data: /, "");
      if (data === "[DONE]") return;
      const parsed = JSON.parse(data);
      if (parsed.text) onText(parsed.text);
    }
  }
}

// Usage: append text to the page as it arrives
let answer = "";
ask("Explain tokens simply", (t) => { answer += t; document.querySelector("#out")!.textContent = answer; });
```

Step by step: the server sets SSE headers and writes one `data:` line per chunk; the browser reads raw bytes, rebuilds complete events (a chunk may end mid-event, hence the buffer), and appends each piece.

## Related Terminology

- **Chunk / delta** — one small piece of a streamed response.
- **Time to first token (TTFT)** — delay before the first piece arrives.
- **SSE** — Server-Sent Events, a one-way streaming format over HTTP.
- **Backpressure** — slowing a fast producer when the consumer can't keep up.

## Common Mistakes

- Calling the provider directly from the browser and exposing the API key.
- Buffering proxies (some CDNs/Nginx setups) that hold the stream until it ends — disable buffering for this route.
- Parsing each network chunk as a complete event instead of buffering.
- Not handling mid-stream errors and user cancellation (use `AbortController`).

## Related Topics

[Server-Sent Events (SSE)](/topics/ai-development/server-sent-events), [WebSockets](/topics/ai-development/websockets), [Error Handling](/topics/ai-development/error-handling).

## Summary

- Streaming delivers the answer in pieces, so users see text almost immediately.
- Your **server** calls the model with streaming on and forwards chunks, usually via SSE.
- The client buffers, parses events and appends text; handle errors and cancellation.
- Keep API keys on the server.
