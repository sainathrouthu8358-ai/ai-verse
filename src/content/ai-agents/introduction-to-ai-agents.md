---
description: What an AI agent is, how it differs from a plain chatbot, and why giving a language model tools and a goal changes what software can do.
difficulty: beginner
keywords: AI agent, agent, autonomy, tools, goal, loop, LLM agent
related: ai-agents/what-is-agentic-ai, ai-agents/ai-agents-vs-chatbots, ai-agents/how-ai-agents-work, ai-agents/tool-calling
---

## Introduction

Ask a chatbot "Where is my order?" and it can only *talk* about orders in general. Ask an **AI agent** and it can look up your order in the shop's database, see that it is delayed, and offer a refund. The difference is not a smarter model. It is that the model has been connected to **tools** and allowed to take several steps toward a goal.

## Simple Definition

> An **AI agent** is a program that uses a language model to decide what to do next, takes actions through tools, looks at the results, and repeats until a goal is reached or it gives up.

Think of a new junior employee. You do not dictate every keystroke. You say "find out why this customer was charged twice", and they open the billing system, check records, and report back. An agent works the same way, except the "employee" is an LLM and the "desk" is a set of functions you wrote.

## Why Is It Important?

- **From answers to outcomes.** A plain LLM produces text. An agent can change the world: create a ticket, run a test, book a flight.
- **Handles open-ended tasks.** When the steps cannot be known in advance ("fix this failing test"), a fixed script breaks, but an agent can adapt.
- **It is where AI application development is heading.** Most "AI features" beyond simple chat (coding assistants, support automation, research tools) are agents or agent-like workflows.

## How Does It Work?

Every agent, however fancy, is built from the same four parts:

| Part | Job | Example (support agent) |
|---|---|---|
| Model | Decides what to do | An LLM |
| Tools | Let it act or look things up | `lookup_order`, `issue_refund` |
| Memory | Remembers what happened so far | The conversation and tool results |
| Control loop | Repeats until done | Your code |

```mermaid
%% title: The basic agent loop
flowchart TD
    G(["Goal from user"]):::client --> MT["Model thinks"]:::ai
    MT --> DN{"Done?"}
    DN -- "Yes" --> AN(["Answer the user"]):::ok
    DN -- "No: picks a tool" --> RT["Your code runs the tool"]:::external
    RT -- "Result goes back to the model" --> MT
```

The key point: the model never runs anything itself. It *asks* for a tool to be used (see [Function Calling](/topics/ai-agents/function-calling)), your code runs it, and the result is fed back. The loop is covered in depth in [How AI Agents Work](/topics/ai-agents/how-ai-agents-work).

## Real-World Examples

- **Support agent:** reads a complaint, looks up the order, checks the refund policy, replies or escalates to a human.
- **Travel booking agent:** searches flights, compares them with your constraints, asks you to confirm, then books.
- **Coding agent:** reads files, edits code, runs the tests, sees the failure, tries again.
- **E-commerce order assistant:** changes a delivery address, but only if the order has not shipped.

## Practical Applications

Agents are a good fit when the task needs several steps, the steps depend on intermediate results, and a mistake is cheap or reversible. They are a poor fit when a fixed sequence of steps would do. A plain function or [prompt chain](/topics/prompt-engineering/prompt-chaining) is cheaper, faster and more predictable.

## Code Examples

The smallest possible "agent" shape, shown as a Python sketch with a pretend model so you can see the structure before any SDK details:

```python
def fake_model(history):
    # Stand-in for an LLM: asks for a tool first, then answers.
    if not any(m["role"] == "tool" for m in history):
        return {"action": "lookup_order", "args": {"id": "A123"}}
    return {"answer": "Your order A123 ships tomorrow."}

TOOLS = {"lookup_order": lambda id: {"id": id, "status": "ships tomorrow"}}

history = [{"role": "user", "content": "Where is order A123?"}]
for _ in range(5):                       # hard cap on steps
    step = fake_model(history)
    if "answer" in step:                 # model is finished
        print(step["answer"])
        break
    result = TOOLS[step["action"]](**step["args"])   # your code runs the tool
    history.append({"role": "tool", "content": str(result)})
```

Step by step: the loop asks the "model" what to do; if it names a tool, your code runs it and appends the result; the model then sees the result and answers. Note the `range(5)` cap. Real agents always need a limit. A real version with a real SDK appears in [Tool Calling](/topics/ai-agents/tool-calling).

## Related Terminology

- **Tool:** a function the agent may request, such as search or send_email.
- **Autonomy:** how much the agent decides alone versus asking a human.
- **Workflow:** a fixed, developer-written sequence that uses an LLM at some steps; less flexible than an agent but more predictable.
- **Step / turn:** one trip around the loop.

## Common Mistakes and Limitations

- **Using an agent when a script would do.** Every loop iteration costs time and money.
- **Unreliable.** Each step can go wrong, and errors compound over many steps.
- **Runaway loops.** Without a step limit an agent can repeat itself and burn budget.
- **Too much power.** An agent with a "delete" tool will eventually use it wrongly. Give least privilege and ask a human before risky actions ([Human-in-the-Loop](/topics/ai-agents/human-in-the-loop)).
- **Treating it as magic.** Agents are LLM calls in a loop; debugging them means reading the transcript.

## Related Topics

- [What Is Agentic AI?](/topics/ai-agents/what-is-agentic-ai)
- [AI Agents vs Chatbots](/topics/ai-agents/ai-agents-vs-chatbots)
- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)

## Summary

An AI agent is an LLM wrapped in a loop, given tools and a goal. It decides, acts, observes and repeats. That makes it capable of real tasks, but also costlier and less predictable than a simple prompt, so use one only when the task genuinely needs flexible, multi-step behavior.
