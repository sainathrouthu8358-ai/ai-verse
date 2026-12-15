---
description: CrewAI organizes multiple AI agents into a role-based team with defined tasks. Learn agents, tasks and crews, and when a team is better than a single agent.
difficulty: intermediate
keywords: CrewAI, crew, agents, tasks, roles, multi-agent, process, sequential, delegation
related: ai-agents/multi-agent-systems, ai-frameworks/autogen, ai-frameworks/langgraph, ai-agents/introduction-to-ai-agents, ai-agents/agent-orchestration
---

## Introduction

Some jobs are easier when split between specialists: a researcher gathers facts, a writer drafts, an editor reviews. **CrewAI** is an open-source Python framework that applies this idea to AI. You describe a team of agents, each with a role, and a list of tasks, then let them work through the job together.

CrewAI evolves quickly, so the details of configuration and imports change. This article sticks to the core concepts; check the official docs for current syntax.

## Simple Definition

> **CrewAI** lets you define **agents** (who), **tasks** (what), and a **crew** (the team and how it runs), then execute the crew to produce a result.

## Why Is It Important?

- **Intuitive mental model.** Roles and tasks map to how human teams work, so it is easy to explain to non-engineers.
- **Fast to start.** A small team can be defined in readable, mostly declarative code.
- **Focused prompts.** Giving each agent a narrow role often produces more focused behavior than one giant prompt.
- **Tool assignment.** Each agent can be given only the tools it needs.

## How Does It Work?

| Concept | Meaning |
|---|---|
| **Agent** | An LLM-driven worker with a role, a goal, a backstory (persona text), and optional tools |
| **Task** | A unit of work with a description, an expected output, and an assigned agent |
| **Crew** | The group of agents and tasks, plus how they are run |
| **Process** | How tasks are executed, most simply **sequentially** (one after another, passing results along) |
| **Tools** | Functions an agent can call, such as web search or file reading |

```mermaid
%% title: A sequential crew
flowchart TD
    T1["Research task<br/>Researcher agent"]:::ai -- "output as context" --> T2["Draft task<br/>Writer agent"]:::ai
    T2 -- "output as context" --> T3["Review task<br/>Editor agent"]:::ai
    T3 --> F(["Final article"]):::ok
```

Each task's output becomes context for later tasks. Some configurations also allow a manager agent that delegates work or agents that delegate to one another. This is a form of [multi-agent system](/topics/ai-agents/multi-agent-systems), where the quality of the overall result depends on how clearly roles and outputs are defined.

```mermaid
%% title: Sequential versus manager-led crew
flowchart LR
    subgraph SEQ["Sequential process"]
        direction TB
        A1["Task 1"]:::ai --> A2["Task 2"]:::ai --> A3["Task 3"]:::ai
    end
    subgraph HIER["With a manager agent"]
        direction TB
        MG["Manager agent"]:::ai -- "delegates" --> W1["Worker agent A"]:::ai
        MG -- "delegates" --> W2["Worker agent B"]:::ai
        W1 -- "results" --> MG
        W2 -- "results" --> MG
    end
```

## Real-World Examples

- **Content pipeline:** a researcher collects sources, a writer drafts a post, an editor checks tone and facts.
- **Market brief:** one agent gathers competitor information, another summarizes it into a one-page report.
- **Lead research:** an agent finds company details, another drafts a personalized outreach note for a human to review.

## Practical Applications

- Report generation where distinct stages benefit from different instructions.
- Prototyping multi-agent ideas quickly.
- Workflows where each stage naturally has an owner, such as research, draft and review.

## Code Examples

A minimal sketch of the agents, tasks and crew pattern. The three-part structure is core to CrewAI, but argument names and required fields (for example, how the model is configured) have changed between versions, so confirm them in the current docs.

```python
from crewai import Agent, Task, Crew

researcher = Agent(
    role="Researcher",
    goal="Collect accurate key facts about a topic",
    backstory="You are careful and always note your sources.",
)

writer = Agent(
    role="Writer",
    goal="Turn research notes into a clear short summary",
    backstory="You write plainly for beginners.",
)

research = Task(
    description="Gather five key facts about vector databases.",
    expected_output="A bullet list of five facts.",
    agent=researcher,
)

summary = Task(
    description="Write a 100-word summary using the research.",
    expected_output="One paragraph of about 100 words.",
    agent=writer,
)

crew = Crew(agents=[researcher, writer], tasks=[research, summary])
result = crew.kickoff()   # runs the tasks in order
print(result)
```

You will also need to configure which LLM the agents use and provide the credentials, as described in the official documentation.

## When to Choose It (and When Not To)

| Choose CrewAI when | Choose something else when |
|---|---|
| The work splits into clear roles and stages | One agent with a few tools can do the job |
| You want a readable, quick-to-build prototype | You need precise control over loops and state (see [LangGraph](/topics/ai-frameworks/langgraph)) |
| Non-engineers need to understand the design | You want free-form agent conversation (see [AutoGen](/topics/ai-frameworks/autogen)) |
| Stages are mostly sequential | The task needs deterministic, testable logic |

Honest caution: more agents usually means more model calls, more cost, more latency and more places for errors to compound. Many tasks that are presented as "crews" work just as well as a single prompt chain.

## Related Terminology

- **Role / goal / backstory**: the persona text that steers an agent.
- **Delegation**: one agent handing part of the work to another.
- **Orchestration**: coordinating agents, tools and state; see [Agent Orchestration](/topics/ai-agents/agent-orchestration).
- **Hierarchical process**: a manager agent assigns work to others.

## Common Mistakes / Limitations

- Creating many agents for a task that needs one.
- Vague task descriptions and expected outputs, which cause drifting results.
- Giving agents powerful tools without review or limits.
- Not setting limits on iterations and cost.
- Assuming the agents verify each other; reviewers can repeat the same errors.
- Relying on old examples without checking the current API.

## Related Topics

[Multi-Agent Systems](/topics/ai-agents/multi-agent-systems), [AutoGen](/topics/ai-frameworks/autogen), [LangGraph](/topics/ai-frameworks/langgraph), [Introduction to AI Agents](/topics/ai-agents/introduction-to-ai-agents), [Agent Orchestration](/topics/ai-agents/agent-orchestration).

## Summary

CrewAI builds multi-agent systems from agents (roles), tasks (work items) and a crew (the team and its process). It is approachable and well suited to staged workflows like research, draft and review. Use it when roles are genuinely distinct, keep teams small, and check the official docs for the current API.
