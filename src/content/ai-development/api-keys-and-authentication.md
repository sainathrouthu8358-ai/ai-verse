---
description: How API keys work, why they must never reach the browser, and how to store, rotate and protect them in an AI app.
difficulty: beginner
keywords: api key, authentication, secrets, environment variables, .env, bearer token, rotation, security
related: ai-development/ai-application-security, ai-development/understanding-ai-apis, ai-development/rest-apis-for-ai-applications, ai-development/deploying-ai-applications
---

## Introduction

An **API key** is a long secret string that tells the provider "this request is from me, bill my account." Anyone who has your key can spend your money. Leaked keys are one of the most common and costly beginner mistakes, so handling them correctly is the first security skill to learn.

## Simple Definition

> An **API key** is a password for your application's account with a provider, sent with every request to prove who is calling.

## Why Is It Important?

- A stolen key lets strangers run up your bill within hours.
- Bots scan public GitHub repositories continuously for keys.
- Frontend code is public: anything in a JavaScript bundle or WordPress page can be read by any visitor.

## How Does It Work?

```mermaid
%% title: Wrong vs right: where the API key lives
flowchart LR
    subgraph BAD["WRONG: key in the browser"]
        direction TB
        B1["Browser<br/>key in JavaScript"]:::client -- "key visible to anyone" --> P1["Provider API"]:::external
    end
    subgraph GOOD["RIGHT: key on your server"]
        direction TB
        B2["Browser<br/>no key"]:::client -- "user session or token" --> S2["Your server<br/>key in environment"]:::service
        S2 -- "key in header" --> P2["Provider API"]:::external
    end
```

The same flow as a sequence over time:

```mermaid
%% title: Key handling sequence: who authenticates to whom
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Your server
    participant P as Provider API
    B->>S: Request with user login or session
    S->>S: Verify user, load key from environment
    S->>P: HTTPS request, key in header
    P-->>S: Response
    S-->>B: Result only, never the key
```

The key travels in an HTTP header, usually `Authorization: Bearer <key>` or a provider-specific header like `x-api-key`. SDKs add it for you.

**The golden rule:** the key exists only on your server. Your users authenticate to *your* backend (session, login, token), and your backend authenticates to the provider.

### Where to store it

| Place | Verdict |
|---|---|
| Frontend code / `NEXT_PUBLIC_*` / `VITE_*` variables | Never; these are shipped to the browser |
| Hard-coded in source | Never; ends up in git |
| `.env` file listed in `.gitignore` | Fine for local development |
| Host's secret manager / environment settings | Right for production |

## Real-World Examples

- A developer commits `.env` to a public repo; the key is abused within minutes.
- A WordPress plugin stores the key in the options table in plain text and prints it into admin JavaScript, exposing it to anyone with access. Better: define it in `wp-config.php` or an environment variable and call the API from PHP only.

## Practical Applications

Create a separate key per environment (dev, staging, prod), set **spending limits** in the provider dashboard, and rotate keys on a schedule or immediately after any suspected leak.

## Code Examples

`.env` (never committed):

```bash
ANTHROPIC_API_KEY=sk-your-secret-here
```

`.gitignore`:

```bash
.env
```

Server code that fails fast when the key is missing and protects its own route:

```ts
import "dotenv/config";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";

if (!process.env.ANTHROPIC_API_KEY) throw new Error("Missing ANTHROPIC_API_KEY");
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const app = express();
app.use(express.json());

// Your own auth: only logged-in users may spend your money
function requireUser(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (req.headers.authorization !== `Bearer ${process.env.APP_TOKEN}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.post("/api/ask", requireUser, async (req, res) => {
  const r = await client.messages.create({
    model: process.env.MODEL_ID!,
    max_tokens: 300,
    messages: [{ role: "user", content: String(req.body.q ?? "") }],
  });
  res.json({ answer: r.content[0].type === "text" ? r.content[0].text : "" });
});
app.listen(3000);
```

(`APP_TOKEN` is a simplified stand-in; real apps use proper user sessions or JWTs.)

## Related Terminology

- **Bearer token** — a credential sent in the `Authorization` header.
- **Environment variable** — a setting provided outside your code.
- **Rotation** — replacing a key with a new one and revoking the old.
- **Scope** — what a key is allowed to do.

## Common Mistakes

- Putting the key in React, Vue or theme JavaScript.
- Committing `.env`; if it happens, revoke the key (deleting the commit is not enough).
- An open proxy endpoint with no user authentication or rate limit.
- Logging full request headers.

## Related Topics

[AI Application Security](/topics/ai-development/ai-application-security), [REST APIs for AI Applications](/topics/ai-development/rest-apis-for-ai-applications), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- The key is a password that bills your account.
- Keep it server-side, in environment variables or a secret manager.
- Authenticate your own users and rate-limit your endpoint.
- Rotate and revoke on any leak; set spending limits.
