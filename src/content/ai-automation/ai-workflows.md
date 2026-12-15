---
description: Learn how to chain AI steps with ordinary business logic into reliable workflows, with branching, validation, retries and a webhook-driven example.
difficulty: intermediate
keywords: AI workflow, prompt chaining, webhook, orchestration, n8n, branching, retries, idempotency
related: ai-automation/introduction-to-ai-automation, prompt-engineering/prompt-chaining, ai-frameworks/n8n, ai-agents/introduction-to-ai-agents, ai-development/error-handling
---

## Introduction

A single AI call is rarely a useful product. Real value comes from a **workflow**: a sequence of steps where some are AI calls and many are ordinary code, such as fetching data, checking rules, calling APIs and waiting for approval. Designing the workflow well matters more than choosing the model.

## Simple Definition

> An **AI workflow** is a predefined path of steps, where you decide the order and branching in advance, and the AI performs specific tasks at specific points.

This differs from an **agent**, where the model itself decides what to do next. Workflows are more predictable, cheaper to test and easier to explain to a manager, which is why they are the better default for business processes. See [Introduction to AI Agents](/topics/ai-agents/introduction-to-ai-agents) for the other approach.

## Why Is It Important?

- **Reliability:** each step is small and testable on its own.
- **Control:** you decide exactly which actions can happen.
- **Cost:** you can use a cheap model for easy steps and a stronger one only where needed.
- **Debugging:** when something goes wrong you can see which step failed.

## How Does It Work?

Consider a workflow for inbound sales enquiries from a website form.

```mermaid
%% title: Enquiry handling workflow
flowchart TD
    W(["Form webhook trigger"]):::client --> C["Clean and dedupe input"]:::service
    C --> A["AI: classify and extract"]:::ai
    A --> V{"Valid JSON?"}
    V -- "No: retry once" --> A
    V -- "Still invalid" --> P["Send to a person"]:::human
    V -- "Yes: route by category" --> R["Create CRM record"]:::service
    R --> D["AI: draft reply"]:::ai
    D --> H{"Human approves?"}:::human
    H -- "Yes" --> S(["Send email"]):::ok
    H -- "No" --> P
```

The building blocks appear in nearly every workflow:

| Block | What it does | Example |
|---|---|---|
| Trigger | Starts a run | Form webhook, new email, schedule |
| Transform | Cleans or reshapes data | Strip HTML, trim long text |
| AI step | Classifies, extracts, summarizes, drafts | "Return JSON with intent and urgency" |
| Validation | Checks the AI output with code | Schema check, allowed values |
| Branch | Chooses a path | Urgent goes to on-call, spam is dropped |
| Action | Changes something in another system | Create ticket, update spreadsheet |
| Human gate | Waits for approval | Manager approves a refund |

### Chaining steps

**Prompt chaining** means feeding one step's output into the next. For example, step one extracts the customer's question, step two searches your help articles, step three drafts an answer using only those articles. Small focused prompts are usually more accurate than one giant prompt, and you can validate between them. See [Prompt Chaining](/topics/prompt-engineering/prompt-chaining).

### Making it safe to re-run

Webhooks are often delivered twice and steps can fail halfway. Design for this:

- **Idempotency:** running the same input twice must not create two invoices. Store an ID for each processed item and skip duplicates.
- **Retries with limits:** retry transient failures such as timeouts a couple of times with a growing delay, then route to a person.
- **Dead-letter queue:** a place where failed items wait for human attention instead of vanishing.
- **Logging:** record input, output, step and timestamp, with personal data masked where possible.

## Real-World Examples

- **Refund requests:** extract order number and reason, look up the order, apply a policy check in code, and ask a manager to approve anything above a threshold.
- **Recruiting inbox:** classify applications, extract skills into a sheet, and flag a shortlist. The ranking is only a suggestion, because automated screening can encode bias and some regions regulate it.
- **Weekly report:** a schedule pulls metrics, a model writes commentary, and an owner reviews before it is emailed.

## Practical Applications

You can build workflows in a no-code tool such as [n8n](/topics/ai-frameworks/n8n), or in code. Code gives you version control and tests, while visual tools are faster for simple flows and easier for non-developers to read.

## Code Examples

A minimal webhook handler in Node.js with Express. It verifies the request, classifies the enquiry with structured JSON, validates it, and only then acts.

```ts
import express from "express";
import Anthropic from "@anthropic-ai/sdk";

const app = express();
app.use(express.json());
const client = new Anthropic();
const seen = new Set<string>(); // use a database in production
const INTENTS = ["quote", "support", "spam"];

app.post("/webhooks/enquiry", async (req, res) => {
  // 1. Authenticate the sender (shared secret in a header)
  if (req.get("x-webhook-secret") !== process.env.WEBHOOK_SECRET) {
    return res.sendStatus(401);
  }
  const { id, message } = req.body;
  if (seen.has(id)) return res.sendStatus(200); // idempotent
  seen.add(id);
  res.sendStatus(202); // acknowledge fast, work afterwards

  try {
    const msg = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 200,
      messages: [{
        role: "user",
        content: `Return only JSON: {"intent": "quote|support|spam", "urgent": true|false}\n\nMessage:\n${message}`,
      }],
    });
    const block = msg.content[0];
    const data = JSON.parse(block.type === "text" ? block.text : "{}");

    // 2. Validate before acting
    if (!INTENTS.includes(data.intent) || typeof data.urgent !== "boolean") {
      throw new Error("Invalid model output");
    }
    // 3. Act: route according to ordinary code
    console.log("route", id, data);
  } catch (err) {
    console.error("send to human queue", id, err); // fallback path
  }
});

app.listen(3000);
```

The model's text is treated as untrusted input: it is parsed inside `try`, checked against an allowed list, and any failure sends the item to a person.

## Related Terminology

- **Orchestration:** the engine or code that runs steps in order.
- **Webhook:** an HTTP request one system sends to another when an event happens.
- **Idempotent:** safe to repeat without extra side effects.
- **Branching:** choosing different paths by condition.
- **Prompt injection:** text in the input that tries to give the model new instructions. Never let model output directly trigger powerful actions.

## Common Mistakes and Limitations

- Trusting free-text model output instead of requiring and validating a schema.
- Having no fallback when the model or an API is down.
- Letting email or document content control actions, which invites prompt injection.
- Making workflows long and fragile when two simple steps would do.
- Forgetting costs: loops and retries multiply model calls.

**When not to build a workflow:** if the path changes every time, an agent or a human is a better fit. If it never varies and needs no language understanding, plain code is cheaper.

## Related Topics

- [Introduction to AI Automation](/topics/ai-automation/introduction-to-ai-automation)
- [Prompt Chaining](/topics/prompt-engineering/prompt-chaining)
- [n8n](/topics/ai-frameworks/n8n)
- [Error Handling](/topics/ai-development/error-handling)

## Summary

An AI workflow is a fixed path of small steps where AI handles the language-heavy parts and code handles rules, validation and actions. Design for duplicates, retries and failures, validate every model output, and add a human gate before anything consequential.
