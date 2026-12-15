---
description: Learn what the Model Context Protocol (MCP) is, how hosts, clients and servers fit together, and how tools, resources and prompts are shared with AI apps.
difficulty: intermediate
keywords: MCP, Model Context Protocol, host, client, server, tools, resources, prompts, stdio, HTTP, JSON-RPC
related: ai-frameworks/a2a, ai-agents/tool-calling, ai-agents/function-calling, ai-frameworks/comparing-ai-frameworks
---

## Introduction

Suppose you want your AI app to read files, query a database and search an issue tracker. Without a standard, every app writes custom glue for every service. The **Model Context Protocol (MCP)** is an open standard that defines one common way for AI applications to connect to tools and data, so a connector written once can be used by many apps.

A useful comparison for a web developer: MCP is to AI tools roughly what a standard plug is to appliances.

## Simple Definition

> **MCP** is an open protocol that lets an AI application discover and use external tools, data and prompt templates exposed by separate programs called servers.

## Why Is It Important?

- **Less duplicated work.** One MCP server for a service can serve many different AI apps.
- **Discoverability.** The app asks a server what it offers instead of hard-coding it.
- **Separation of concerns.** The people who build a connector (a database, a file system) can be different from those who build the AI app.
- **Growing ecosystem.** Many developer tools and services publish MCP servers; check each one's documentation and trust level.

## How Does It Work?

There are three roles:

| Role | What it is |
|---|---|
| Host | The AI application the user interacts with, such as a chat app or code editor |
| Client | A component inside the host that keeps one connection to one server |
| Server | A program exposing capabilities, for example for files, a database or a web API |

```mermaid
%% title: MCP roles
flowchart TD
    U(["User"]):::client --> H["Host: AI application"]:::service
    H -- "decides when to use a tool" --> LLM["LLM"]:::ai
    subgraph HOST["Inside the host"]
        direction TB
        C1["MCP client 1"]:::service
        C2["MCP client 2"]:::service
    end
    H --- HOST
    C1 -- "JSON-RPC" --> S1["MCP server: files"]:::external
    C2 -- "JSON-RPC" --> S2["MCP server: database or API"]:::external
    S1 --> D1[("Your files")]:::store
    S2 --> D2[("Your database or API")]:::store
```

A server can offer three kinds of capability:

- **Tools.** Actions the model can request, such as "create issue". Conceptually the same as [Tool Calling](/topics/ai-agents/tool-calling), but standardised.
- **Resources.** Read-only data the app can load as context, such as a file or a record.
- **Prompts.** Reusable prompt templates the user can choose.

Messages use JSON-RPC (a simple request and response format built on JSON). The connection runs over a **transport**:

| Transport | Typical use |
|---|---|
| stdio | The host launches the server as a local subprocess and talks over standard input and output |
| HTTP-based | The server runs remotely and clients connect over the network, usually with authentication |

Flow of a session: the client connects, both sides agree on capabilities, the client lists the server's tools, the model chooses one, the host calls it (ideally after user approval), and the result is fed back to the model.

```mermaid
%% title: An MCP session step by step
sequenceDiagram
    autonumber
    participant H as Host and MCP client
    participant S as MCP server
    participant M as LLM
    H->>S: initialize (agree on capabilities)
    S-->>H: Server capabilities
    H->>S: List tools
    S-->>H: Tool names and schemas
    H->>M: User request plus tool list
    M-->>H: Request to call a tool
    Note over H: Ideally the user approves first
    H->>S: Call tool
    S-->>H: Tool result
    H->>M: Result added as context
    M-->>H: Final answer
```

## Code Examples

Official SDKs exist for several languages. The shape is conceptually like this; consult the SDK documentation for exact names, since they evolve:

```text
server = create MCP server("notes")
server.register_tool(
  name: "search_notes",
  description: "Find notes containing a keyword",
  input: { keyword: string },
  handler: (keyword) => list of matching notes
)
server.run(transport: stdio)
```

A host is then configured with a command that launches this server, and the tool appears to the model automatically.

## Real-World Examples

- A code editor assistant reading your repository and running a test command through a server.
- A chat app querying a company database through a read-only server.
- An assistant managing calendar events via a server that wraps a calendar API.

## Practical Applications

Wrap an internal API as an MCP server so any compatible assistant can use it; or install existing servers to give your assistant file or browser access.

## Related Terminology

- **Tool schema:** the description of a tool's name and inputs that the model reads.
- **Capability negotiation:** the opening exchange about what each side supports.
- **Function calling:** the model-level feature of requesting a function. See [Function Calling](/topics/ai-agents/function-calling).

## Common Mistakes and Limitations

- **Trusting servers blindly.** A server runs code and returns text the model will read; a malicious one can attempt prompt injection or misuse your data. Install only servers you trust.
- **Too much access.** Prefer read-only and narrowly scoped permissions.
- **Too many tools.** Large tool lists confuse models and use up context.
- **Skipping user approval** for actions with side effects.
- **Assuming it is an agent framework.** MCP connects tools; it does not plan or reason for you.

## Related Topics

- [Agent-to-Agent Protocol (A2A)](/topics/ai-frameworks/a2a)
- [Tool Calling](/topics/ai-agents/tool-calling)
- [Function Calling](/topics/ai-agents/function-calling)
- [Comparing AI Frameworks](/topics/ai-frameworks/comparing-ai-frameworks)

## Summary

MCP standardises how AI applications reach tools, data and prompts through clients and servers, over stdio or HTTP. Use it when you want reusable connectors across apps. Treat every server as code with access to your systems and grant only what is needed.
