---
description: How AI agents break a goal into steps and think through problems, including chain-of-thought, plan-then-execute, ReAct and replanning, with honest limits.
difficulty: intermediate
keywords: planning, reasoning, chain of thought, ReAct, plan and execute, replanning, decomposition
related: ai-agents/how-ai-agents-work, ai-agents/task-execution, ai-agents/agent-loops, prompt-engineering/prompt-chaining
---

## Introduction

"Book me a trip to Lisbon under 800 euros" is not one action. It is dozens of small decisions. **Planning** is how an agent turns a big goal into smaller steps; **reasoning** is how it thinks through each one.

## Simple Definition

> **Planning** is deciding what steps to take and in what order. **Reasoning** is working through information to decide what is true or what to do next.

Like cooking from a recipe: read it first (plan), then handle surprises ("we are out of eggs") as you go (reason and adapt).

## Why Is It Important?

Without planning, an agent may wander, repeat itself, or skip a needed step such as checking stock before promising delivery. With too rigid a plan it fails when reality differs. The balance matters.

## How Does It Work?

Three common styles:

| Style | How it works | Strength | Weakness |
|---|---|---|---|
| **Step by step (ReAct)** | Think briefly, act, observe, repeat | Adapts to surprises | May drift without a big picture |
| **Plan, then execute** | Write the full plan first, then follow it | Clear, easy to review or approve | Plan can go stale |
| **Plan with replanning** | Plan, execute, revise when results differ | Best of both | More model calls |

Compared side by side, the three styles differ in where the feedback loop sits:

```mermaid
%% title: Three planning styles compared
flowchart LR
    subgraph RA["Step by step (ReAct)"]
        direction TB
        R1["Think briefly"]:::ai --> R2["Act"]:::external
        R2 --> R3["Observe"]:::service
        R3 --> R1
    end
    subgraph PE["Plan, then execute"]
        direction TB
        P1["Write full plan"]:::ai --> P2["Follow steps in order"]:::external
        P2 --> P3(["Done"]):::ok
    end
    subgraph RR["Plan with replanning"]
        direction TB
        Q1["Plan"]:::ai --> Q2["Execute step"]:::external
        Q2 --> Q3{"As expected?"}
        Q3 -- "No: revise" --> Q1
        Q3 -- "Yes: next step" --> Q2
    end
```

```mermaid
%% title: Plan with replanning
flowchart TD
    G(["Goal"]):::client --> DP["Draft plan"]:::ai
    DP --> ES["Execute next step"]:::external
    ES --> CK{"Result as expected?"}
    CK -- "Yes" --> MORE{"All steps done?"}
    MORE -- "No" --> ES
    MORE -- "Yes" --> FA(["Final answer"]):::ok
    CK -- "No: surprising result" --> RP["Revise the plan"]:::ai
    RP --> ES
```

### Reasoning techniques

- **Chain-of-thought:** asking the model to work through a problem in steps before answering improves accuracy on multi-step problems.
- **Reasoning models:** some models do extended thinking internally before replying. This can help with hard planning but costs more time and tokens.
- **Decomposition:** splitting a task into subtasks, like a [prompt chain](/topics/prompt-engineering/prompt-chaining) but chosen dynamically.
- **Reflection:** having the model critique its own output or check it against a rule before continuing.

## Real-World Examples

- **Coding agent:** plan = "reproduce bug, find cause, fix, add test, run suite". When the first fix fails, it replans.
- **Travel agent:** plan = "get dates and budget, search flights, search hotels, check total, confirm". If the total exceeds budget, it revises.
- **E-commerce assistant:** "find order, check shipped status, if not shipped then edit address".

## Practical Applications

Show the plan to the user for approval on long or costly tasks. Store the plan in the conversation or a scratch file so it survives long runs. For simple tasks, skip explicit planning; the extra calls add cost with no benefit.

## Code Examples

A lightweight plan-then-execute pattern in Python. The planning call has no tools; it returns a numbered plan as JSON that you can inspect before running anything.

```python
import json, anthropic
client = anthropic.Anthropic()

def make_plan(goal: str) -> list[str]:
    resp = client.messages.create(
        model="claude-sonnet-5-5", max_tokens=500,
        system="Break the goal into at most 6 short steps. "
               "Reply with only a JSON array of strings.",
        messages=[{"role": "user", "content": goal}],
    )
    return json.loads(resp.content[0].text)   # validate in real code

plan = make_plan("Change the delivery address on order A123")
for i, step in enumerate(plan, 1):
    print(i, step)          # show for review, then execute each step
```

Step by step: a system prompt constrains the output to JSON; we parse it into a list; you can display it for approval, then feed each step into the agent loop. In production wrap `json.loads` in error handling, since models occasionally add extra text (see [Structured Output](/topics/prompt-engineering/structured-output)).

## Related Terminology

- **ReAct:** Reason plus Act, interleaving thinking and tool use.
- **Chain-of-thought:** step-by-step reasoning written out.
- **Replanning:** revising the plan after new information.
- **Decomposition:** breaking a task into subtasks.

## Common Mistakes and Limitations

- **Trusting plans blindly.** A confident plan can still be wrong or skip a step.
- **Over-planning simple tasks.** Extra reasoning raises cost and latency.
- **Long-horizon fragility.** Reliability falls as steps multiply; agents still struggle with very long tasks.
- **Plan drift.** In long runs the agent may forget the original plan. Re-state it periodically.
- **Reasoning is not verification.** Pair thinking with real checks such as running tests.

## Related Topics

- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [Task Execution](/topics/ai-agents/task-execution)
- [Agent Loops](/topics/ai-agents/agent-loops)
- [Prompt Chaining](/topics/prompt-engineering/prompt-chaining)

## Summary

Planning splits goals into steps and reasoning handles each step. Use step-by-step ReAct for flexibility, upfront plans for reviewability, and replanning for long tasks. Always back reasoning with real checks, because a good-sounding plan is not a verified result.
