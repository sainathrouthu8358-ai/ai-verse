---
description: Understand WebSockets, the two-way real-time connection behind voice assistants and live apps, and learn when to choose them over SSE for AI features.
difficulty: intermediate
keywords: websocket, ws, real-time, bidirectional, voice, live, full duplex, socket, ping pong
related: ai-development/server-sent-events, ai-development/streaming-responses, ai-development/deploying-ai-applications, ai-development/ai-application-security
---

## Introduction

Normal web requests work like letters: the browser sends one, the server sends one back, and the conversation is over. **WebSockets** work like a phone call. Once connected, either side can speak at any moment, as long as the line stays open. For AI apps this matters when you are not just streaming text *down* to a user, but also streaming things *up*, such as microphone audio, while the model is already replying.

## Simple Definition

> A **WebSocket** is a long-lived, two-way connection between a browser and a server. After a one-time handshake, both sides can send messages whenever they like, with no new request each time.

## Why Is It Important?

- **Two-way, low latency.** A user can interrupt the AI mid-sentence (barge-in) because audio keeps flowing both ways.
- **Live, shared state.** Several users can watch the same AI-assisted document change in real time.
- **Less overhead.** No repeated HTTP headers for every small message.

Many AI providers offer real-time voice or "live" APIs that are WebSocket based, so you will meet them as soon as you build anything voice-driven.

## How Does It Work?

It starts as a normal HTTP request that asks to "upgrade" to the WebSocket protocol. If the server agrees, the same TCP connection stays open and switches to a message-based protocol.

```mermaid
%% title: WebSocket lifecycle
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Server
    B->>S: HTTP request with Upgrade header
    S-->>B: 101 Switching Protocols
    Note over B,S: Same TCP connection stays open
    par Both directions, any time
        B->>S: Message frame
    and
        S->>B: Message frame
    end
    S-->>B: ping
    B-->>S: pong
    B->>S: Close frame
    S-->>B: Close frame
    Note over B,S: Connection ends
```

Messages are small packages called **frames**, either text (often JSON) or binary (audio). The connection stays alive with **ping/pong** frames, tiny heartbeats that prove the other side is still there.

### WebSockets vs SSE vs plain requests

| | Plain HTTP | SSE | WebSocket |
|---|---|---|---|
| Direction | Request, then response | Server to client | Both ways |
| Streaming a chat answer | No | Great | Works, more setup |
| Audio from the user's mic | Awkward | No | Great |
| Auto-reconnect | n/a | Built in | You write it |
| Works through simple proxies | Yes | Mostly | Needs upgrade support |

Rule of thumb: **text chat, use [SSE](/topics/ai-development/server-sent-events). Voice or truly interactive, use WebSockets.**

## Real-World Examples

- **Voice assistant:** the browser sends mic audio up while synthesized speech streams down.
- **Live transcription:** audio chunks go up, partial captions come back within a fraction of a second.
- **Collaborative editor with AI suggestions:** everyone sees the AI's edits as they happen.

## Practical Applications

A common pattern is a **relay**: the browser connects to *your* WebSocket server, and your server opens a second connection to the AI provider. The browser never sees your API key, and you can add authentication, logging and rate limiting in the middle.

## Code Examples

### Server: an authenticated echo-style relay (Node.js + `ws`)

```ts
import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (socket: WebSocket, req) => {
  // Authenticate during the handshake, e.g. a short-lived token in the URL
  const url = new URL(req.url ?? "", "http://localhost");
  if (url.searchParams.get("token") !== "demo-token") {
    socket.close(1008, "Unauthorized"); // 1008 = policy violation
    return;
  }

  // Heartbeat: drop dead connections
  let alive = true;
  socket.on("pong", () => (alive = true));
  const timer = setInterval(() => {
    if (!alive) return socket.terminate();
    alive = false;
    socket.ping();
  }, 30_000);

  socket.on("message", async (raw) => {
    let msg: { text?: string };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return socket.send(JSON.stringify({ error: "Invalid JSON" }));
    }
    // Here you would call your AI provider using a server-side key,
    // then send pieces back as they arrive:
    for (const word of `You said: ${msg.text ?? ""}`.split(" ")) {
      socket.send(JSON.stringify({ type: "delta", text: word + " " }));
    }
    socket.send(JSON.stringify({ type: "done" }));
  });

  socket.on("close", () => clearInterval(timer));
});
```

### Browser: connect, send, reconnect

```ts
function connect(onText: (t: string) => void) {
  const ws = new WebSocket("wss://example.com/chat?token=demo-token");

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.type === "delta") onText(msg.text);
  };

  // Browsers do NOT reconnect for you
  ws.onclose = () => setTimeout(() => connect(onText), 1000);

  return ws;
}

const ws = connect((t) => (document.querySelector("#out")!.textContent += t));
ws.addEventListener("open", () => ws.send(JSON.stringify({ text: "Hello" })));
```

Step by step: the server checks a token at connection time, starts a heartbeat, parses each incoming JSON message, and sends many small `delta` messages followed by `done`. The browser appends deltas and reconnects if the line drops. Use `wss://` (encrypted), the WebSocket equivalent of HTTPS.

## Related Terminology

- **Handshake**: the initial HTTP upgrade that opens the socket.
- **Frame**: one message unit on the wire.
- **Full duplex**: both sides can talk simultaneously.
- **Barge-in**: the user interrupting the AI while it speaks.
- **Backpressure**: slowing the sender when the receiver cannot keep up.

## Common Mistakes / Limitations

- Using WebSockets for plain text chat when SSE would be simpler and reconnect automatically.
- Putting the AI provider key in the browser instead of relaying through your server.
- No authentication on the handshake, so anyone can open sockets and burn your budget.
- Forgetting heartbeats, leaving "zombie" connections that eat server memory.
- Deploying on serverless platforms that cannot hold long-lived connections (see [Deploying AI Applications](/topics/ai-development/deploying-ai-applications)).
- Scaling: each socket is stateful, so load balancers need sticky sessions or a shared message bus.

## Related Topics

[Streaming AI Responses](/topics/ai-development/streaming-responses), [Server-Sent Events (SSE)](/topics/ai-development/server-sent-events), [AI Application Security](/topics/ai-development/ai-application-security), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- A WebSocket is a persistent two-way connection started by an HTTP upgrade.
- Choose it for voice and live collaboration; prefer SSE for one-way text streaming.
- Relay through your own server so keys stay private, authenticate the handshake, and add heartbeats and reconnect logic.
- Stateful connections make deployment and scaling more demanding than plain requests.
