---
description: Prompt chaining splits a complex task into a sequence of smaller prompts, where each step's output feeds the next, for better accuracy and control.
difficulty: intermediate
keywords: prompt chaining, pipeline, workflow, multi-step, decomposition, validation, gate
related: prompt-engineering/structured-output, prompt-engineering/prompt-templates, ai-agents/introduction-to-ai-agents, prompt-engineering/context-engineering
---

## Introduction

Imagine asking one person to research a topic, outline an article, write it, fact-check it and translate it, all in a single breath. They would probably miss something. Give the same job to a small team where each person does one step and hands over the result, and quality improves.

**Prompt chaining** applies this idea to language models. Instead of one giant prompt, you make several smaller calls in a row.

## Simple Definition

> **Prompt chaining** is breaking a task into steps, sending each step as its own prompt, and passing each answer into the next prompt.

## Why Is It Important?

- **Accuracy:** a model focused on one clear job makes fewer mistakes than one juggling five.
- **Debuggability:** when the final output is wrong, you can look at each step and find where it went off.
- **Control:** you can check, fix or reject output between steps.
- **Flexibility:** use a cheap fast model for easy steps and a stronger one only where needed.
- **Fits limits:** each step carries only the context it needs. See [Context Engineering](/topics/prompt-engineering/context-engineering).

## How Does It Work?

```flow
title: Blog post chain
Topic -> Prompt 1: outline -> Check: has 5 sections? -> Prompt 2: write each section -> Prompt 3: edit for tone -> Final post
```

Your **code** is the glue. It calls the model, takes the result, optionally checks it, builds the next prompt (usually with a [template](/topics/prompt-engineering/prompt-templates)) and calls again.

### Before and after

**Before (one big prompt):**

```
Read this customer email, work out what they want, check it against our
refund policy, and write a reply in our brand voice, in French.
```

The model may skip the policy check, or answer in the wrong tone.

**After (a chain):**

1. *Extract:* "From this email return JSON: `{intent, order_id, sentiment}`."
2. *Decide:* "Given this intent and the policy text, is a refund allowed? Answer yes/no with a reason."
3. *Draft:* "Write a reply in our brand voice that communicates this decision."
4. *Translate:* "Translate the reply into French, keeping the tone."

Each prompt is short and easy to test. Step 2 can even be plain code instead of a model if the rule is simple.

### Common chain shapes

| Shape | How it works | Example |
|---|---|---|
| **Sequential** | A then B then C | Outline, draft, polish |
| **Gated** | Check output, continue only if it passes | Only draft a reply if the intent is "refund" |
| **Branching** | Route to different prompts by category | Billing vs technical support prompts |
| **Parallel then merge** | Run steps at once, combine results | Summarize 10 reviews separately, then merge |
| **Generate then critique** | One call writes, another reviews | Draft code, then check for bugs |

Chains are fixed paths you design. When the model itself decides which steps to take, you are moving toward [AI agents](/topics/ai-agents/introduction-to-ai-agents).

## Real-World Examples

- **E-commerce:** classify a review, extract complaints, then draft a seller response.
- **Content workflow:** research notes, outline, draft, SEO meta description.
- **Document processing:** extract fields from an invoice, validate totals in code, then write a summary.
- **Support triage:** detect language, classify urgency, route to a specialized prompt.

## Practical Applications

Use chains whenever a task has distinct stages, needs different instructions per stage, or when you want a validation point (such as checking JSON from [structured output](/topics/prompt-engineering/structured-output)) between stages.

## Code Examples

A three-step chain on the server. `askModel` stands for your SDK call.

```mermaid
%% title: The email chain below, with its gate
flowchart TD
    A(["Customer email"]):::client --> B["Step 1: extract intent and order id"]:::ai
    B --> C{"Refund intent and order id?"}
    C -- "No" --> D["Ask how we can help"]:::ai
    C -- "Yes" --> E["Step 2: check refund eligibility<br/>plain code"]:::service
    E --> F["Step 3: draft reply from the decision"]:::ai
    D --> G(["Reply"]):::ok
    F --> G
```

```ts
async function handleEmail(email: string) {
  // Step 1: extract structured data
  const raw = await askModel(
    `Return JSON only: {"intent": "refund"|"question"|"other", "order_id": string|null}\n\n<email>${email}</email>`
  );
  const info = JSON.parse(raw);

  // Gate: stop early if we cannot act
  if (info.intent !== "refund" || !info.order_id) {
    return askModel(`Write a short, polite reply asking how we can help.\n\n<email>${email}</email>`);
  }

  // Step 2: plain code, no model needed
  const eligible = await checkRefundEligibility(info.order_id);

  // Step 3: draft a reply from the decision
  return askModel(
    `Write a friendly 3-sentence reply. Refund approved: ${eligible}. Order: ${info.order_id}.`
  );
}
```

Step by step: step 1 turns text into data; the gate avoids wasting calls; step 2 uses ordinary code for a rule (cheaper and exactly predictable); step 3 writes the reply from verified facts. In production, wrap `JSON.parse` in error handling.

## Related Terminology

- **Pipeline / workflow:** another name for a fixed chain of steps.
- **Gate:** a check between steps that decides whether to continue.
- **Orchestration:** the code that coordinates the steps.
- **Latency:** total waiting time, which grows with each step.

## Common Mistakes / Limitations

- **Chaining when one prompt would do.** Every step adds delay and cost.
- **Passing too much between steps.** Hand over only what the next step needs.
- **No validation between steps.** One bad output then spoils everything after it (errors compound).
- **Losing the original request.** Later steps sometimes need the user's original wording too.
- **Treating user text as instructions.** Intermediate outputs derived from untrusted input remain untrusted; see [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security).

## Related Topics

- [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output)
- [Prompt Templates](/topics/prompt-engineering/prompt-templates)
- [Prompt Optimization](/topics/prompt-engineering/prompt-optimization)
- [Introduction to AI Agents](/topics/ai-agents/introduction-to-ai-agents)

## Summary

Prompt chaining turns one complicated request into several simple ones, with your code passing results along and checking them on the way. It improves accuracy and debuggability at the price of extra latency and cost, so use it when a task genuinely has separate stages.
