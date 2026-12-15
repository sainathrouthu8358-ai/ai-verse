---
description: Learn what CopilotKit is, how it helps you add an in-app AI assistant to a React application, and when a simpler approach is a better choice.
difficulty: intermediate
keywords: CopilotKit, copilot, React, in-app AI, generative UI, frontend actions, agent UI
related: ai-frameworks/vercel-ai-sdk, ai-frameworks/langgraph, ai-agents/tool-calling, ai-development/streaming-responses
---

## Introduction

Most people first meet AI as a separate chat window. A growing pattern is the **in-app copilot**: an assistant that lives inside your product, can see what the user is looking at, and can click buttons or fill forms on their behalf. Think of a project-management app where you type "move all overdue tasks to next week" and the board updates.

Building this yourself means wiring together a chat UI, streaming, access to app state, and a way for the model to trigger actions in your frontend. **CopilotKit** is an open-source toolkit for React that packages those pieces.

## Simple Definition

> **CopilotKit** is a React-focused toolkit for embedding an AI assistant in your app, letting it read your app's state and trigger actions in your UI.

## Why Is It Important?

For a frontend developer, the hard part of an AI feature is rarely the model call. It is the product plumbing:

- Giving the model the right **context** (what page, what data, which user).
- Letting the model **act** (call a function in your UI, not just print text).
- Showing progress and results in a way that fits your design.

CopilotKit targets exactly that layer, which is why it suits developers who already think in components and hooks.

## How Does It Work?

```mermaid
%% title: In-app copilot loop
sequenceDiagram
    autonumber
    participant UI as Copilot UI
    participant RT as Runtime
    participant L as LLM
    Note over UI: User types in chat
    UI->>RT: Message, context
    RT->>L: Request, actions
    L-->>RT: Reply or action request
    RT-->>UI: Response
    UI->>UI: Run action, state changes
    Note over UI: User sees the result
```

The core ideas are:

- **Provider and UI components.** You wrap your app in a provider, then drop in a prebuilt chat sidebar, popup or textarea, or build your own interface.
- **Readable context.** You register pieces of app state (a list of tasks, the current document) so the model can see them.
- **Frontend actions.** You register functions the model may call, such as "add a task". This is the same idea as [Tool Calling](/topics/ai-agents/tool-calling), but the tool runs in the browser.
- **Runtime.** A backend endpoint sits between the UI and the model or agent, keeping API keys off the client.
- **Agent integration.** The toolkit can connect to agent frameworks, such as [LangGraph](/topics/ai-frameworks/langgraph), so the UI can display what a longer-running agent is doing.
- **Generative UI.** Instead of plain text, the assistant can render your own React components, such as a chart or a confirmation card.

Exact hook names and setup steps change between releases, so follow the official documentation rather than copying from memory.

## Real-World Examples

- A spreadsheet-style app where the user asks for a column to be summarised and the assistant edits cells.
- A CRM sidebar that drafts an email from the customer record currently on screen.
- A form-heavy admin panel where the assistant fills fields from a pasted paragraph.

## Practical Applications

A typical workflow for a new feature:

1. Decide which actions the assistant may take (start with two or three).
2. Expose the relevant state as readable context.
3. Register each action with a clear description and typed parameters.
4. Require user confirmation for anything destructive.
5. Test with realistic, messy requests.

## Related Terminology

| Term | Meaning |
|---|---|
| Copilot | An assistant embedded in an application that helps the user work within it |
| Generative UI | Interface elements chosen or filled in by the model at run time |
| Frontend action | A function in the browser that the model is allowed to trigger |
| Runtime | The server piece that talks to the model on behalf of the UI |

## Common Mistakes and Limitations

- **Giving too much context.** Sending the whole app state on every message is slow and costly. Expose only what is needed.
- **Too many actions.** Models pick tools less reliably as the list grows.
- **No confirmation step.** A model can misread a request; let users approve deletions or payments.
- **Choosing it for a simple chatbot.** If you only need streaming text in a page, a lighter library such as the [Vercel AI SDK](/topics/ai-frameworks/vercel-ai-sdk) may be enough.
- **React focus.** It is built around React; other frontends will find less support.

## Related Topics

- [Vercel AI SDK](/topics/ai-frameworks/vercel-ai-sdk)
- [LangGraph](/topics/ai-frameworks/langgraph)
- [Tool Calling](/topics/ai-agents/tool-calling)
- [Streaming AI Responses](/topics/ai-development/streaming-responses)

## Summary

CopilotKit helps React developers build assistants that understand and operate inside their app. Choose it when the assistant must see app state and trigger UI actions. Skip it when you only need a chat box or a single text-generation call.
