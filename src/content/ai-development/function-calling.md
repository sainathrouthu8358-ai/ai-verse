---
description: Learn how function calling lets a model ask your code to run a function, with the full request, execute and reply loop shown in working TypeScript.
difficulty: intermediate
keywords: function calling, tool use, tools, tool_use, tool_result, JSON schema, agent loop, anthropic, openai
related: ai-development/structured-outputs, ai-development/error-handling, ai-development/ai-application-security, ai-agents/tool-calling, ai-agents/function-calling
---

## Introduction

A language model only produces text. It cannot check the weather, query your database, or send an email. **Function calling** (also called **tool use**) is the bridge: you describe your functions to the model, and when it decides one is needed, it replies with a request like "please call `get_weather` with city = Pune". **Your code** runs it and hands the result back. The model never executes anything itself.

## Simple Definition

> **Function calling** is a protocol where the model returns a structured request to run one of your functions, your app executes it, and you send the result back so the model can finish its answer.

## Why Is It Important?

- **Fresh and private data.** The model can use live prices, your orders table, or a calendar.
- **Real actions.** Create tickets, update WordPress posts, book meetings.
- **Reliable inputs.** Arguments arrive as JSON matching a schema, not prose you must scrape.
- It is the foundation of AI agents (see [Tool Calling](/topics/ai-agents/tool-calling)).

## How Does It Work?

```mermaid
%% title: The tool-calling loop
sequenceDiagram
    autonumber
    participant A as Your app
    participant M as Model
    participant F as Your function
    Note over A: User asks a question
    A->>M: Messages + tool definitions
    loop While the model asks for a tool
        M-->>A: Tool request
        A->>F: Run function
        F-->>A: Result
        A->>M: Send tool result
    end
    M-->>A: Final natural-language answer
    Note over A: Show answer to the user
```

1. You send the user message plus a list of **tool definitions**: name, description, and a **JSON Schema** (a standard way to describe the shape of JSON) for the inputs.
2. The model either answers directly or returns a tool request. With Anthropic the response has `stop_reason: "tool_use"`; with OpenAI the message contains `tool_calls`.
3. You run the function. This step is ordinary code you control and can validate.
4. You append the result to the conversation and call the model again.
5. Repeat until the model answers without asking for a tool.

The model's quality of choice depends heavily on your **description** fields. Write them like documentation for a new colleague.

## Real-World Examples

- **Support bot:** `lookup_order(order_id)` lets it answer "where is my parcel?" from real data.
- **WordPress assistant:** `create_draft_post(title, body)` turns "write a post about X" into an actual draft.
- **Data helper:** `run_sql_report(query_name)` fetches numbers instead of the model guessing them.

## Practical Applications

Start with read-only tools (search, lookup). Add write actions (refund, delete) only with confirmation steps or human approval, since the model can be wrong or manipulated.

## Code Examples

### Full loop with the Anthropic SDK (TypeScript)

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the server environment

const tools: Anthropic.Tool[] = [
  {
    name: "get_weather",
    description: "Get the current temperature in Celsius for a city.",
    input_schema: {
      type: "object",
      properties: { city: { type: "string", description: "City name, e.g. Pune" } },
      required: ["city"],
    },
  },
];

// Your real implementations, keyed by tool name
const handlers: Record<string, (input: any) => Promise<unknown>> = {
  get_weather: async ({ city }) => ({ city, temp_c: 28 }), // fake data for the demo
};

async function chat(userText: string) {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: userText }];

  for (let turn = 0; turn < 5; turn++) { // hard cap prevents endless loops
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 1024,
      tools,
      messages,
    });

    // Keep the assistant turn (including its tool_use blocks) in the history
    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason !== "tool_use") {
      const text = response.content.find((b) => b.type === "text");
      return text && text.type === "text" ? text.text : "";
    }

    // Run every tool the model asked for and return the results in ONE user message
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      try {
        const output = await handlers[block.name](block.input);
        results.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(output) });
      } catch (err) {
        results.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: `Error: ${(err as Error).message}`,
          is_error: true, // lets the model recover or explain
        });
      }
    }
    messages.push({ role: "user", content: results });
  }
  throw new Error("Too many tool turns");
}

chat("Is it hot in Pune right now?").then(console.log);
```

### Same idea with OpenAI chat completions

```ts
import OpenAI from "openai";
const openai = new OpenAI();

const messages: OpenAI.ChatCompletionMessageParam[] = [
  { role: "user", content: "Weather in Pune?" },
];
const tools: OpenAI.ChatCompletionTool[] = [{
  type: "function",
  function: {
    name: "get_weather",
    description: "Get current temperature in Celsius for a city.",
    parameters: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
  },
}];

const first = await openai.chat.completions.create({ model: "your-model", messages, tools });
const msg = first.choices[0].message;
messages.push(msg);

for (const call of msg.tool_calls ?? []) {
  if (call.type !== "function") continue;
  const args = JSON.parse(call.function.arguments); // arguments arrive as a JSON string
  messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify({ temp_c: 28, ...args }) });
}

const final = await openai.chat.completions.create({ model: "your-model", messages, tools });
console.log(final.choices[0].message.content);
```

Key points: every request carries a matching ID (`tool_use_id` / `tool_call_id`) so results pair with requests; the whole history is re-sent each turn; and `model` values here are placeholders for whichever model you use.

## Related Terminology

- **Tool definition / schema**: the description and input shape you give the model.
- **Tool result**: what your code returns for a request.
- **Parallel tool calls**: several requests in a single model turn.
- **Tool choice**: a setting that forces or forbids tool use.

## Common Mistakes / Limitations

- Believing the model runs the function. It only *asks*.
- Trusting arguments blindly. Validate types, ranges and permissions before acting.
- Vague descriptions, leading to wrong tool choices.
- Forgetting to return a result for every request, which causes API errors.
- No turn limit, so a confused model loops forever.
- Returning huge results that waste tokens; trim them first.

## Related Topics

[Structured Outputs](/topics/ai-development/structured-outputs), [Error Handling](/topics/ai-development/error-handling), [AI Application Security](/topics/ai-development/ai-application-security), [Function Calling (agents view)](/topics/ai-agents/function-calling).

## Summary

- The model requests; your code executes; you return results; the model finishes.
- Describe tools clearly with JSON Schema and keep the loop bounded.
- Validate every argument and treat write actions with caution.
- Function calling is the building block of agents.
