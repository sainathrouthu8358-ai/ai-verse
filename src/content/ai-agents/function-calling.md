---
description: Function calling is the model-level mechanism where an LLM returns a structured request to run a function. Learn the protocol, message flow and what the model does and does not do.
difficulty: intermediate
keywords: function calling, tool use, structured request, JSON schema, tool_use block, stop_reason
related: ai-agents/tool-calling, ai-development/function-calling, ai-agents/how-ai-agents-work, prompt-engineering/structured-output
---

## Introduction

People say "function calling" and "tool calling" almost interchangeably, which confuses beginners. Here is the split used on this site:

- **Function calling** (this article): the *mechanism* at the model API level. How does a text model ask for a function to run?
- **[Tool Calling](/topics/ai-agents/tool-calling)**: the *agent-level practice*. Which tools to build, how to describe them, how to handle failures.

If you want the hands-on API walkthrough for an app, see also [Function Calling](/topics/ai-development/function-calling) in AI Development. This article focuses on the idea behind it in the context of agents.

## Simple Definition

> **Function calling** is a feature of model APIs where, instead of replying in prose, the model can reply with a structured request: "please run function X with these arguments".

Crucially, **the model never runs the function**. It only writes the request. Your code runs it and reports back. It is like a diner ordering from a waiter: the diner (model) names the dish, the kitchen (your code) cooks it.

## Why Is It Important?

LLMs output text, and text is unreliable to parse. Before this feature, developers asked for "JSON please" and hoped. Function calling gives a trained, schema-guided way to get machine-readable requests, which is what makes agents practical.

## How Does It Work?

```mermaid
%% title: Function calling: one round trip
sequenceDiagram
    autonumber
    participant Y as Your code
    participant M as Model
    participant F as Real function
    Y->>M: Messages plus function definitions (JSON Schema)
    alt Model answers normally
        M-->>Y: Text answer
    else Model wants a function
        M-->>Y: tool_use block (id, name, input), stop_reason tool_use
        Y->>Y: Parse name and arguments, check they are allowed
        Y->>F: Execute with real permissions
        F-->>Y: Return value
        Y->>M: tool_result referencing the call id
        M-->>Y: Final answer using the result
    end
```

1. **Declare.** With each request you send function definitions: name, description and a **JSON Schema** describing the parameters.
2. **Decide.** The model reads the conversation and either answers normally or emits a call block. With the Anthropic API this is a `tool_use` block and the response `stop_reason` is `"tool_use"`.
3. **Execute.** You run the function.
4. **Return.** You send a `tool_result` referencing the call's `id`.
5. **Finish.** The model uses the result to continue.

Providers use different names (`tool_use`, `tool_calls`, `function_call`) but the idea is the same.

### What the model does and does not do

| The model | Your code |
|---|---|
| Chooses whether to call something | Decides whether it is allowed |
| Fills in the arguments | Validates the arguments |
| Reads the result | Actually executes, with real permissions |
| May call several tools in one turn | Runs them, perhaps in parallel |

## Real-World Examples

- **Support:** user says "cancel my order A123". The model emits `cancel_order {"order_id": "A123"}`.
- **Travel:** "cheapest flight to Lisbon on 5 May" becomes `search_flights {"to": "LIS", "date": "2027-05-05"}`.
- **Coding:** the model emits `run_tests {"path": "tests/"}` and reads the output.

## Practical Applications

Besides agents, function calling is a reliable way to **extract structured data**: define a function `save_contact(name, email)` and the model fills the fields from messy text. It also powers routing, such as choosing which handler a request belongs to.

## Code Examples

One round trip in TypeScript, with a single function. This is one step, not a loop; wrap it in a loop for an agent ([How AI Agents Work](/topics/ai-agents/how-ai-agents-work)).

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // server-side only

const tools: Anthropic.Tool[] = [{
  name: "get_weather",
  description: "Get the current temperature in a city.",
  input_schema: {
    type: "object",
    properties: { city: { type: "string" } },
    required: ["city"],
  },
}];

const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "Is it warm in Lisbon right now?" },
];

const first = await client.messages.create({
  model: "claude-sonnet-5-5", max_tokens: 500, tools, messages,
});

if (first.stop_reason === "tool_use") {
  const call = first.content.find((b) => b.type === "tool_use");
  if (call && call.type === "tool_use") {
    const result = { city: (call.input as any).city, temp_c: 24 }; // pretend API

    messages.push({ role: "assistant", content: first.content });
    messages.push({
      role: "user",
      content: [{ type: "tool_result", tool_use_id: call.id, content: JSON.stringify(result) }],
    });

    const second = await client.messages.create({
      model: "claude-sonnet-5-5", max_tokens: 500, tools, messages,
    });
    console.log(second.content);
  }
}
```

Step by step: send the question with the function definition; the model returns a `tool_use` block containing `id`, `name` and `input`; we compute the result ourselves; we append the model's turn and our `tool_result` (matching `tool_use_id`); the second call produces the final sentence.

## Related Terminology

- **JSON Schema:** a standard way to describe the shape of JSON data.
- **Tool use block:** the model's structured call request.
- **Parallel calls:** several function requests in one turn.
- **Forced tool choice:** an API option to require the model to call a particular function.

## Common Mistakes and Limitations

- **Thinking the model executes code.** It only requests.
- **Skipping validation.** Arguments can be wrong, missing or invented.
- **Forgetting to send back the assistant turn** before the `tool_result`.
- **Mismatched ids.** Each result must reference its call's id.
- **Assuming schema compliance is perfect.** Modern models are good but not flawless; handle bad input. For guaranteed shapes see [Structured Output](/topics/prompt-engineering/structured-output).

## Related Topics

- [Tool Calling](/topics/ai-agents/tool-calling)
- [Function Calling (AI Development)](/topics/ai-development/function-calling)
- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [Structured Output](/topics/prompt-engineering/structured-output)

## Summary

Function calling is the protocol: you describe functions, the model returns a structured request, you run it and send back the result. It is the engine that tool calling and agents are built on. The model only asks; your code stays in charge.
