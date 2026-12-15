---
description: How AI agents remember things beyond one prompt - context, summaries, files and databases - and the trade-offs of each approach.
difficulty: intermediate
keywords: agent memory, context window, summarization, vector memory, persistent memory, state, scratchpad
related: ai-agents/short-and-long-term-memory, ai-agents/ai-agent-architecture, large-language-models/context-window, rag/introduction-to-rag
---

## Introduction

An LLM has no memory of its own. Every API call starts blank; it "remembers" only what you put in the request. So when a support agent greets you with "welcome back, how did the laptop repair go?", someone wrote code to save and re-supply that information. That code is **agent memory**.

## Simple Definition

> **Agent memory** is any mechanism that stores information so an agent can use it later: within one task, across a conversation, or across weeks.

Analogy: the model is a brilliant person with amnesia who wakes up every second. Memory is the notebook you hand them each time.

## Why Is It Important?

- **Coherence.** Within a task, the agent must remember what it already tried.
- **Personalization.** Across sessions, it can recall preferences (aisle seat, vegetarian).
- **Efficiency.** Don't ask the user the same question twice.
- **Long tasks.** A coding agent working for an hour produces far more text than fits in one prompt.

## How Does It Work?

```mermaid
%% title: Memory in an agent: what is read and written each step
flowchart TD
    N(["New message"]):::client --> LD["Load relevant memory"]:::service
    MEM[("Memory: history, notes,<br/>key-value store, vectors")]:::store -- "Matching items" --> LD
    LD --> BP["Build prompt"]:::service
    BP --> MO["Model"]:::ai
    MO --> OUT(["Action or answer"]):::ok
    MO --> DS{"Worth saving?"}
    DS -- "Yes: durable fact" --> WR["Write to memory"]:::service
    WR --> MEM
    DS -- "No" --> SK(["Discard"]):::neutral
```

Common approaches:

| Approach | What it is | Good for | Weakness |
|---|---|---|---|
| **Context only** | Keep the full message history in the prompt | Short tasks | Limited by the [context window](/topics/large-language-models/context-window); cost grows |
| **Trimming / sliding window** | Keep only the last N messages | Simple chat | Forgets early facts |
| **Summarization** | Ask the model to compress old messages | Long conversations | Summaries lose detail |
| **Scratchpad / notes file** | Agent writes notes to a file or field and rereads them | Long tasks, coding | Needs discipline in what to write |
| **Key-value store / database** | Store facts such as `user.diet = vegetarian` | Preferences, profiles | You must design the schema |
| **Vector memory** | Embed memories and retrieve similar ones | Large, fuzzy memory | Retrieval can miss or return noise |

Vector memory is essentially [RAG](/topics/rag/introduction-to-rag) over the agent's own past. The split between memory that lives in the prompt and memory stored outside is explored in [Short-Term and Long-Term Memory](/topics/ai-agents/short-and-long-term-memory).

## Real-World Examples

- **Support agent:** remembers the ticket history so the customer need not repeat their problem.
- **Travel agent:** stores "prefers morning flights, budget 800 euros" and applies it next time.
- **Coding agent:** keeps a project notes file listing conventions and what has already been tried.
- **Order assistant:** remembers the delivery address you confirmed earlier in the chat.

## Practical Applications

Start simple: keep the history, trim when it gets long, and store a few explicit facts in your own database. Let the user view and delete what is remembered. Only add vector search when you have a lot of memory that exact lookup cannot handle.

## Code Examples

A tiny persistent memory for user preferences, injected into the system prompt (Python):

```python
import json, pathlib

MEM_FILE = pathlib.Path("memory.json")

def load_memory(user_id: str) -> dict:
    data = json.loads(MEM_FILE.read_text()) if MEM_FILE.exists() else {}
    return data.get(user_id, {})

def save_fact(user_id: str, key: str, value: str):
    data = json.loads(MEM_FILE.read_text()) if MEM_FILE.exists() else {}
    data.setdefault(user_id, {})[key] = value
    MEM_FILE.write_text(json.dumps(data, indent=2))

def build_system_prompt(user_id: str) -> str:
    facts = load_memory(user_id)
    notes = "\n".join(f"- {k}: {v}" for k, v in facts.items()) or "- (none)"
    return f"You are a travel assistant.\nKnown about this user:\n{notes}"

save_fact("u42", "seat", "aisle")
print(build_system_prompt("u42"))
```

Step by step: facts live in a JSON file (use a real database in production); `build_system_prompt` reads them and writes them into the prompt on every call, which is how the "amnesiac" model gets its notebook. You could also expose `save_fact` as a [tool](/topics/ai-agents/tool-calling) so the agent decides what to remember.

## Related Terminology

- **Context window:** the maximum text the model can read in one call.
- **Summarization memory:** compressed history.
- **Episodic memory:** records of past events or interactions.
- **Semantic memory:** general facts, such as user preferences.

## Common Mistakes and Limitations

- **Remembering everything.** Noise crowds out signal and raises cost.
- **Stale or wrong memories.** An outdated address is worse than none. Allow updates and expiry.
- **Privacy.** Stored personal data needs consent, access control and deletion.
- **Memory poisoning.** Text from a web page or email saved as "fact" can carry malicious instructions.
- **Trusting summaries.** Compression silently drops details; keep critical facts in structured fields.

## Related Topics

- [Short-Term and Long-Term Memory](/topics/ai-agents/short-and-long-term-memory)
- [AI Agent Architecture](/topics/ai-agents/ai-agent-architecture)
- [Context Window](/topics/large-language-models/context-window)
- [Introduction to RAG](/topics/rag/introduction-to-rag)

## Summary

Models forget everything between calls, so agent memory is your code deciding what to save, summarize and reload. Begin with trimmed history plus a few stored facts, add summaries or vector search as needs grow, and treat memory as data that can be wrong, private and attackable.
