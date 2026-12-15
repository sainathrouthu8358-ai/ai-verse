---
description: Understand the difference between what an agent holds in its context window right now and what it stores for later, and how to design both kinds of memory.
difficulty: intermediate
keywords: short-term memory, long-term memory, context window, vector store, summarization, persistence, agent memory
related: ai-agents/agent-memory, ai-agents/how-ai-agents-work, ai-agents/ai-agent-architecture, ai-agents/task-execution
---

## Introduction

When you chat with a good support agent, it remembers that you said your order number was 1042 three messages ago. Next week, when you return, it may also remember that you prefer email over phone. These are two different kinds of remembering, and they are built in completely different ways.

A language model has no memory of its own. Every call starts blank. Everything an agent "remembers" is text that your code chose to put in front of the model, either from the current conversation (short-term) or from storage (long-term).

## Simple Definition

> **Short-term memory** is the text currently inside the model's context window: the conversation, tool results and working notes of the present task. **Long-term memory** is information saved outside the model, in a database or files, and loaded back in when it is relevant.

A web developer's analogy: short-term memory is like component state that vanishes on refresh; long-term memory is like the database or `localStorage` that survives.

## Why Is It Important?

- The context window is limited and costs money on every call, so you cannot keep everything in it forever.
- Without long-term memory, an agent repeats questions, forgets preferences and cannot learn from past tasks.
- Badly managed memory causes confident mistakes: stale facts, or irrelevant notes that distract the model.

## How Does It Work?

```mermaid
%% title: Short-term and long-term memory around one model call
flowchart TD
    U(["User message"]):::client --> AC["Agent code"]:::service
    AC -- "Search with current message" --> LT[("Long-term store:<br/>database or vectors")]:::store
    LT -- "Top few items" --> BP["Build prompt"]:::service
    CW["Context window<br/>(short-term messages)"]:::store -- "Recent messages" --> BP
    BP --> MO["Model"]:::ai
    MO --> AN(["Answer"]):::ok
    MO -- "Append reply" --> CW
    MO --> EX["Extract durable facts"]:::service
    EX -- "Save" --> LT
    CW -. "Too large: truncate or summarize" .-> CW
```

### Short-term memory

Each model call receives a list of messages. Your code appends each new user message, model reply and tool result to that list. This list is the short-term memory. When it grows too large you must shrink it:

- **Truncate:** drop the oldest messages. Simple, but you may lose something important.
- **Summarize:** ask a model to compress old turns into a short summary and keep the recent turns verbatim.
- **Clear tool output:** old bulky results, such as a 5,000-line log, can be replaced by a one-line note.

### Long-term memory

Long-term memory lives outside the model. Common forms:

| Type | What it stores | Typical storage | Example |
|---|---|---|---|
| Facts and preferences | Small structured records | SQL or key-value store | "Customer prefers email" |
| Episodic | Summaries of past tasks | Database or documents | "Last week we refunded order 977" |
| Semantic search | Text chunks as embeddings | Vector database | Past support tickets looked up by meaning |
| Files and notes | Documents the agent writes | Filesystem | A research agent's `notes.md` |

Writing to long-term memory is a decision. A simple pattern is to have the agent (or a separate cheap step) extract durable facts at the end of a task and save them. Reading is retrieval: search the store using the current message and insert only the top few results into the prompt. This is the same idea as [RAG](/topics/rag/introduction-to-rag), applied to the agent's own history.

## Real-World Examples

- **Support agent:** short-term holds the current complaint; long-term holds the customer's plan, past tickets and stated preferences.
- **Research agent:** short-term holds the pages being read; long-term holds a notes file so a multi-hour investigation survives a restart.
- **Coding agent:** short-term holds the files it is editing; long-term holds project conventions, such as "tests run with `pnpm test`".
- **Order-management assistant:** the order status itself should not be remembered at all; it should be fetched live from the system of record each time.

## Practical Applications

Keep a small, structured profile per user, plus a searchable store of past interactions. Always show users what is remembered and let them delete it. For anything that changes quickly (stock, order status, prices), prefer a tool call over a stored memory.

## Code Examples

A minimal memory layer: recent messages are kept in a list, and durable facts go into a store that is searched before each reply. The "store" here is an in-memory array so you can run it; in production it would be a database.

```ts
type Fact = { userId: string; text: string };
const facts: Fact[] = []; // stand-in for a real database

// Long-term: save a durable fact
function remember(userId: string, text: string) {
  facts.push({ userId, text });
}

// Long-term: naive keyword retrieval (real systems use embeddings)
function recall(userId: string, query: string, limit = 3): string[] {
  const words = query.toLowerCase().split(/\W+/);
  return facts
    .filter((f) => f.userId === userId)
    .filter((f) => words.some((w) => w.length > 3 && f.text.toLowerCase().includes(w)))
    .slice(0, limit)
    .map((f) => f.text);
}

// Short-term: keep only the last N messages
function trim<T>(messages: T[], keep = 20): T[] {
  return messages.slice(-keep);
}

remember("u1", "Prefers email contact over phone");
console.log(recall("u1", "How should we contact this customer by email?"));
```

Step by step: `remember` appends a fact tied to a user; `recall` returns only that user's matching facts, capped at three so the prompt stays small; `trim` implements the simplest short-term policy. Before each model call you would place the recalled facts in the system prompt and send `trim(messages)` as the conversation.

## Related Terminology

- **Context window:** the maximum amount of text a model can read in one call.
- **Embedding:** a list of numbers representing the meaning of text, used for similarity search.
- **Summarization memory:** replacing old turns with a summary.
- **Scratchpad:** temporary notes an agent writes during one task.

## Common Mistakes / Limitations

- **Storing everything.** Noise in memory leads to noise in answers.
- **No expiry.** Facts go stale; an old address or plan is worse than none.
- **Trusting memory blindly.** Retrieval can return a wrong or irrelevant item, and summaries can drop details.
- **Privacy.** Stored personal data needs consent, access control and a deletion path.
- **Memory poisoning.** If untrusted text is saved as a "fact", it can influence future runs. See [AI Agent Security](/topics/ai-agents/ai-agent-security).

## Related Topics

- [Agent Memory](/topics/ai-agents/agent-memory)
- [How AI Agents Work](/topics/ai-agents/how-ai-agents-work)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)
- [Task Execution](/topics/ai-agents/task-execution)

## Summary

Short-term memory is the context you send on each call; it is fast but limited and temporary. Long-term memory is stored outside the model and retrieved on demand. Good agents keep the first one small and tidy, save only durable facts to the second, and fetch fast-changing data live instead of remembering it.
