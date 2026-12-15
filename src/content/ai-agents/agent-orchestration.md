---
description: How to coordinate agents, tools and shared state, including workflows versus autonomous agents, routing, state management, error handling and observability.
difficulty: advanced
keywords: orchestration, workflow, routing, state machine, graph, observability, tracing, durable execution
related: ai-agents/multi-agent-systems, ai-agents/ai-agent-architecture, ai-agents/task-execution, ai-agents/human-in-the-loop
---

## Introduction

If a multi-agent system is a team, **orchestration** is the project management: who works next, what they are told, where results are stored, and what happens when someone fails. Even a single agent needs orchestration, because something must run the loop, call the tools and keep the state.

The orchestrator is usually ordinary code, not AI. That is deliberate: the parts you need to be predictable should be written as predictable code.

## Simple Definition

> **Agent orchestration** is the control layer that decides which agent or tool runs next, passes data between them, manages shared state, and handles errors, limits and approvals.

## Why Is It Important?

- It determines how reliable the whole system is, more than any single prompt does.
- It is where cost controls, timeouts and safety checks live.
- It makes behavior observable and testable, so you can see why something went wrong.

## How Does It Work?

```mermaid
%% title: Orchestrator responsibilities
flowchart TD
    IN(["Input"]):::client --> OR["Orchestrator: choose next step"]:::service
    OR --> AG["Run agent or tool step"]:::ai
    AG --> ST[("Shared state and trace")]:::store
    ST --> LM{"Limits and approvals OK?"}
    LM -- "Yes: not finished" --> OR
    LM -- "Needs approval" --> HU["Pause for a human, resume after"]:::human
    HU --> OR
    LM -- "Step failed" --> ER{"Retry or fallback possible?"}
    ER -- "Yes" --> OR
    ER -- "No" --> ES(["Escalate to a person"]):::fail
    LM -- "Done" --> FO(["Final output"]):::ok
```

### Workflows versus agents

A useful distinction: in a **workflow**, your code defines the path (step 1, then step 2, branch on a condition). In an **agent**, the model chooses the path at run time. Most production systems mix both: a fixed outer workflow with an agent inside the steps that truly need judgment.

| | Workflow | Autonomous agent |
|---|---|---|
| Path decided by | Your code | The model |
| Predictability | High | Lower |
| Handles unexpected tasks | Poorly | Better |
| Cost and latency | Lower, known | Variable |
| Best for | Repeatable processes | Open-ended problems |

### Key orchestration jobs

- **Routing:** send a request to the right agent, tool or prompt, using rules or a cheap classifier.
- **State management:** keep a structured state object (inputs, intermediate results, step status) rather than hiding it in prompts. Many frameworks model this as a graph or state machine of nodes and edges.
- **Durable execution:** save progress so a crash or a human-approval wait does not lose work.
- **Error handling:** retry, fall back to a simpler path, or escalate to a person.
- **Concurrency:** run independent steps in parallel and wait for all to finish.
- **Observability:** record a trace of every model call, tool call, input, output, latency and cost.

## Real-World Examples

- **Support agent:** workflow: classify ticket, fetch customer data, draft reply with an agent, check tone and policy, then send or queue for review.
- **Research agent:** a planner node, parallel search nodes, a synthesis node, and a citation-check node.
- **Coding agent:** the orchestrator creates a sandbox, runs the agent loop, runs tests after each edit, and stops at a budget.
- **Order-management assistant:** the orchestrator inserts an approval step before any cancellation or refund.

## Practical Applications

Draw the flow on paper first. Mark which boxes need AI judgment and which can be plain code. Add a trace ID to every run. Put limits (steps, tokens, time) in the orchestrator rather than trusting prompts. Frameworks such as [LangGraph](/topics/ai-frameworks/langgraph) help, but you can orchestrate with plain code.

## Code Examples

A small state-machine orchestrator. Each step is a function that reads and updates a shared state and names the next step.

```ts
type State = {
  ticket: string;
  category?: string;
  draft?: string;
  approved?: boolean;
  steps: number;
};

type Step = (s: State) => Promise<{ state: State; next: string | null }>;

const steps: Record<string, Step> = {
  classify: async (s) => ({ state: { ...s, category: "billing" }, next: "draft" }),
  draft: async (s) => ({ state: { ...s, draft: "Hello, about your invoice..." }, next: "review" }),
  review: async (s) => ({ state: { ...s, approved: true }, next: null }),
};

export async function run(ticket: string, maxSteps = 10) {
  let state: State = { ticket, steps: 0 };
  let current: string | null = "classify";

  while (current) {
    if (state.steps >= maxSteps) throw new Error("Step limit exceeded");
    const result = await steps[current](state);
    state = { ...result.state, steps: state.steps + 1 };
    console.log(`trace: ${current}`, state); // in production, send to a tracing system
    current = result.next;
  }
  return state;
}
```

Step by step: each step returns updated state and the name of the next step, or `null` to finish. The loop enforces a step limit and logs a trace line per step. In a real system, `classify` and `draft` would call a model, and `review` could pause for a human.

```mermaid
%% title: The state-machine example: classify, draft, review
stateDiagram-v2
    [*] --> classify
    classify --> draft: next is draft
    draft --> review: next is review
    review --> [*]: next is null
    classify --> LimitError: steps reach maxSteps
    draft --> LimitError: steps reach maxSteps
    review --> LimitError: steps reach maxSteps
    LimitError --> [*]: throw Step limit exceeded
```

## Related Terminology

- **State machine / graph:** steps as nodes, transitions as edges.
- **Trace / span:** a record of one run and its individual operations.
- **Router:** a component that picks a path.
- **Durable execution:** workflows that survive restarts.

## Common Mistakes / Limitations

- Letting the model control everything when a simple branch would do.
- Hiding state in conversation text, making it hard to inspect or resume.
- No tracing, so failures cannot be diagnosed.
- Unbounded retries or loops.
- Adopting a heavy framework before the problem needs it. Frameworks help, but they add abstractions you must learn and debug.

## Related Topics

- [Multi-Agent Systems](/topics/ai-agents/multi-agent-systems)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)
- [Task Execution](/topics/ai-agents/task-execution)
- [Human-in-the-Loop](/topics/ai-agents/human-in-the-loop)

## Summary

Orchestration is the predictable code around unpredictable models. It routes work, owns state, enforces limits, handles failures and records traces. Use fixed workflows where you can and agent autonomy only where you must.
