---
description: When and how to split work between several specialized agents, the common collaboration patterns, and the honest costs of doing so.
difficulty: advanced
keywords: multi-agent, supervisor, handoff, specialist agents, subagents, parallel agents, coordination
related: ai-agents/agent-orchestration, ai-agents/ai-agent-architecture, ai-agents/agent-memory, ai-agents/ai-agent-evaluation
---

## Introduction

One agent with twenty tools and a very long prompt can become confused: it picks the wrong tool, forgets instructions and fills its context window. A **multi-agent system** splits the job between several smaller agents, each with a narrow role, like a team where a researcher, a writer and an editor each do one thing well.

It is a powerful pattern, but also one of the most over-used. Often a single agent is the better answer.

## Simple Definition

> A **multi-agent system** is an application where two or more model-driven agents, each with its own instructions, tools and context, work together on a goal.

## Why Is It Important?

- **Focus:** a specialist with five tools and a short prompt tends to be more accurate than a generalist with fifty.
- **Context isolation:** a subagent can read 40 web pages and return a 200-word summary, keeping the main context clean.
- **Parallelism:** independent subtasks can run at the same time.
- **Separation of permissions:** a "reader" agent need not have write access at all.

## How Does It Work?

```mermaid
%% title: Supervisor pattern
flowchart TD
    U(["User request"]):::client --> S["Supervisor agent"]:::ai
    S -- "Task" --> B["Billing agent"]:::ai
    S -- "Task" --> SH["Shipping agent"]:::ai
    S -- "Task" --> RE["Research agent"]:::ai
    B -- "Result" --> S
    SH -- "Result" --> S
    RE -- "Result" --> S
    S --> F(["Combined final answer"]):::ok
```

### Common patterns

| Pattern | How it works | Good for |
|---|---|---|
| Supervisor and workers | A manager agent delegates and merges results | Support routing, report generation |
| Handoff | One agent passes the conversation to another | Triage to a specialist |
| Pipeline | Output of agent A feeds agent B | Draft, review, publish |
| Parallel fan-out | Many agents tackle pieces at once, results combined | Research across many sources |
| Critic and author | One agent produces, another checks | Code review, fact checking |

```mermaid
%% title: Other multi-agent patterns
flowchart LR
    subgraph PIPE["Pipeline"]
        direction TB
        PA["Agent A: draft"]:::ai --> PB["Agent B: review"]:::ai --> PC["Agent C: publish"]:::ai
    end
    subgraph FAN["Parallel fan-out"]
        direction TB
        LD["Lead agent splits task"]:::ai --> W1["Worker 1"]:::ai
        LD --> W2["Worker 2"]:::ai
        W1 --> CM["Combine results"]:::service
        W2 --> CM
    end
    subgraph CRI["Critic and author"]
        direction TB
        AU["Author produces"]:::ai --> CR{"Critic accepts?"}
        CR -- "No: feedback" --> AU
        CR -- "Yes" --> OKK(["Output"]):::ok
    end
```

### What passes between agents

Agents do not share a mind. They exchange **messages**: a task description going down, a result coming up. Whatever the receiving agent needs must be written into that message, because it cannot see the sender's context. Vague handoffs are the most common source of failure. Structured results (JSON with fixed fields) are easier to merge than free prose.

## Real-World Examples

- **Support system:** a triage agent classifies the ticket and hands it to a billing agent or a technical agent, each with its own tools and policies.
- **Research agent:** a lead agent splits a question into five angles; five subagents search in parallel; the lead writes the final report with citations.
- **Coding agent:** one agent writes a change, another reviews it, a third runs tests.
- **Order-management assistant:** a read-only "lookup" agent gathers facts; only a separate "actions" agent, gated by approval, can cancel or refund.

## Practical Applications

Start with one agent. Split only when you can name the benefit: tools are being confused, context is overflowing, tasks are truly parallel, or permissions must be separated. Prefer a few well-defined roles over many.

## Code Examples

A minimal supervisor using plain functions. `askModel` is a placeholder wrapper around your model call that takes a system prompt and a user message and returns text.

```ts
async function askModel(system: string, user: string): Promise<string> {
  /* call your LLM provider here, server-side */
  return "";
}

const specialists: Record<string, string> = {
  billing: "You handle billing questions. Be brief. Never discuss shipping.",
  shipping: "You handle delivery questions. Be brief. Never discuss billing.",
};

export async function handleTicket(ticket: string) {
  // 1. Supervisor chooses a specialist
  const route = (
    await askModel(
      "Classify the ticket. Reply with exactly one word: billing or shipping.",
      ticket
    )
  ).trim().toLowerCase();

  // 2. Fall back safely if the label is unexpected
  const system = specialists[route];
  if (!system) return "Escalated to a human: could not classify ticket.";

  // 3. Specialist answers with its own focused prompt
  return askModel(system, ticket);
}
```

Step by step: the first call acts as the supervisor and returns one word; the code validates that word against known specialists instead of trusting it; the chosen specialist runs with its own narrow prompt. Validation and a human fallback matter because routing can be wrong.

```mermaid
%% title: Routing in the supervisor code example
flowchart TD
    T(["Ticket"]):::client --> SU["Supervisor call: classify as one word"]:::ai
    SU --> V{"Label in known specialists?"}
    V -- "billing" --> SB["Billing specialist prompt"]:::ai
    V -- "shipping" --> SS["Shipping specialist prompt"]:::ai
    V -- "Unexpected label" --> HU(["Escalate to a human"]):::human
    SB --> A(["Answer"]):::ok
    SS --> A
```

## Related Terminology

- **Supervisor / orchestrator:** the agent or code that delegates and merges.
- **Subagent:** an agent launched by another to handle a subtask.
- **Handoff:** transferring control of a conversation to another agent.
- **Fan-out / fan-in:** splitting work to many workers, then combining results.

## Common Mistakes / Limitations

- **Over-engineering.** Several agents cost several times the tokens and add latency.
- **Compounding errors.** A wrong early result is treated as fact downstream.
- **Poor handoffs.** Missing context yields confident nonsense.
- **Hard debugging.** Behavior emerges from many interactions; you need good tracing.
- **Agents agreeing with each other** is not proof of correctness; they can share the same blind spot.

## Related Topics

- [Agent Orchestration](/topics/ai-agents/agent-orchestration)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)
- [Agent Memory](/topics/ai-agents/agent-memory)
- [AI Agent Evaluation](/topics/ai-agents/ai-agent-evaluation)

## Summary

Multi-agent systems divide work among specialists for focus, isolation, parallelism and safer permissions. They add cost and complexity, so use them when a single agent demonstrably struggles, and keep handoffs explicit, structured and validated.
