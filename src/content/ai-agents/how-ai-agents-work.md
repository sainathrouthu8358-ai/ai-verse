---
description: Follow the perceive, reason, act loop that powers every AI agent, with a complete working TypeScript agent loop using tool_use and tool_result blocks.
difficulty: intermediate
keywords: agent loop, perceive reason act, tool_use, tool_result, stop_reason, ReAct, observation
related: ai-agents/introduction-to-ai-agents, ai-agents/agent-loops, ai-agents/tool-calling, ai-agents/function-calling, ai-agents/ai-agent-architecture
---

## Introduction

Under the hood, an agent is surprisingly small: a `while` loop around an LLM call. The intelligence comes from the model; the "agent-ness" comes from feeding the results of actions back into it. This article walks through that loop.

## Simple Definition

> The **agent loop** is: **perceive** the current situation, **reason** about what to do, **act** with a tool, then **observe** the result and go round again until finished.

Like a person fixing a leaking tap: look (perceive), decide to tighten the nut (reason), tighten it (act), check if it still leaks (observe), repeat.

## Why Is It Important?

Once you see the loop, agents stop being mysterious. You can debug them (read the transcript), limit them (cap the loop), and improve them (better tools, better instructions).

## How Does It Work?

```mermaid
%% title: One agent run: who talks to whom
sequenceDiagram
    autonumber
    participant R as Your code
    participant M as Model
    participant T as Tool
    Note over R: Receives the user goal
    loop Until done or limit hit
        R->>M: Messages, tools, results
        M-->>R: Response and stop_reason
        alt tool_use
            R->>T: Run tool
            T-->>R: Output
            R->>R: Append tool_result
        else end_turn
            R->>R: Exit loop
        end
    end
    Note over R: Returns the final answer to the user
```

1. **Perceive.** Build the input: system instructions, the user's goal, tool definitions, and everything that has happened so far.
2. **Reason.** The model reads it and either writes a final answer or requests a tool (a `tool_use` block with a name and arguments).
3. **Act.** Your code, not the model, runs the tool.
4. **Observe.** You append the output as a `tool_result` block and call the model again. It now "sees" what happened.
5. **Stop.** The loop ends when the model answers without asking for a tool, hits a step limit, or something fails.

A pattern name you will meet: **ReAct** (Reason + Act), where the model interleaves short reasoning with actions. Modern tool-calling APIs make this natural.

## Real-World Examples

- **Support agent:** `lookup_order` -> sees "delayed" -> `get_policy` -> sees "refund allowed" -> answers.
- **Coding agent:** `run_tests` -> sees failure -> `read_file` -> `edit_file` -> `run_tests` again.
- **Travel agent:** `search_flights` -> too expensive -> `search_flights` with other dates -> asks the user to confirm.

## Practical Applications

Understanding the loop tells you where to put controls: validate tool arguments before running, cap iterations, trim history when it grows, log each step, and insert a human approval before risky tools ([Human-in-the-Loop](/topics/ai-agents/human-in-the-loop)).

## Code Examples

A complete minimal agent in TypeScript using `@anthropic-ai/sdk`. Run it on your server; never put the API key in browser code.

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const tools: Anthropic.Tool[] = [
  {
    name: "lookup_order",
    description: "Look up an order by its id and return its status and delivery date.",
    input_schema: {
      type: "object",
      properties: { order_id: { type: "string", description: "e.g. A123" } },
      required: ["order_id"],
    },
  },
];

// Your real implementations live here
async function runTool(name: string, input: any): Promise<string> {
  if (name === "lookup_order") {
    return JSON.stringify({ order_id: input.order_id, status: "delayed", eta: "Friday" });
  }
  return JSON.stringify({ error: `Unknown tool ${name}` });
}

async function runAgent(goal: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: goal }];

  for (let step = 0; step < 8; step++) {           // hard step limit
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 1000,
      tools,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason !== "tool_use") {     // model is done
      return response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");
    }

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        const output = await runTool(block.name, block.input);
        results.push({ type: "tool_result", tool_use_id: block.id, content: output });
      }
    }
    messages.push({ role: "user", content: results }); // observation goes back
  }
  return "Stopped: step limit reached.";
}

runAgent("Where is order A123?").then(console.log);
```

Step by step: define a tool with a JSON schema; start `messages` with the goal; call the model; save its reply; if it requested tools, run each and send back `tool_result` blocks tied to the request by `tool_use_id`; loop. The `for` bound is the safety net.

## Related Terminology

- **Observation:** the tool result the model sees next.
- **Trajectory / trace:** the full record of steps in one run.
- **Stop condition:** a rule that ends the loop (finished, step cap, budget, error).
- **Context growth:** history gets longer every step, raising cost.

## Common Mistakes and Limitations

- **No step cap.** A confused model can loop forever.
- **Ignoring tool errors.** Return errors as `tool_result` text so the model can recover.
- **Dropping the assistant message.** You must append the model's `tool_use` turn before its results.
- **Unbounded history.** Long runs fill the [context window](/topics/large-language-models/context-window) and cost more each step.
- **Assuming determinism.** The same goal can take different paths each run.

## Related Topics

- [Agent Loops](/topics/ai-agents/agent-loops)
- [Tool Calling](/topics/ai-agents/tool-calling)
- [Function Calling](/topics/ai-agents/function-calling)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)

## Summary

An agent is a loop: perceive, reason, act, observe. The model proposes, your code executes, results flow back. Add a step cap, handle errors, and log everything, and you have the core of every agent framework.
