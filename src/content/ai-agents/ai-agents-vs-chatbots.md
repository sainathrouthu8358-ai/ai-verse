---
description: Chatbots talk, agents do. Compare AI agents and chatbots by capability, cost, risk and best use, so you know which one to build.
difficulty: beginner
keywords: agent vs chatbot, chatbot, assistant, tool use, autonomy, comparison
related: ai-agents/introduction-to-ai-agents, ai-agents/what-is-agentic-ai, ai-agents/how-ai-agents-work, ai-development/streaming-responses
---

## Introduction

Both a chatbot and an agent let you type in plain English. From the outside they can look identical. The difference is what happens behind the text box: one produces words, the other can take actions.

## Simple Definition

> A **chatbot** answers messages. An **agent** pursues a goal, using tools and multiple steps, and may act on your behalf.

Analogy: a chatbot is a helpful person at an information desk who can only tell you things. An agent is a personal assistant who can go and do things for you.

## Why Is It Important?

Picking the wrong one wastes effort. A chatbot with no tools cannot cancel an order, however politely it speaks. An agent for a simple FAQ is expensive overkill and risks doing something you did not intend.

## How Does It Work?

```mermaid
%% title: Chatbot versus agent: one call versus a goal-driven loop
flowchart LR
    subgraph CB["Chatbot: one model call"]
        direction TB
        C1(["User message"]):::client --> C2["LLM"]:::ai
        C2 --> C3(["Reply text"]):::ok
    end
    subgraph AG["Agent: loop with tools"]
        direction TB
        A1(["User goal"]):::client --> A2["LLM decides"]:::ai
        A2 -- "Tool call" --> A3["Your code runs tool"]:::external
        A3 -- "Result" --> A2
        A2 -- "No more tools needed" --> A4(["Final reply"]):::ok
        A2 -- "Step cap hit" --> A5(["Stop"]):::fail
    end
```

A chatbot makes **one** model call per message (plus conversation history). An agent makes **many**, in a loop, with your code running tools between them.

| | Chatbot | Agent |
|---|---|---|
| Main output | Text | Text plus real actions |
| Steps per request | One | Many, decided at runtime |
| Tools | None or optional | Central |
| Memory | Chat history | History, tool results, often stored memory |
| Latency | Seconds | Seconds to minutes |
| Cost | Low | Higher (many calls) |
| Predictability | High | Lower |
| Risk | Wrong words | Wrong actions |
| Good for | FAQs, drafting, explanations | Multi-step tasks, operations |

The line is blurry. Add a single "look up order" tool to a chatbot and it already starts behaving like an agent. See [What Is Agentic AI?](/topics/ai-agents/what-is-agentic-ai) for the spectrum.

## Real-World Examples

- **Support:** a chatbot explains the return policy. A support agent checks the order, verifies it is eligible and issues the return label.
- **Travel:** a chatbot suggests places to visit. A travel agent searches live flights, compares prices and books after confirmation.
- **Coding:** a chatbot explains an error message. A coding agent edits the file, runs the tests and fixes what broke.
- **E-commerce:** a chatbot answers "What sizes do you have?". An order assistant changes the size on a pending order.

## Practical Applications

Start with a chatbot, possibly with [RAG](/topics/rag/introduction-to-rag) to answer from your docs. Add one tool at a time only when users genuinely need the system to *do* something. Many teams find a chatbot plus two or three well-designed tools beats a sprawling autonomous agent.

## Code Examples

The structural difference in code. A chatbot is one call:

```python
import anthropic
client = anthropic.Anthropic()   # key from environment, server-side only

def chatbot(history):
    reply = client.messages.create(
        model="claude-sonnet-5-5", max_tokens=500, messages=history
    )
    return reply.content[0].text
```

An agent wraps calls in a loop with tools (full version in [Tool Calling](/topics/ai-agents/tool-calling)):

```python
def agent(history, tools, run_tool, max_steps=8):
    for _ in range(max_steps):
        reply = client.messages.create(
            model="claude-sonnet-5-5", max_tokens=1000,
            tools=tools, messages=history,
        )
        if reply.stop_reason != "tool_use":
            return reply
        # ... run requested tools, append results, continue
```

Step by step: the chatbot returns after one call. The agent keeps calling until the model stops asking for tools or the step cap is hit.

## Related Terminology

- **Assistant:** loose term; often a chatbot with a few tools.
- **Copilot:** an AI helper embedded in an app, usually with a human approving actions.
- **Stop reason:** why the model ended its turn, for example because it wants a tool run.

## Common Mistakes and Limitations

- **Calling every chatbot an agent.** Check whether it can actually take multi-step actions.
- **Skipping the chatbot stage.** Many needs are met by good prompting and retrieval.
- **Underestimating agent cost.** Ten loop steps can mean ten times the tokens, and history grows each time.
- **Forgetting that actions have consequences.** A wrong sentence can be corrected; a wrong refund cannot always be.

## Related Topics

- [Introduction to AI Agents](/topics/ai-agents/introduction-to-ai-agents)
- [What Is Agentic AI?](/topics/ai-agents/what-is-agentic-ai)
- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [Streaming Responses](/topics/ai-development/streaming-responses)

## Summary

Chatbots talk; agents talk and act. Chatbots are cheap, fast and predictable. Agents are flexible but costlier and riskier. Build the simplest thing that meets the need, and graduate to an agent only when users need real multi-step action.
