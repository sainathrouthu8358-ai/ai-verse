---
description: Follow one user request step by step through a complete AI app, from the click in the browser to the answer on screen.
difficulty: beginner
keywords: request lifecycle, chat app, how ai apps work, conversation history, system prompt, stateless, end to end
related: ai-development/ai-application-architecture, ai-development/understanding-ai-apis, ai-development/streaming-responses, ai-development/api-requests-and-responses
---

## Introduction

The best way to understand an AI app is to follow one message from start to finish. We will trace a user typing "How do I reset my password?" into a support chat widget.

## Simple Definition

> An AI application turns user input into a **prompt**, sends it to a model, and turns the model's output back into something useful for the user.

## Why Is It Important?

Most beginner bugs come from misunderstanding one fact: **the model remembers nothing between calls.** Every request must carry everything the model needs. Once you see the full path, you know where context, cost and errors come from.

## How Does It Work?

```mermaid
%% title: One chat request, end to end
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Server
    participant M as Model
    Note over B: User types
    B->>S: POST /api/chat
    Note over S: Check limits
    Note over S: Load history from database
    Note over S: Build prompt
    S->>M: Call, streamed
    loop Each chunk
        M-->>S: Token chunk
        S-->>B: Forward chunk
        Note over B: Show text
    end
    M-->>S: Usage
    Note over S: Save reply and usage to database
```

1. **User sends a message.** The browser posts it to *your* server, not to the AI provider.
2. **Server checks.** Is the user logged in? Under their rate limit? Is the input a sane size?
3. **Load context.** The server fetches earlier messages from your database.
4. **Build the prompt.** Typically three parts: a **system prompt** (standing rules, such as "You are a helpful support agent for Acme"), the **history**, and the **new message**.
5. **Call the model.** The provider tokenizes the text, generates a reply one token at a time and returns it, ideally streamed.
6. **Post-process.** Optionally validate, filter or format the output.
7. **Respond and store.** Send the text to the browser, save it so the next turn can include it, and log token usage for cost tracking.

### Why "stateless" matters

The model only sees what is in the current request. A chat feels continuous because *your server re-sends the history every time*. Long chats therefore cost more and eventually exceed the model's **context window** (the maximum amount of text it can consider at once).

## Real-World Examples

- A chatbot that "remembers" your name is simply replaying earlier messages.
- A document Q&A tool adds relevant passages to step 4, so the model answers from your content.

## Practical Applications

Understanding the loop lets you add features at the right step: personalisation in step 4, moderation in step 6, analytics in step 7.

## Code Examples

```ts
import express from "express";
import Anthropic from "@anthropic-ai/sdk";

type Msg = { role: "user" | "assistant"; content: string };
const histories = new Map<string, Msg[]>(); // demo only; use a real database
const client = new Anthropic();
const app = express();
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const { sessionId, message } = req.body as { sessionId: string; message: string };
  if (!message || message.length > 4000) return res.status(400).json({ error: "Bad input" });

  const history = histories.get(sessionId) ?? [];            // step 3
  history.push({ role: "user", content: message });

  const reply = await client.messages.create({               // steps 4-5
    model: process.env.MODEL_ID!,
    max_tokens: 500,
    system: "You are a concise support agent for Acme.",
    messages: history,                                       // whole conversation, every time
  });

  const text = reply.content[0].type === "text" ? reply.content[0].text : "";
  history.push({ role: "assistant", content: text });        // step 7
  histories.set(sessionId, history);
  console.log("tokens", reply.usage.input_tokens, reply.usage.output_tokens);
  res.json({ text });
});

app.listen(3000);
```

Notice `messages: history`: the full conversation goes out on every call.

## Related Terminology

- **System prompt** — standing instructions from the developer.
- **Context window** — the limit on text per request.
- **Stateless** — nothing is remembered between calls.
- **Inference** — the model generating its answer.

## Common Mistakes

- Assuming the provider stores your conversation.
- Letting history grow forever; trim or summarise old turns.
- Skipping input size limits.
- Forgetting to store the assistant's reply, so the next turn loses context.

## Related Topics

[AI Application Architecture](/topics/ai-development/ai-application-architecture), [Understanding AI APIs](/topics/ai-development/understanding-ai-apis), [Streaming AI Responses](/topics/ai-development/streaming-responses).

## Summary

- Browser -> your server -> model API -> back, with checks on the way.
- The prompt = system rules + history + new message.
- Models are stateless; your server supplies memory.
- Log usage on every call.
