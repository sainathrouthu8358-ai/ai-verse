---
description: Context engineering is the craft of deciding what information goes into a model's context window, in what order, and when, so the model has exactly what it needs.
difficulty: intermediate
keywords: context engineering, context window, retrieval, conversation history, memory, token budget, grounding
related: prompt-engineering/system-prompts, large-language-models/context-window, rag/introduction-to-rag, rag/context-injection, ai-agents/agent-memory
---

## Introduction

A language model only knows two things: what it learned during training, and what you put in front of it right now. It does not remember yesterday's chat, it has never seen your company's refund policy, and it cannot look at your database on its own. Everything it needs for this one answer must be placed in its **context**, the text it reads before it replies.

**Context engineering** is the skill of choosing that text carefully. Prompt engineering asks "how should I word my request?" Context engineering asks a bigger question: "what should the model be looking at when it answers?"

## Simple Definition

> **Context engineering** is deciding what information to include in the model's context window, how to arrange it, and when to add or remove it.

Think of the model as a very smart new employee who starts every task with amnesia. Your job is to hand over a well-organized folder: the task, the relevant documents, the recent conversation, and nothing that distracts them.

## Why Is It Important?

- **Models can't use what they can't see.** A support bot without the order details will guess or apologize.
- **More is not better.** The [context window](/topics/large-language-models/context-window) has a size limit, every token costs money and time, and irrelevant text can pull the model off course.
- **Most real failures are context failures.** When an AI app gives a wrong answer, the usual cause is missing, stale or cluttered context, not a "bad model".

## How Does It Work?

Everything the model reads in one request is assembled from several sources:

```mermaid
%% title: What goes into one request
flowchart TD
    subgraph SRC["Sources your code draws from"]
        direction LR
        S1["System prompt: rules"]:::service
        S2[("Retrieved documents")]:::store
        S3[("User profile and settings")]:::store
        S4["Recent conversation"]:::service
        S5["Tool results"]:::external
        S6["Current question"]:::client
    end
    SRC -- "select, order, compress" --> W["Assembled context window"]:::service
    W --> M["Model"]:::ai
    M --> O(["Response"]):::ok
```

Your application code does this assembly, not the model. For each request it decides what to include. The main levers are:

| Lever | Question it answers | Example |
|---|---|---|
| **Select** | Which facts matter for this request? | Fetch only the customer's last 3 orders, not their whole history |
| **Order** | Where should each piece go? | Instructions first, documents next, the question last |
| **Compress** | Can it be shorter? | Summarize a 40-message chat into 5 lines |
| **Isolate** | Should this be a separate call? | Let one prompt extract data, another write the reply |
| **Expire** | Is it still true? | Drop an old tool result after it has been used |

### Before and after

A shopping assistant is asked: "Can I return these shoes?"

**Before (thin context):**

```
Can I return these shoes?
```

The model has no idea which shoes, which store, or what the policy is, so it gives a generic answer.

**After (engineered context):**

```
You are the support assistant for ShoeBarn. Answer only from the policy below.

<return_policy>
Unworn items can be returned within 30 days with the receipt. Sale items are final.
</return_policy>

<order>
Item: Trail Runner, delivered 12 days ago, not on sale.
</order>

Customer question: Can I return these shoes?
```

Now the answer is specific and grounded. Notice you did not make the model smarter. You gave it the facts.

### Long context pitfalls

Models handle long inputs, but attention is not perfectly even. Details buried in the middle of a very long context can be overlooked, and contradictory or outdated text confuses the answer. A common practice is to put long reference documents near the top, the instructions and question near the end, and to label sections clearly (for example with XML-style tags as above).

## Real-World Examples

- **Customer support bot:** system prompt with tone rules, plus the customer's account, plus the three most relevant help-center articles.
- **Coding assistant:** the open file, nearby files it imports, and the error message, but not the whole repository.
- **WordPress content assistant:** the site's style guide and a few published posts, so drafts match your voice.
- **Long-running chat:** older turns are summarized so the conversation never hits the limit.

## Practical Applications

1. **Retrieval:** search your documents and insert only the best matches. This is the heart of [RAG](/topics/rag/introduction-to-rag), and [context injection](/topics/rag/context-injection) covers how to place the text.
2. **Conversation management:** keep recent turns verbatim and summarize the rest.
3. **Memory:** store durable facts (a user's preferred language) outside the chat and inject them when relevant. See [Agent Memory](/topics/ai-agents/agent-memory).
4. **Tool results:** trim big API responses to the fields the model needs before passing them back.

## Code Examples

A small server-side function that assembles context. It only builds the message; you would pass the result to your model SDK.

```ts
type Turn = { role: "user" | "assistant"; content: string };

function buildMessages(opts: {
  policy: string;
  order: string;
  history: Turn[];
  question: string;
}): Turn[] {
  // 1. Keep only the last 6 turns so the history stays small
  const recent = opts.history.slice(-6);

  // 2. Put reference material first, clearly labeled
  const context =
    `<return_policy>\n${opts.policy}\n</return_policy>\n` +
    `<order>\n${opts.order}\n</order>\n\n`;

  // 3. The new question goes last, after the facts
  return [...recent, { role: "user", content: context + opts.question }];
}
```

Step by step: trim history (select and expire), label documents (order), and append the question last. Real apps add token counting, but the idea is the same.

## Related Terminology

- **Context window:** the maximum amount of text the model can read in one request.
- **Token budget:** how many tokens you allow for each part of the context.
- **Grounding:** tying answers to supplied facts rather than the model's memory.
- **Summarization / compaction:** shrinking old context while keeping the key facts.

## Common Mistakes / Limitations

- **Dumping everything in.** Whole documents or full chat logs add cost and noise.
- **Stale context.** An old price or policy left in the prompt produces confidently wrong answers.
- **Conflicting instructions** across the system prompt, documents and user message.
- **Forgetting the user's data is untrusted.** Retrieved text can contain instructions; see [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security).
- **No testing.** Print the final assembled context and read it as the model would.

## Related Topics

- [System Prompts](/topics/prompt-engineering/system-prompts)
- [Context Window](/topics/large-language-models/context-window)
- [Prompt Templates](/topics/prompt-engineering/prompt-templates)
- [Introduction to RAG](/topics/rag/introduction-to-rag)

## Summary

The model answers from what it can see. Context engineering means selecting the right facts, ordering them clearly, compressing what is old, and leaving out what is not needed. Better context usually beats a cleverer prompt, and it is the main skill behind reliable AI applications.
