---
description: The typical layers of an AI-powered application, from the UI to the model API, and where each responsibility belongs.
difficulty: intermediate
keywords: architecture, layers, backend, orchestration, rag, gateway, prompt, vector database, ai app design
related: ai-development/how-ai-applications-work, ai-development/introduction-to-ai-application-development, ai-development/ai-application-security, ai-development/deploying-ai-applications
---

## Introduction

Almost every AI app, from a simple chat box to a document assistant, is built from the same handful of layers. Knowing them lets you place each piece of code in the right spot and swap parts later (a different model, a new database) without rewriting everything.

## Simple Definition

> **AI application architecture** is how the UI, your backend, supporting data stores and the model API are arranged and talk to each other.

## Why Is It Important?

- **Security:** the layer that holds secrets must never be the browser.
- **Cost control:** one central place can enforce limits and log usage.
- **Flexibility:** models change quickly; a clean boundary makes switching cheap.
- **Debugging:** when an answer is bad, you need to know which layer caused it.

## How Does It Work?

```mermaid
%% title: AI application architecture: components and how they communicate
flowchart TB
    subgraph CL["CLIENT"]
        UI["Web, mobile or WordPress front end<br/>renders streamed output, holds no secrets"]:::client
    end
    subgraph BE["YOUR BACKEND"]
        API["Backend API<br/>auth, validation, rate limits, API keys"]:::service
        ORCH["Orchestration layer<br/>build prompt, call tools, loop until done"]:::service
        OBS["Logging and monitoring<br/>prompts, tokens, latency, errors"]:::service
    end
    subgraph EXT["EXTERNAL SERVICES"]
        LLM["Model API<br/>LLM provider"]:::ai
        TOOLS["Tool APIs<br/>search, payments, email, CRM"]:::external
    end
    subgraph DATA["DATA STORES"]
        DB[("Relational database<br/>users, chat history")]:::store
        VDB[("Vector database<br/>document embeddings")]:::store
        FS[("File storage")]:::store
    end
    UI -- "HTTPS request" --> API
    API -- "streamed reply: SSE" --> UI
    API --> ORCH
    ORCH -- "prompt + tools" --> LLM
    LLM -- "text or tool request" --> ORCH
    ORCH -- "run tool" --> TOOLS
    ORCH -- "history" --> DB
    ORCH -- "semantic search" --> VDB
    ORCH -- "files" --> FS
    API -.-> OBS
    ORCH -.-> OBS
    LLM ~~~ TOOLS
    DB ~~~ VDB
    VDB ~~~ FS
```

1. **Client UI.** Collects input and renders output, often streamed. Never contains secrets.
2. **Backend API.** Authenticates the user, validates input, applies rate limits, keeps the API key.
3. **Orchestration layer.** The "brain wiring": assembles the **prompt** (system instructions + conversation history + retrieved context), calls the model, runs tools the model requests, and loops until done.
4. **Model API.** The hosted LLM. Treated as an external, slow, fallible service.
5. **Data stores.** A normal database for users and chat history; optionally a **vector database** for searching documents by meaning (used in RAG, Retrieval-Augmented Generation, where relevant text is fetched and added to the prompt).
6. **Observability.** Logs of prompts, responses, token counts, latency and errors.

### Build thin first

| Stage | What you add |
|---|---|
| Prototype | UI + one backend route + model call |
| Product | History in a database, auth, streaming, error handling |
| Scale | Retrieval, caching, queues, monitoring, fallbacks |

## Real-World Examples

- **Docs chatbot:** UI -> backend -> embed question -> vector DB search -> prompt with top passages -> model -> streamed answer.
- **Email classifier:** a background job (queue) calls the model per message and writes a label to the database; no live UI involved.

## Practical Applications

Put model calls behind **one module** in your backend, so prompts, retries, logging and model choice live in a single place.

## Code Examples

A thin boundary between your routes and the provider:

```ts
// llm.ts - the only file that knows which provider we use
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function generate(system: string, user: string): Promise<string> {
  const res = await client.messages.create({
    model: process.env.MODEL_ID!,
    max_tokens: 800,
    system,
    messages: [{ role: "user", content: user }],
  });
  const block = res.content[0];
  return block.type === "text" ? block.text : "";
}
```

```ts
// routes.ts - business logic never touches the SDK
import express from "express";
import { generate } from "./llm";

const app = express();
app.use(express.json());

app.post("/api/summarize", async (req, res) => {
  const text = String(req.body.text ?? "").slice(0, 20000); // validate and cap input
  const summary = await generate("Summarize in 3 bullet points.", text);
  res.json({ summary });
});
```

If you change providers later, you edit only `llm.ts`.

## Related Terminology

- **Orchestration** — coordinating prompts, tools and calls into a workflow.
- **RAG** — adding retrieved documents to the prompt.
- **Gateway** — a proxy in front of model APIs for keys, limits and logging.
- **Observability** — being able to see what the system did and why.

## Common Mistakes

- Calling the model from the browser.
- Scattering prompt strings and SDK calls across the codebase.
- No logging, so bad answers cannot be reproduced.
- Sending unlimited user input straight to the model (cost and abuse risk).

## Related Topics

[How AI Applications Work](/topics/ai-development/how-ai-applications-work), [AI Application Security](/topics/ai-development/ai-application-security), [Deploying AI Applications](/topics/ai-development/deploying-ai-applications).

## Summary

- Layers: UI, backend, orchestration, model API, data stores, monitoring.
- The backend holds secrets and enforces limits.
- Isolate provider code in one module.
- Start thin, add layers only when needed.
