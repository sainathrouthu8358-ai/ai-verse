---
description: AutoGen is Microsoft's open-source framework for multi-agent systems where agents solve tasks by exchanging messages. Learn the concepts, trade-offs and how to evaluate it today.
difficulty: advanced
keywords: AutoGen, multi-agent, conversational agents, group chat, AssistantAgent, UserProxyAgent, Microsoft, agent framework
related: ai-frameworks/crewai, ai-frameworks/semantic-kernel, ai-agents/multi-agent-systems, ai-agents/agent-orchestration, ai-frameworks/langgraph
---

## Introduction

**AutoGen** is an open-source framework from Microsoft Research for building applications where several AI agents work out a solution by **talking to each other**. Instead of a fixed pipeline, agents exchange messages, call tools, run code and may ask a human for input, until the task is done.

AutoGen has gone through major redesigns, and Microsoft has also been consolidating its agent tooling with related projects such as [Semantic Kernel](/topics/ai-frameworks/semantic-kernel). Package names, APIs and the recommended entry point may differ from older tutorials. Before starting, check the official repository and docs to see which version and which successor or sibling projects are currently recommended.

## Simple Definition

> **AutoGen** is a framework for building conversational multi-agent systems: agents with different instructions and tools collaborate by passing messages.

## Why Is It Important?

- **Conversation as the control mechanism.** Complex problems can emerge from agents debating, critiquing and refining, without hand-drawing every step.
- **Code execution.** Agents can write code and have it executed in a controlled environment, then react to the results.
- **Human participation.** A person can be one of the participants, approving or steering at chosen moments.
- **Research roots.** It has been used widely to experiment with multi-agent patterns.

## How Does It Work?

Core ideas, described at the concept level because class names have changed across versions:

| Concept | Meaning |
|---|---|
| **Agent** | A participant with a system prompt, a model and optionally tools |
| **Assistant-style agent** | Uses an LLM to reason and reply |
| **User-proxy-style agent** | Represents a human or executes code and tools, and can request human input |
| **Group chat / team** | Several agents sharing one conversation, with a rule for who speaks next |
| **Termination condition** | The rule that ends the conversation, such as a keyword or a message limit |
| **Tools** | Functions agents may call |

```mermaid
%% title: A conversational agent team
flowchart TD
    TK(["Task"]):::client --> PL["Planner agent"]:::ai
    PL --> CD["Coder agent"]:::ai
    CD --> EX["Executor: runs the code"]:::external
    EX --> CR["Critic agent"]:::ai
    CR --> D{"Approved?"}
    D -- "Needs fixes" --> CD
    D -- "Yes" --> FA(["Final answer"]):::ok
    D -. "Termination condition met" .-> ST(["Conversation ends"]):::fail
```

The conversation history is the shared memory. This is flexible but means long chats get expensive, since earlier messages are re-sent to the model (see [tokens and context](/topics/large-language-models/context-window)).

## Real-World Examples

- **Coding helper:** one agent proposes code, an executor runs it, and a reviewer reads errors and requests fixes until the tests pass.
- **Data analysis:** an analyst agent writes queries or scripts, another checks results for mistakes, and a human confirms before anything is exported.
- **Research assistant:** agents divide a question into parts, gather material and merge it into a summary.

## Practical Applications

- Exploring multi-agent designs and research prototypes.
- Tasks where iterative critique improves results, such as code generation with test feedback.
- Workflows that need a human approval step inside the loop.

## Code Examples

Because AutoGen's API has changed substantially between major versions, a copy-paste snippet here would likely be wrong for your install. The shape of a typical program is stable:

```text
1. Create a model client for your chosen LLM provider.
2. Create two or more agents, each with a name, system message and optional tools.
3. Put them in a team (for example a round-robin group chat) with a termination condition.
4. Run the team with a task string and read the resulting messages.
```

Follow the quick-start in the current official documentation for exact imports and class names, and always set a maximum number of turns.

## When to Choose It (and When Not To)

| Choose AutoGen when | Choose something else when |
|---|---|
| You want agents to converse and critique each other | A fixed pipeline is enough |
| Code-writing-and-running loops are central | You need strict, auditable control flow ([LangGraph](/topics/ai-frameworks/langgraph)) |
| You are exploring multi-agent research ideas | You want simple role-and-task setup ([CrewAI](/topics/ai-frameworks/crewai)) |
| You work in the Microsoft ecosystem and track its direction | You need a stable API that will not shift under you |

The same caution applies as for any multi-agent design: more agents mean more calls, more cost and more variability.

## Related Terminology

- **Multi-agent system**: several agents cooperating; see [Multi-Agent Systems](/topics/ai-agents/multi-agent-systems).
- **Group chat**: a shared conversation among more than two agents.
- **Speaker selection**: how the next agent to talk is chosen.
- **Sandbox**: an isolated environment for running generated code safely.
- **Termination condition**: the rule that stops the conversation.

## Common Mistakes / Limitations

- Running agent-generated code on your own machine without a sandbox.
- No turn limit or cost cap, letting agents chat endlessly.
- Using a tutorial written for a different major version.
- Expecting agents to converge on a correct answer; they can agree on a wrong one.
- Choosing multi-agent conversation when a single agent with tools would do.

## Related Topics

[CrewAI](/topics/ai-frameworks/crewai), [LangGraph](/topics/ai-frameworks/langgraph), [Microsoft Semantic Kernel](/topics/ai-frameworks/semantic-kernel), [Multi-Agent Systems](/topics/ai-agents/multi-agent-systems), [Agent Orchestration](/topics/ai-agents/agent-orchestration).

## Summary

AutoGen builds multi-agent systems in which agents solve tasks by messaging one another, optionally running code and involving humans. It is flexible and research-friendly, but its API has changed significantly and conversations can be costly and unpredictable. Verify the current recommended version in the official docs, sandbox code execution, and cap turns.
