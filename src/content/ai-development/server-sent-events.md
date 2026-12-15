---
description: The simple HTTP protocol most AI streaming uses: the text format, event fields, EventSource, automatic reconnection, and how it compares to fetch streaming.
difficulty: intermediate
keywords: sse, server-sent events, EventSource, text/event-stream, event, data, id, retry, last-event-id, reconnection, fetch streaming
related: ai-development/streaming-responses, ai-development/websockets, ai-development/error-handling, ai-development/deploying-ai-applications
---

## Introduction

[Streaming](/topics/ai-development/streaming-responses) shows how to use it; this article opens the box. **Server-Sent Events (SSE)** is a tiny standard on top of ordinary HTTP: the server keeps a response open and keeps writing lines of text, and the browser reads them as they arrive.

## Simple Definition

> **SSE** is a one-way channel from server to browser over a normal HTTP response with `Content-Type: text/event-stream`, using a simple line-based text format.

## Why Is It Important?

- It is what provider APIs and most chat UIs use to stream tokens.
- It needs no special server, works through normal HTTP infrastructure and has built-in reconnection.
- Knowing the format lets you parse streams correctly and debug them with `curl`.

## How Does It Work?

```mermaid
%% title: SSE connection lifecycle and reconnect
sequenceDiagram
    autonumber
    participant C as Client
    participant S as Server
    C->>S: GET (Accept: text/event-stream)
    S-->>C: 200, text/event-stream, connection stays open
    loop Events over time
        S-->>C: id + data lines, blank line
        Note over C: Handle each event
    end
    Note over C,S: Connection drops
    C->>S: GET again with Last-Event-ID
    S-->>C: Resume from the last id
```

### The wire format

Each event is a few `field: value` lines, ended by a **blank line**:

```
event: token
id: 42
data: {"text":"Hello"}

data: plain message with no event name

: this is a comment, often used as a keep-alive ping

retry: 5000
```

| Field | Meaning |
|---|---|
| `data:` | The payload. Multiple `data:` lines in one event are joined with newlines |
| `event:` | Optional event name (default is `message`) |
| `id:` | Optional ID; the browser remembers the last one |
| `retry:` | Reconnect delay in milliseconds |
| `:` comment | Ignored by clients; useful as a heartbeat |

### Reconnection

If the connection drops, `EventSource` reconnects automatically and sends the header `Last-Event-ID` so your server can resume. For LLM output this is rarely worth resuming mid-answer, so many apps close the stream themselves when finished.

### EventSource vs fetch streaming

| | `EventSource` | `fetch` + reader |
|---|---|---|
| Methods | GET only | Any (POST with a body) |
| Custom headers (auth) | Not supported | Supported |
| Auto-reconnect | Yes | You write it |
| Parsing | Built in | You parse the format |

Chat requests carry a prompt and often an auth token, so AI apps usually choose `fetch` (as in the streaming article). `EventSource` suits simple GET feeds such as notifications or job progress.

## Real-World Examples

- Chat UI receiving tokens.
- A progress bar for a long background job.
- Live dashboards and notification feeds.

## Practical Applications

Use SSE for server-to-client pushes. For two-way real-time traffic such as voice, see [WebSockets](/topics/ai-development/websockets).

## Code Examples

Server (Express) sending named events and a heartbeat:

```ts
import express from "express";
const app = express();

app.get("/api/progress", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no", // ask Nginx not to buffer
  });

  let n = 0;
  const timer = setInterval(() => {
    n += 10;
    res.write(`event: progress\nid: ${n}\ndata: ${JSON.stringify({ percent: n })}\n\n`);
    if (n >= 100) {
      res.write("event: done\ndata: {}\n\n");
      clearInterval(timer);
      res.end();
    }
  }, 500);

  // Stop work if the client leaves
  req.on("close", () => clearInterval(timer));
});

app.listen(3000);
```

Browser with `EventSource`:

```ts
const source = new EventSource("/api/progress");

source.addEventListener("progress", (e) => {
  const { percent } = JSON.parse((e as MessageEvent).data);
  console.log(`${percent}%`);
});

source.addEventListener("done", () => source.close()); // close, or it will reconnect!
source.onerror = () => console.log("connection problem, browser will retry");
```

Test it without a browser: `curl -N http://localhost:3000/api/progress` (`-N` disables curl's buffering).

## Related Terminology

- **text/event-stream** — the SSE content type.
- **Heartbeat** — periodic comment line that keeps idle connections open.
- **Last-Event-ID** — header sent on reconnect.
- **Proxy buffering** — intermediaries holding data back, breaking streams.

## Common Mistakes

- Forgetting the blank line that ends an event, so nothing fires.
- Not calling `close()`, causing endless reconnect loops after completion.
- Proxies or compression buffering the stream; disable them for the route.
- Using `EventSource` when you need POST or an auth header.
- Splitting on single newlines when parsing manually instead of blank lines.

## Related Topics

[Streaming AI Responses](/topics/ai-development/streaming-responses), [WebSockets](/topics/ai-development/websockets), [Error Handling](/topics/ai-development/error-handling), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- SSE is a one-way text stream over HTTP, ended per event by a blank line.
- Fields: `data`, `event`, `id`, `retry`, plus `:` comments.
- `EventSource` reconnects automatically but is GET-only; AI apps often use `fetch` instead.
- Disable proxy buffering and close streams when finished.
