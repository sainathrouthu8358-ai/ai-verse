---
description: Learn the repeat-until-done cycle at the heart of every agent, how to write one, and how to stop it before it runs forever or burns your budget.
difficulty: intermediate
keywords: agent loop, ReAct, stop conditions, max iterations, tool use loop, budget, stop_reason
related: ai-agents/how-ai-agents-work, ai-agents/tool-calling, ai-agents/task-execution, ai-agents/ai-agent-security
---

## Introduction

A chatbot answers once. An agent keeps going: it thinks, calls a tool, looks at the result, thinks again, and repeats until the job is done. That repetition is the **agent loop**. If you have written a `while` loop that polls an API until a job finishes, you already understand the shape.

The loop is also where agents go wrong. A loop without a clear exit can run forever, repeat the same failing action, or quietly spend your money.

## Simple Definition

> An **agent loop** is the cycle of *model decides -> tool runs -> result goes back to the model*, repeated until the model gives a final answer or a stop rule ends it.

## Why Is It Important?

- It is what lets an agent handle tasks whose steps are not known in advance.
- Every extra iteration adds cost and latency, because each one is a full model call that includes the growing history.
- Stop rules are your main safety net against runaway behavior.

## How Does It Work?

```mermaid
%% title: The agent loop at a glance
flowchart TD
    G(["User goal"]):::client --> P["Think: plan the steps"]:::ai
    P --> M["Think: model decides the next action"]:::ai
    M -- "Answer ready" --> E{"Goal met?"}
    E -- "Yes" --> R(["Return final answer"]):::ok
    E -- "No: information missing" --> M
    M -- "Tool needed" --> A["Act: run the tool, detailed below"]:::external
    A --> O["Observe: add the result to the conversation"]:::service
    O --> C{"Keep going?"}
    C -- "Yes: next iteration" --> M
    C -- "Budget used up or stuck" --> S(["Stop and escalate to a human"]):::fail
```

1. Your code sends the conversation and the list of available tools to the model.
2. The model either answers in text or asks to call a tool with certain arguments.
3. If it asks for a tool, your code (never the model) runs it and appends the result to the messages.
4. Back to step 1, now with more information.
5. When the model answers without requesting a tool, the loop ends.

This pattern is often called **ReAct** (reason, then act). Providers usually signal the decision with a field such as a stop reason that says whether the model wants a tool or has finished.

The **act** step is where most of the safety logic lives:

```mermaid
%% title: The Act step in detail: checks, approval, execution and retries
flowchart TD
    T["Model requests a tool with arguments"]:::ai --> V{"Policy check"}
    V -- "Blocked or invalid" --> ER["Return the error as the tool result"]:::service
    V -- "Needs approval" --> H{"Human approves?"}:::human
    V -- "Allowed" --> X["Execute the tool"]:::external
    H -- "No" --> ER
    H -- "Yes" --> X
    X --> OK{"Succeeded?"}
    OK -- "Yes" --> RS["Return the result"]:::ok
    OK -- "No" --> RT{"Retries left?"}
    RT -- "Yes: back off, retry" --> X
    RT -- "No" --> ER
    ER --> OUT(["Back to Observe: the model sees the result or error"]):::service
    RS --> OUT
```

### Stop conditions

| Condition | Why you need it |
|---|---|
| Final answer produced | The normal exit |
| Max iterations (say 10 to 25) | Stops infinite loops |
| Token or cost budget | Caps spend per task |
| Time limit | Protects the user experience |
| Repeated identical call | Detects being stuck |
| Human cancels or rejects | Gives control back |
| Unrecoverable error | Fail loudly rather than spin |

## Real-World Examples

- **Coding agent:** loops edit, test, read error, edit, test until tests pass or the limit hits.
- **Research agent:** loops search, read, decide whether it knows enough, search again.
- **Support agent:** usually needs only two or three iterations: look up the order, check policy, reply.
- **Order-management assistant:** a stuck loop that keeps retrying a cancelled order is exactly what repeat detection catches.

## Practical Applications

Set limits by task type: a simple lookup assistant might get 5 iterations, a coding agent 30. When a limit is hit, do not just cut off silently; return what was accomplished and why you stopped. Log every iteration so you can replay what happened.

## Code Examples

A complete loop using the Anthropic TypeScript SDK. Run it server-side; the API key comes from the environment.

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const tools: Anthropic.Tool[] = [
  {
    name: "get_order_status",
    description: "Look up the status of an order by its ID.",
    input_schema: {
      type: "object",
      properties: { orderId: { type: "string" } },
      required: ["orderId"],
    },
  },
];

async function runTool(name: string, input: any): Promise<string> {
  if (name === "get_order_status") return JSON.stringify({ status: "shipped" });
  return "Unknown tool";
}

export async function runAgent(question: string, maxIterations = 10) {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: question }];

  for (let i = 0; i < maxIterations; i++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 1024,
      tools,
      messages,
    });

    if (response.stop_reason !== "tool_use") {
      return response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    }

    messages.push({ role: "assistant", content: response.content });

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        results.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: await runTool(block.name, block.input),
        });
      }
    }
    messages.push({ role: "user", content: results });
  }
  return "Stopped: iteration limit reached before finishing.";
}
```

Step by step: the `for` loop is the iteration cap. Each pass calls the model; if it did not ask for a tool, we return its text. Otherwise we store the model's turn, run each requested tool, and send the results back as `tool_result` blocks tied to the request by `tool_use_id`. The final line is the graceful stop.

## Related Terminology

- **ReAct:** alternating reasoning and acting steps.
- **Iteration:** one trip around the loop.
- **Stop reason:** a field telling you why the model stopped generating.
- **Runaway agent:** one that loops without making progress.

## Common Mistakes / Limitations

- No iteration or budget limit.
- Ignoring that history grows each turn, so later iterations cost more.
- Letting errors vanish; return error text to the model so it can adapt.
- Looping on a task that should be a fixed script.
- A limit that cuts off silently, leaving the user with nothing.

## Related Topics

- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [Tool Calling](/topics/ai-agents/tool-calling)
- [Task Execution](/topics/ai-agents/task-execution)
- [AI Agent Security](/topics/ai-agents/ai-agent-security)

## Summary

The agent loop is call, act, observe, repeat. It makes agents flexible, but only safe when you bound it with iteration, cost and time limits and detect when it is stuck. Always plan the exit before you write the loop.
