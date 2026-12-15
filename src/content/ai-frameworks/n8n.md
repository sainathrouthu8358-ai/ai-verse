---
description: Understand n8n, a visual workflow automation platform with AI nodes, and learn when a drag-and-drop workflow beats writing code.
difficulty: beginner
keywords: n8n, workflow automation, no-code, low-code, webhook, AI agent node, triggers, integrations
related: ai-frameworks/dify, ai-frameworks/flowise, ai-frameworks/comparing-ai-frameworks, ai-frameworks/mcp
---

## Introduction

Many useful AI tasks are not "apps" at all. They are chains of small steps: a form is submitted, an AI summarises it, the summary lands in a spreadsheet, and a message is sent to a chat channel. Writing and hosting code for each of these is a lot of effort. **n8n** (usually pronounced "n-eight-n") is a workflow automation platform where you build such chains visually.

## Simple Definition

> **n8n** is a tool where you connect boxes ("nodes") on a canvas to automate tasks between apps, with nodes that call AI models as one of the building blocks.

## Why Is It Important?

- **Speed.** Prototype an automation in an afternoon without a deployment pipeline.
- **Integrations.** Ready-made nodes exist for many common services (email, spreadsheets, databases, chat tools) and a generic HTTP node covers the rest.
- **Code when needed.** You can drop into a code node for custom logic, which suits developers who find pure no-code tools limiting.
- **Self-hosting option.** It can be run on your own server, which matters when data must stay in-house. Check the current licence terms before using it commercially.

## How Does It Work?

A workflow has a **trigger** (what starts it) followed by **nodes** that each do one job. Data passes from node to node as JSON items.

```mermaid
%% title: Support email triage workflow in n8n
flowchart TD
    TR(["Trigger: new email arrives"]):::client --> AI["AI node: classify urgency and topic"]:::ai
    AI --> BR{"Urgent or normal?"}
    BR -- "Urgent" --> CH["Send chat alert"]:::external
    BR -- "Normal" --> SH["Add row to spreadsheet"]:::external
```

Core concepts:

| Concept | Meaning |
|---|---|
| Trigger | Starts a run: a schedule, a webhook (an incoming HTTP call), or an event in another app |
| Node | One step, such as "send email" or "call model" |
| Credentials | Stored logins and API keys, kept out of the workflow itself |
| Expression | A small snippet that pulls data from earlier nodes into a field |
| Execution | One run of a workflow, with inspectable input and output per node |

For AI, n8n offers nodes that call a language model, plus agent-style nodes where a model can choose among connected tools, and nodes for memory and vector stores. Names and layout evolve, so check the current docs.

## Real-World Examples

- Summarise each new customer review and post it to a team channel.
- Extract invoice fields from emailed PDFs and write them to a database.
- Draft replies to common questions, then send them to a human for approval.

## Practical Applications

1. Pick one repetitive task with a clear trigger.
2. Build the workflow with test data and run each node individually to see its output.
3. Add an error branch so failures are reported instead of silently lost.
4. Add a human approval step before any message goes to a customer.
5. Activate the workflow and monitor its executions.

## Related Terminology

- **Webhook:** a URL that starts a workflow when another system sends a request to it.
- **Low-code:** visual building with optional code for the hard parts.
- **Orchestration:** coordinating several steps or services in order.

## Common Mistakes and Limitations

- **Treating it as a full application backend.** Complex product logic is easier to test and version in ordinary code.
- **No error handling.** Failed API calls and rate limits will happen.
- **Trusting model output blindly.** Validate AI output before it triggers an action such as sending money or email.
- **Workflow sprawl.** Dozens of undocumented workflows become hard to maintain; name nodes clearly and keep notes.
- **Sensitive data.** Be deliberate about what you send to external model providers.

## Related Topics

- [Dify](/topics/ai-frameworks/dify)
- [Flowise](/topics/ai-frameworks/flowise)
- [Model Context Protocol (MCP)](/topics/ai-frameworks/mcp)
- [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks)

## Summary

n8n lets you automate multi-step tasks, including AI steps, by connecting nodes on a canvas. It excels at glue work between services and quick prototypes. For user-facing products with intricate logic, regular code is usually the better home.
