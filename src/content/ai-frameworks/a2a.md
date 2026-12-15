---
description: Learn what the Agent-to-Agent (A2A) protocol is, how agent cards let agents discover each other, and how A2A differs from MCP.
difficulty: advanced
keywords: A2A, agent-to-agent, agent card, interoperability, multi-agent, protocol, MCP, tasks
related: ai-frameworks/mcp, ai-frameworks/crewai, ai-frameworks/autogen, ai-frameworks/comparing-ai-frameworks
---

## Introduction

As more organisations build agents, a new problem appears: agents made with different frameworks, by different vendors, cannot easily work together. A travel-booking agent from one company may need to ask a payments agent from another. The **Agent-to-Agent (A2A) protocol** is an open effort to define a shared way for such agents to find each other and collaborate.

This area is young and still evolving, so treat details here as an overview and check the official specification for specifics.

## Simple Definition

> **A2A** is a protocol that lets independent AI agents, possibly from different vendors or frameworks, discover one another and exchange tasks and results over a common interface.

## Why Is It Important?

- **Interoperability.** Without a standard, every pair of agent systems needs custom integration.
- **Opaque collaboration.** An agent can offer a service without exposing its internal prompts, memory or tools.
- **Specialisation.** Teams can build focused agents and let them cooperate rather than building one giant one.

## How Does It Work?

At a high level, one agent plays a **client** role (the requester) and another a **remote** or server role (the one doing the work). The main ideas:

| Concept | Meaning |
|---|---|
| Agent card | A machine-readable description of an agent: who it is, what skills it offers, how to reach it, and how to authenticate |
| Task | A unit of work one agent asks another to do, with a lifecycle such as submitted, working and completed |
| Message | Communication within a task, carrying content parts such as text or files |
| Artifact | A result produced by the task |

```mermaid
%% title: Agent-to-agent collaboration
sequenceDiagram
    autonumber
    participant C as Client agent
    participant R as Remote agent
    C->>R: Fetch agent card
    R-->>C: Skills, endpoint and authentication
    C->>R: Send task
    loop While the task runs
        R-->>C: Status or progress update
    end
    R-->>C: Result artifact
    Note over C: Client agent continues
```

Because tasks can take a long time, the design accommodates progress updates and work that finishes later. Communication is built on familiar web technologies such as HTTP; consult the specification for the exact bindings.

## A2A vs MCP

They solve different problems and are often described as complementary.

| | MCP | A2A |
|---|---|---|
| Connects | An agent or app to tools and data | An agent to another agent |
| The other side is | Usually a deterministic function or data source | Another reasoning system that may plan and negotiate |
| Interaction | Call a tool, get a result | Delegate a task, possibly long-running |
| Main unit | Tool, resource, prompt | Task, message, artifact |

A rough picture: an agent uses MCP to reach its own tools, and A2A to ask a peer agent for help.

```mermaid
%% title: MCP versus A2A
flowchart TD
    AG["Your agent"]:::ai -- "MCP: call a tool, read data" --> TL["Tools and data sources"]:::external
    AG -- "A2A: delegate a task" --> PEER["Peer agent"]:::ai
    PEER -- "MCP" --> PT["Its own tools"]:::external
```

## Real-World Examples

- A scheduling agent delegating to an external flight-search agent.
- A procurement agent in one company coordinating with a supplier's quoting agent.
- An internal agent calling a specialist compliance-review agent run by another team.

## Practical Applications

For most learners, A2A is something to understand rather than implement today. It becomes relevant when you must connect agents across team or company boundaries.

## Related Terminology

- **Interoperability:** the ability of separate systems to work together.
- **Multi-agent system:** several agents cooperating, see [CrewAI](/topics/ai-frameworks/crewai) and [AutoGen](/topics/ai-frameworks/autogen).
- **Discovery:** how one agent learns another exists and what it can do.

## Common Mistakes and Limitations

- **Using it inside one app.** Agents within a single framework can usually just call each other directly.
- **Confusing it with MCP.** Tools and peers are different things.
- **Trusting remote agents.** Another agent's output is untrusted input; authenticate parties and validate results.
- **Assuming maturity.** Standards and tooling are still changing; avoid betting a product on unstable details.
- **Over-engineering.** One well-built agent often beats a network of poorly coordinated ones.

## Related Topics

- [Model Context Protocol (MCP)](/topics/ai-frameworks/mcp)
- [CrewAI](/topics/ai-frameworks/crewai)
- [AutoGen](/topics/ai-frameworks/autogen)
- [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks)

## Summary

A2A aims to let agents from different vendors discover each other through agent cards and collaborate on tasks. MCP connects agents to tools; A2A connects agents to agents. It is worth knowing about, but most projects do not need it yet.
