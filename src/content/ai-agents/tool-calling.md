---
description: Tool calling at the agent level - how to design tools, write descriptions the model understands, handle errors and keep agents safe. Includes a working Python agent.
difficulty: intermediate
keywords: tool calling, tools, tool design, tool description, error handling, tool_use, tool_result, agent tools
related: ai-agents/function-calling, ai-development/function-calling, ai-agents/how-ai-agents-work, ai-agents/ai-agent-security, ai-agents/human-in-the-loop
---

## Introduction

A model on its own can only produce text. **Tools** are what let an agent search a database, call an API or run code. Designing those tools well is the single biggest lever on agent quality, bigger than prompt tweaks.

This article is about the *agent-level* view: which tools to offer and how to describe and protect them. For the model-level mechanism (how the model emits a structured call), see [Function Calling](/topics/ai-agents/function-calling).

## Simple Definition

> **Tool calling** is an agent's ability to choose and use external functions (search, database queries, APIs) to get information or take action.

Think of giving a new employee access to a few well-labelled apps. They are only as effective as the apps are clear and safe.

## Why Is It Important?

- Tools give the model **fresh facts** (today's stock) and **abilities** (send an email).
- Bad tools cause most agent failures: wrong tool chosen, wrong arguments, silent errors.
- Tools are your **security boundary**. The model can only do what the tools allow.

## How Does It Work?

```mermaid
%% title: Tool call lifecycle
sequenceDiagram
    autonumber
    participant Mo as Model
    participant Co as Your code
    participant To as Tool
    Co->>Mo: Messages plus tool names, descriptions, schemas
    Mo-->>Co: Request: tool name and arguments
    Co->>Co: Validate arguments
    alt Arguments invalid
        Co-->>Mo: Error text as the tool result
    else Arguments valid
        Co->>To: Run the tool
        alt Tool succeeds
            To-->>Co: Result
            Co-->>Mo: Result (small and useful)
        else Tool fails
            To-->>Co: Error
            Co-->>Mo: Error text (is_error)
        end
    end
    Mo->>Mo: Read result
    Note over Mo,Co: Model picks the next action or gives the final answer
```

The model sees, for each tool, a **name**, a **description** and an **input schema** (the expected arguments). Its choice depends almost entirely on those words.

### Designing good tools

| Principle | Good | Bad |
|---|---|---|
| Clear name | `search_orders` | `do_stuff` |
| Description says *when* to use it | "Find a customer's orders by email. Use before any refund." | "Orders" |
| Few, distinct tools | 5 focused tools | 40 overlapping ones |
| Small, useful output | Status, date, total | Entire raw database row dump |
| Safe by design | `issue_refund` needs order id and caps amount | `run_sql(query)` with write access |
| Helpful errors | "Order not found. Check the id format A123." | `Error 500` |

### Error handling

Tools fail. Return the failure to the model as text instead of crashing, so it can retry or ask the user. The Anthropic API even lets you mark a result with `is_error: true`. Also validate arguments in your code; never trust model-written input.

## Real-World Examples

- **Support agent:** `search_orders`, `get_return_policy`, `create_ticket`, `issue_refund` (guarded).
- **Travel agent:** `search_flights`, `search_hotels`, `hold_booking`, `confirm_booking` (needs user approval).
- **Coding agent:** `read_file`, `edit_file`, `run_tests`, `search_code`.
- **Order assistant:** `get_order`, `update_address` (only if not shipped, enforced in code, not just in the prompt).

## Practical Applications

Wrap your existing REST endpoints or functions as tools. Make read tools freely available and gate write tools with approvals ([Human-in-the-Loop](/topics/ai-agents/human-in-the-loop)). Enforce business rules *inside the tool*, because prompts can be ignored or tricked ([AI Agent Security](/topics/ai-agents/ai-agent-security)).

## Code Examples

A working tool-using agent in Python with the Anthropic SDK (key stays on the server):

```python
import json, anthropic
client = anthropic.Anthropic()   # reads ANTHROPIC_API_KEY

TOOLS = [{
    "name": "get_order",
    "description": "Get status and delivery date for an order by id (format A123). "
                   "Use this before answering any question about a specific order.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"],
    },
}]

def get_order(order_id: str):
    if not order_id.startswith("A"):
        raise ValueError("Order ids look like A123")
    return {"order_id": order_id, "status": "delayed", "eta": "Friday"}

IMPLS = {"get_order": get_order}

def run(goal: str) -> str:
    messages = [{"role": "user", "content": goal}]
    for _ in range(6):
        resp = client.messages.create(
            model="claude-sonnet-5-5", max_tokens=800,
            tools=TOOLS, messages=messages,
        )
        messages.append({"role": "assistant", "content": resp.content})
        if resp.stop_reason != "tool_use":
            return "".join(b.text for b in resp.content if b.type == "text")

        results = []
        for block in resp.content:
            if block.type == "tool_use":
                try:
                    out = json.dumps(IMPLS[block.name](**block.input))
                    results.append({"type": "tool_result",
                                    "tool_use_id": block.id, "content": out})
                except Exception as e:
                    results.append({"type": "tool_result", "tool_use_id": block.id,
                                    "content": f"Error: {e}", "is_error": True})
        messages.append({"role": "user", "content": results})
    return "Stopped: too many steps."

print(run("Where is order A123?"))
```

Step by step: the description tells the model when to use `get_order`; the loop calls the model, runs each requested tool inside `try/except`, and returns either the output or an error flagged with `is_error` so the model can recover; the six-step cap prevents runaway loops.

## Related Terminology

- **Tool schema:** JSON description of a tool's arguments.
- **Tool result:** the output you send back, tied to the call by id.
- **Idempotent:** safe to run twice with the same effect. Prefer this for write tools.
- **Least privilege:** give tools only the access they need.

## Common Mistakes and Limitations

- **Vague descriptions.** The model guesses when and how to use the tool.
- **Too many or overlapping tools,** which causes wrong picks.
- **Returning huge outputs** that waste context and money. Trim and summarize.
- **Powerful generic tools** like raw SQL or shell with no guardrails.
- **Relying on the prompt for safety.** Enforce limits in code.
- **Hallucinated arguments.** The model may invent an order id; validate and verify.

## Related Topics

- [Function Calling](/topics/ai-agents/function-calling)
- [Function Calling (AI Development)](/topics/ai-development/function-calling)
- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [AI Agent Security](/topics/ai-agents/ai-agent-security)

## Summary

Tool calling gives agents hands. Good tools have clear names and descriptions, tight scope, small outputs, helpful errors and code-enforced safety. Spend your effort here: it improves reliability more than almost anything else.
