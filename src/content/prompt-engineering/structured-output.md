---
description: How to prompt a model so its answer is valid JSON your code can parse, and how to handle the cases where it is not.
difficulty: intermediate
keywords: JSON, structured output, schema, parsing, validation, extraction, prompt
related: prompt-engineering/few-shot-prompting, ai-development/structured-outputs, ai-development/function-calling, prompt-engineering/prompt-templates
---

## Introduction

When a person reads a model's answer, friendly prose is perfect. When your code reads it, prose is a problem. A web page that needs a product's name, price and category cannot do anything useful with "Sure! Here are the details you asked for...".

**Structured output** means asking the model to reply in a fixed, machine-readable shape, most often **JSON** (JavaScript Object Notation, the same format your frontend already uses for API responses).

## Simple Definition

> **JSON prompting** is writing a prompt so the model returns data in an exact JSON structure that your program can parse and use without guessing.

## Why Is It Important?

- **Parsing is reliable.** `JSON.parse` either works or fails; regex on prose is fragile.
- **Apps need fields, not paragraphs.** A UI renders a price in one place and a title in another.
- **It enables automation.** Extracted data can flow into a database, a spreadsheet or another API call.
- **It makes testing possible.** You can check that every field exists and has the right type.

## How Does It Work?

```mermaid
%% title: Getting data out of text, with validation and retry
flowchart TD
    A(["Messy input"]):::client --> B["Prompt with schema and example"]:::service
    B --> C["Model returns JSON"]:::ai
    C --> D{"Parses and matches the schema?"}
    D -- "Yes" --> E(["Use in your app"]):::ok
    D -- "No" --> F{"Attempts left?"}
    F -- "Yes: ask again" --> B
    F -- "No" --> G(["Raise an error"]):::fail
```

A good JSON prompt has four parts:

1. **The task**: "Extract order details from the email."
2. **The schema**: field names, types, allowed values.
3. **An example**: one sample output (see [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting)).
4. **Strict rules**: "Return only JSON, no explanation. Use null if a value is missing."

### Before and after

**Before:**

```
Pull the details out of this email: "Hi, I'm Priya. Please ship 2 blue
mugs to Pune by Friday. Thanks!"
```

The reply might be a sentence, a bullet list, or something different on every run.

**After:**

```
Extract order details from the email. Reply with JSON only, no other text.

Schema:
{
  "customer": string,
  "item": string,
  "quantity": number,
  "city": string | null,
  "deadline": string | null
}
Use null for anything not stated.

Email: "Hi, I'm Priya. Please ship 2 blue mugs to Pune by Friday. Thanks!"
```

Expected reply:

```json
{"customer":"Priya","item":"blue mug","quantity":2,"city":"Pune","deadline":"Friday"}
```

### Three levels of reliability

| Approach | How it works | Reliability |
|---|---|---|
| **Ask in the prompt** | You describe the JSON in words | Good, but can occasionally break |
| **JSON mode / schema-constrained output** | The provider enforces valid JSON or your schema | Much higher; covered in [Structured Outputs](/topics/ai-development/structured-outputs) |
| **Tool / function calling** | The model fills in arguments for a function you define | High; see [Function Calling](/topics/ai-development/function-calling) |

Features and names vary by provider, so check your provider's documentation for what is available. Even with enforcement, still validate in your code.

## Real-World Examples

- **E-commerce:** turn a seller's messy listing into `{brand, color, size, category}` fields.
- **Support inbox:** classify each email as `{"intent": "refund", "urgency": "high"}` so tickets are routed automatically.
- **Resume or invoice parsing:** pull names, dates and totals into a database.
- **Content tools:** a WordPress plugin that asks for `{title, excerpt, tags[]}` and saves each to the right field.

## Practical Applications

Extraction, classification, form-filling, generating UI data (menus, quiz questions, table rows), and any step in a [prompt chain](/topics/prompt-engineering/prompt-chaining) where one output feeds the next.

## Code Examples

A server-side function that asks for JSON, parses it defensively, and retries once. The `askModel` function stands in for whichever SDK call you use (the key stays on the server).

```ts
type Order = { customer: string; item: string; quantity: number };

function parseOrder(text: string): Order | null {
  // Some models wrap JSON in ```json fences; strip them first
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    const data = JSON.parse(cleaned);
    // Validate shape: never trust the model blindly
    if (
      typeof data.customer === "string" &&
      typeof data.item === "string" &&
      typeof data.quantity === "number"
    ) {
      return data as Order;
    }
  } catch {
    /* fall through to null */
  }
  return null;
}

async function extractOrder(email: string): Promise<Order> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const reply = await askModel(`Reply with JSON only. Extract customer, item, quantity.\n\n${email}`);
    const order = parseOrder(reply);
    if (order) return order;
  }
  throw new Error("Could not extract a valid order");
}
```

Step by step: strip fences, parse inside `try`, check each field's type, and retry once before failing visibly. Libraries like Zod do the validation step more neatly in real projects.

## Related Terminology

- **Schema:** the description of allowed fields and types.
- **JSON mode:** a provider setting that forces syntactically valid JSON.
- **Validation:** checking parsed data matches the schema.
- **Enum:** a field limited to specific values, e.g. `"low" | "medium" | "high"`.

## Common Mistakes / Limitations

- **Trusting the output.** Valid JSON can still contain wrong values. Validate and sanity-check.
- **Vague fields.** Say whether `price` is a number or a string like "$9.99".
- **No missing-value rule.** Without "use null", models may invent a value.
- **Asking for explanation and JSON together.** Extra prose breaks parsing; add a separate `"reasoning"` field if you need it.
- **Huge schemas.** Very large nested structures raise error rates; split into steps.

## Related Topics

- [Structured Outputs](/topics/ai-development/structured-outputs)
- [Function Calling](/topics/ai-development/function-calling)
- [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting)
- [Prompt Templates](/topics/prompt-engineering/prompt-templates)

## Summary

To use model output in code, ask for JSON with a clear schema, an example and a "JSON only" rule, then parse and validate it. Use provider features like schema enforcement or function calling when you need higher reliability, and always keep a validation step in your own code.
