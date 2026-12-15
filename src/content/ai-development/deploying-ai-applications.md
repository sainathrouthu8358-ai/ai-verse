---
description: Take an AI app to production with the right hosting choice, environment variables, health checks and streaming-friendly settings, plus the gotchas that bite first-time deployers.
difficulty: intermediate
keywords: deployment, production, environment variables, serverless, server, Docker, streaming, timeouts, health check, monitoring, Nginx
related: ai-development/ai-application-security, ai-development/error-handling, ai-development/streaming-responses, ai-development/pricing-and-cost, ai-development/websockets
---

## Introduction

Your AI app works on `localhost`. Deploying it means putting it on someone else's computer, safely, so many people can use it. For a frontend or WordPress developer the basics feel familiar, but AI adds three twists: secret API keys, slow responses (many seconds), and **streaming**, which some hosting setups quietly break.

## Simple Definition

> **Deploying** an AI application means packaging your code, giving it its configuration and secrets, running it on a host reachable from the internet, and watching it so you notice problems before users do.

## Why Is It Important?

- A wrong setup leaks keys or burns money.
- Platform time limits can cut off long model responses.
- Streaming can appear to "stop working" in production only.
- Reliability and monitoring decide whether people trust the product.

## How Does It Work?

### Choosing where to run

| | Serverless functions | Always-on server or container |
|---|---|---|
| Examples | Cloud functions, edge functions | VPS, container platform |
| Scaling | Automatic, per request | You set instance count |
| Idle cost | Near zero | Pay while running |
| Request time limit | Often short (check yours) | Effectively none |
| Streaming | Works if platform supports it | Works well |
| WebSockets | Usually poor fit | Good fit |
| Setup effort | Low | Medium |

Good defaults: a **serverless** route is great for a small chat endpoint with streaming support and modest traffic. Choose a **server or container** for WebSockets, long jobs (summarizing a big file), or steady heavy traffic.

```mermaid
%% title: Typical production layout
flowchart TD
    B["Browser"]:::client
    CDN["CDN or static host<br/>frontend"]:::external
    API["Your API<br/>server or function"]:::service
    SEC["Secrets and<br/>environment variables"]:::store
    P["AI provider"]:::ai
    MON["Logs, metrics<br/>monitoring and alerts"]:::service
    B -- "load app" --> CDN
    B -- "HTTPS" --> API
    SEC -- "API key" --> API
    API -- "request + key" --> P
    API -.-> MON
```

### Configuration and secrets

Follow the **12-factor** idea: code is the same everywhere, settings come from **environment variables** (values set outside your code). Keep keys in your host's secrets feature, never in Git, never in frontend bundles (anything prefixed for the browser, such as `NEXT_PUBLIC_`, is public). Use separate keys for staging and production.

### Streaming gotchas

- **Proxy buffering:** Nginx and some CDNs hold responses until finished. Disable buffering for the route.
- **Timeouts:** idle or total time limits at the load balancer or platform can cut a stream. Raise them or send heartbeats.
- **Compression:** gzip can delay small chunks on some setups.
- **Serverless limits:** check your platform's maximum duration and whether it flushes streamed output.
- **Client disconnects:** stop the provider call when the user leaves, so you do not pay for unread text.

## Real-World Examples

- **Portfolio chatbot:** static frontend on a CDN, one serverless function calls the model, key in the platform's secrets.
- **Support assistant:** container on a managed platform with 2 instances behind a load balancer, logs shipped to a dashboard.
- **Voice agent:** a long-lived server holding [WebSocket](/topics/ai-development/websockets) connections, with sticky sessions.

## Practical Applications

Release checklist: env vars set, health endpoint working, HTTPS on, CORS restricted to your domain, rate limits on, budget alerts configured, logs free of secrets, and a rollback plan (keep the previous version deployable).

## Code Examples

### Production-ready Express server

```ts
import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";

const required = ["ANTHROPIC_API_KEY", "ALLOWED_ORIGIN"];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing env var: ${name}`); // fail fast on boot
}

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN })); // only your frontend may call this
app.use(express.json({ limit: "10kb" }));
const client = new Anthropic();

// Health check: platforms ping this to know the app is alive
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/chat", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no"); // tells Nginx not to buffer this response
  res.flushHeaders();

  const controller = new AbortController();
  res.on("close", () => controller.abort()); // stop paying if the user leaves

  try {
    const stream = client.messages.stream(
      {
        model: "claude-sonnet-5-5",
        max_tokens: 800,
        messages: [{ role: "user", content: String(req.body.message ?? "").slice(0, 4000) }],
      },
      { signal: controller.signal },
    );
    stream.on("text", (text) => res.write(`data: ${JSON.stringify({ text })}\n\n`));
    await stream.finalMessage();
    res.write("data: [DONE]\n\n");
  } catch {
    if (!controller.signal.aborted) res.write(`data: ${JSON.stringify({ error: "Failed" })}\n\n`);
  } finally {
    res.end();
  }
});

// Graceful shutdown so deploys do not cut live streams abruptly
const server = app.listen(Number(process.env.PORT) || 3000);
process.on("SIGTERM", () => server.close(() => process.exit(0)));
```

### Dockerfile

```dockerfile
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Run it with `docker run -e ANTHROPIC_API_KEY=... -e ALLOWED_ORIGIN=https://yoursite.com ...`. Secrets are passed at run time, never baked into the image.

### Nginx location for streaming

```nginx
location /api/chat {
    proxy_pass http://app:3000;
    proxy_buffering off;        # send chunks immediately
    proxy_read_timeout 120s;    # allow long generations
}
```

## Related Terminology

- **Environment variable**: a setting supplied outside your code.
- **Cold start**: delay when a serverless function wakes up.
- **Health check**: an endpoint platforms use to test your app.
- **CI/CD**: automated testing and deployment on every code change.
- **Observability**: logs, metrics and traces to see what the app is doing.

## Common Mistakes / Limitations

- Committing `.env` files or building keys into frontend code.
- Testing streaming only locally, then finding it buffered in production.
- Ignoring platform time limits on serverless functions.
- Unrestricted CORS (`*`) with no authentication on the API.
- No monitoring of errors, latency and token spend.
- Skipping a rollback plan.

## Related Topics

[AI Application Security](/topics/ai-development/ai-application-security), [Error Handling](/topics/ai-development/error-handling), [Streaming AI Responses](/topics/ai-development/streaming-responses), [AI API Pricing and Cost Management](/topics/ai-development/pricing-and-cost), [WebSockets](/topics/ai-development/websockets).

## Summary

- Pick serverless for simple, spiky traffic; pick servers or containers for WebSockets and long jobs.
- Keep configuration and secrets in environment variables, validated at startup.
- Disable proxy buffering, raise timeouts and handle client disconnects for streaming.
- Add health checks, restricted CORS, monitoring, budget alerts and a rollback plan.
