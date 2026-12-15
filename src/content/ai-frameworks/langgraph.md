---
description: LangGraph models an AI agent as a graph of steps that share state, giving you loops, branching and control. Learn the core concepts and when a graph is worth it.
difficulty: advanced
keywords: LangGraph, StateGraph, nodes, edges, conditional edges, state, checkpoint, agent workflow, human in the loop
related: ai-frameworks/langchain, ai-agents/agent-orchestration, ai-agents/agent-memory, ai-agents/how-ai-agents-work, ai-frameworks/crewai
---

## Introduction

A simple chain runs steps in a straight line. Real agents are messier: they loop ("search again if the answer is weak"), branch ("if this is a refund, go here"), pause for a human, and remember what happened. **LangGraph** is a library from the LangChain team for building such agents as an explicit **graph**: boxes (steps) connected by arrows (what runs next).

As with all frameworks in this area, APIs evolve. This article covers the stable concepts; check the official docs for current imports and options.

## Simple Definition

> **LangGraph** lets you define an agent as a state machine: a shared **state** object, **nodes** that read and update it, and **edges** that decide which node runs next.

## Why Is It Important?

- **Control.** You decide the exact flow instead of trusting a model to improvise everything.
- **Loops and branches** are first-class, which plain chains handle poorly.
- **Persistence.** State can be saved at checkpoints so a run can pause and resume, even days later.
- **Human-in-the-loop.** You can stop before a risky step and wait for approval (see [Agent Orchestration](/topics/ai-agents/agent-orchestration)).
- **Debuggability.** A graph is easier to reason about and trace than an opaque agent loop.

## How Does It Work?

Three ideas matter most.

| Concept | Meaning |
|---|---|
| **State** | A shared data structure (for example a dictionary or typed object) holding messages, notes, counters, anything the steps need |
| **Node** | A function that receives the current state and returns updates to it. It may call an LLM, a tool, or plain code |
| **Edge** | A connection saying what runs after a node. A **conditional edge** runs a function to pick the next node |

```mermaid
%% title: A research agent as a LangGraph state graph
flowchart TD
    S(["START"]):::client --> P["Plan node"]:::ai
    P --> SE["Search node"]:::external
    SE --> EV["Evaluate node"]:::ai
    EV --> D{"Conditional edge: enough info?"}
    D -- "Not enough: loop back" --> SE
    D -- "Enough" --> W["Write answer node"]:::ai
    W --> E(["END"]):::ok
    ST[("Shared state, saved by the checkpointer after each step")]:::store -.- EV
```

The loop between Evaluate and Search is what makes this an agent: it repeats until a condition says stop. Always add a maximum step count so loops cannot run forever (see [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)).

### Checkpointing

A **checkpointer** saves the state after each step. This gives you short-term memory within a conversation thread, the ability to resume after a crash, and a natural place to pause for human approval. Longer-term memory is a related but separate design question; see [Agent Memory](/topics/ai-agents/agent-memory).

```mermaid
%% title: Checkpointing and human approval in a graph
flowchart TD
    N1["Run a node"]:::service --> CP[("Checkpointer saves state")]:::store
    CP --> HP{"Pause for human approval?"}
    HP -- "Yes" --> HU{"Human approves?"}:::human
    HU -- "Yes: resume from saved state" --> N2["Run next node"]:::service
    HU -- "No" --> STP(["Stop or change course"]):::fail
    HP -- "No" --> N2
    N2 --> CRASH{"Crash?"}
    CRASH -- "Yes: resume from last checkpoint" --> N2
    CRASH -- "No" --> OK(["Continue"]):::ok
```

## Real-World Examples

- **Customer support agent:** classify the request, look up the order, draft a reply, then pause for a human to approve refunds above a threshold.
- **Code assistant:** generate code, run tests, and loop back to fix failures until tests pass or a retry limit is hit.
- **Document review:** extract clauses, check each against a policy, and route unclear ones to a person.

## Practical Applications

- Agents that need retries, review steps or approvals.
- Long-running workflows that must survive restarts.
- Multi-step pipelines where different paths depend on intermediate results.
- Systems where you must audit exactly what the agent did.

## Code Examples

A minimal graph with two nodes. The concepts (`StateGraph`, nodes, edges, compile) are core to the library, but confirm current import paths and details in the official docs.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    question: str
    answer: str

def draft(state: State) -> dict:
    # In a real app, call an LLM here. Return only the keys you update.
    return {"answer": f"Draft answer to: {state['question']}"}

def polish(state: State) -> dict:
    return {"answer": state["answer"] + " (polished)"}

graph = StateGraph(State)
graph.add_node("draft", draft)
graph.add_node("polish", polish)
graph.add_edge(START, "draft")
graph.add_edge("draft", "polish")
graph.add_edge("polish", END)

app = graph.compile()
print(app.invoke({"question": "What is a vector database?"}))
```

For branching, you add a conditional edge with a function that inspects the state and returns the name of the next node. Check the docs for the exact signature in your installed version.

## When to Choose It (and When Not To)

| Choose LangGraph when | Choose something else when |
|---|---|
| You need loops, branches or approval steps | A linear prompt chain is enough |
| You need resumable, persistent runs | You only need a quick prototype with no control needs |
| You want explicit, auditable control flow | You prefer role-based teams (see [CrewAI](/topics/ai-frameworks/crewai)) |
| Reliability matters more than speed of setup | Your task is one model call |

It does add concepts (state schemas, reducers, checkpointers) and more code than a simple chain. If you do not need the control, the extra structure is overhead.

## Related Terminology

- **State machine**: a system defined by states and the transitions between them.
- **Reducer**: a rule for how updates to a state field are merged (for example, appending to a message list).
- **Checkpoint**: a saved snapshot of state.
- **Human-in-the-loop**: a person approves or edits at defined points.
- **Orchestration**: coordinating steps, tools and agents.

## Common Mistakes / Limitations

- Building a graph when a simple function would do.
- Forgetting a stop condition and creating an infinite loop.
- Putting too much into the state, making it large and hard to debug.
- Letting the model choose every route when a plain code condition would be safer.
- Using outdated examples; check the docs for the current API.

## Related Topics

[LangChain](/topics/ai-frameworks/langchain), [Agent Orchestration](/topics/ai-agents/agent-orchestration), [Agent Memory](/topics/ai-agents/agent-memory), [How AI Agents Work](/topics/ai-agents/how-ai-agents-work), [CrewAI](/topics/ai-frameworks/crewai).

## Summary

LangGraph represents an agent as state, nodes and edges. That gives you loops, branching, persistence and approval points with explicit control. It is a good fit for complex, long-running or high-stakes agents, and unnecessary for simple chains. Learn the three core ideas and verify the current API in the official documentation.
