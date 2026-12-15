---
description: Make a model return data that fits a schema you define, so your code can parse it safely instead of scraping free-form text.
difficulty: intermediate
keywords: structured output, JSON, JSON schema, zod, validation, parsing, extraction, tool use, schema
related: ai-development/function-calling, ai-development/error-handling, ai-development/api-requests-and-responses
---

## Introduction

Chat answers are written for humans. Your code needs something stricter: `{ "sentiment": "negative", "score": 0.8 }`, not "Well, this review seems rather unhappy!". **Structured outputs** are techniques for getting a model to reply in a predictable shape, usually JSON, that your program can parse without guessing.

## Simple Definition

> **Structured output** means constraining or guiding a model so its response matches a defined schema (a blueprint of fields and types), and then validating that it really does.

## Why Is It Important?

- **Reliable parsing.** A missing comma in hand-written JSON crashes `JSON.parse`.
- **Safe automation.** Extracted fields can feed databases, forms, and other APIs.
- **Typed code.** Pair a schema with TypeScript types and you catch mistakes early.

Think of it like a form with labelled boxes instead of a blank page.

## How Does It Work?

There are three common approaches, from weakest to strongest guarantee:

| Approach | How | Reliability |
|---|---|---|
| Prompt only | "Reply with JSON only, like this: ..." | Usually works, can break |
| Tool/function trick | Define a tool whose input schema is your shape and force the model to call it | Strong in practice |
| Native schema mode | Provider feature that constrains generation to a JSON Schema | Strongest, where offered |

```mermaid
%% title: Structured output: generate, validate, retry
flowchart TD
    A(["Prompt + schema"]):::client --> B["Model generates JSON"]:::ai
    B --> C["Parse JSON"]:::service
    C --> D{"Valid against<br/>schema?"}:::service
    D -- "Yes" --> E(["Use the data"]):::ok
    D -- "No" --> F["Retry with the<br/>error message"]:::service
    F --> B
```

Even with native modes, **always validate in your own code**. Schemas guarantee shape, not truth: a field can be well-formed and still wrong.

## Real-World Examples

- **Invoice extraction:** pull `vendor`, `total`, `due_date` from messy emails.
- **Support triage:** classify each ticket as `{ category, urgency }` to route it.
- **Content tagging:** produce a fixed list of tags for a blog post.

## Practical Applications

Use structured outputs whenever model output feeds code rather than a human: classification, data extraction, form filling, and configuration generation. Do not use them for chat prose or when you stream text straight to a reader.

## Code Examples

### Forced tool call as a schema (Anthropic SDK) plus validation with Zod

```ts
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const client = new Anthropic();

// 1. One schema definition, used for validation and types
const Ticket = z.object({
  category: z.enum(["billing", "bug", "feature", "other"]),
  urgency: z.number().int().min(1).max(5),
  summary: z.string().max(200),
});
type Ticket = z.infer<typeof Ticket>;

// 2. The same shape as JSON Schema for the model
const inputSchema = {
  type: "object" as const,
  properties: {
    category: { type: "string", enum: ["billing", "bug", "feature", "other"] },
    urgency: { type: "integer", minimum: 1, maximum: 5 },
    summary: { type: "string" },
  },
  required: ["category", "urgency", "summary"],
};

async function triage(text: string, attempts = 2): Promise<Ticket> {
  let lastError = "";
  for (let i = 0; i < attempts; i++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 500,
      tools: [{ name: "record_ticket", description: "Record the triage result.", input_schema: inputSchema }],
      tool_choice: { type: "tool", name: "record_ticket" }, // force this tool
      messages: [{
        role: "user",
        content: `Triage this ticket:\n${text}${lastError ? `\n\nPrevious attempt was invalid: ${lastError}` : ""}`,
      }],
    });

    const block = response.content.find((b) => b.type === "tool_use");
    if (block && block.type === "tool_use") {
      const parsed = Ticket.safeParse(block.input); // 3. never trust, always validate
      if (parsed.success) return parsed.data;
      lastError = parsed.error.message; // feed the error back on retry
    }
  }
  throw new Error("Could not get a valid structured result");
}

triage("I was charged twice and I need this fixed today!").then(console.log);
```

Because the tool input is already an object, no `JSON.parse` is needed. If you use plain text JSON instead, wrap `JSON.parse` in `try/catch` and strip any code fences first.

### Python with Pydantic (prompt plus validation)

```python
import json
from pydantic import BaseModel, ValidationError

class Ticket(BaseModel):
    category: str
    urgency: int
    summary: str

def parse_ticket(raw: str) -> Ticket | None:
    try:
        return Ticket(**json.loads(raw))
    except (json.JSONDecodeError, ValidationError) as e:
        print("Invalid output:", e)  # log it, then retry
        return None
```

## Related Terminology

- **JSON Schema**: a standard vocabulary for describing JSON shapes.
- **Zod / Pydantic**: libraries that validate data and generate types.
- **Constrained decoding**: restricting which tokens the model may pick so output must fit the schema.
- **Enum**: a field limited to a fixed list of values.

## Common Mistakes / Limitations

- Trusting the output without validation.
- Asking for too many fields at once; accuracy drops. Split large extractions.
- Schemas with no descriptions, so the model guesses what each field means.
- Treating valid-shaped output as correct. A confident wrong `total` still passes the schema.
- Truncation: if `max_tokens` is too low, JSON is cut off mid-way. Check the stop reason.
- Streaming partial JSON to a parser that expects a complete document.

## Related Topics

[Function Calling](/topics/ai-development/function-calling), [Error Handling](/topics/ai-development/error-handling), [API Requests and Responses](/topics/ai-development/api-requests-and-responses).

## Summary

- Structured outputs make model replies machine-readable.
- Use tool-forcing or native schema modes, then validate with Zod or Pydantic.
- On failure, retry once or twice and include the validation error.
- Shape correctness is not factual correctness; keep checks on the data itself.
