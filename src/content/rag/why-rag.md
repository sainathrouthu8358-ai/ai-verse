---
description: The knowledge, freshness, privacy and trust problems that make plain LLMs unreliable for company questions, and how RAG addresses each one.
difficulty: beginner
keywords: why RAG, hallucination, knowledge cutoff, stale knowledge, private data, citations, fine-tuning, context window
related: rag/introduction-to-rag, rag/how-rag-works, rag/rag-vs-fine-tuning, large-language-models/context-window
---

## Introduction

LLMs are impressive, yet if you deploy one as a company help-center bot with no extra help, it fails in predictable ways: it does not know your return policy, it quotes last year's prices, and sometimes it makes up an answer that sounds perfect. RAG exists because these problems are structural, not bugs you can prompt away.

## Simple Definition

> **RAG is needed because a model's built-in knowledge is frozen, public and unverifiable, while real applications need knowledge that is current, private and traceable.**

## Why Is It Important?

Understanding the problems tells you when RAG is the right tool.

| Problem | What goes wrong | How RAG helps |
|---|---|---|
| **Knowledge gap** | The model never saw your internal docs | Retrieve them at question time |
| **Stale knowledge** | Training stopped at a **knowledge cutoff** date | Update the documents; answers follow |
| **Hallucination** | The model invents plausible but false details | Supplies real text to answer from |
| **No sources** | You cannot tell where a claim came from | Retrieved chunks double as citations |
| **Privacy and access** | You cannot bake private data into a shared model | Keep data in your store, apply permissions at retrieval |
| **Cost of change** | Retraining for every doc edit is impractical | Re-index only what changed |

## How Does It Work?

```flow
title: Without vs with RAG
Without RAG: Question -> LLM guesses from memory -> Confident, maybe wrong answer
With RAG: Question -> Search your documents -> LLM reads the passages -> Answer with sources
```

```mermaid
%% title: Without RAG vs with RAG
flowchart LR
    subgraph WO["WITHOUT RAG"]
        direction TB
        Q1(["Question"]):::client --> M1["LLM answers<br/>from memory only"]:::ai
        M1 --> A1(["Confident answer<br/>maybe outdated or wrong"]):::fail
    end
    subgraph WI["WITH RAG"]
        direction TB
        Q2(["Question"]):::client --> R["Search your documents"]:::service
        KB[("Your knowledge base")]:::store -- "relevant passages" --> R
        R --> M2["LLM reads the passages<br/>and answers from them"]:::ai
        M2 --> A2(["Answer with sources"]):::ok
    end
    WO ~~~ WI
```

The model's skill (reading, reasoning, writing) is kept; its weak spot (facts it cannot know) is handed to a search step you control.

### Why not just paste everything into the prompt?

Modern **context windows** (the amount of text a model can read at once) are large, but they are not a replacement:

- A real knowledge base is often millions of words, far beyond any window.
- You pay for every token on every request.
- Models tend to miss details buried in very long inputs.
- Different users may be allowed to see different documents.

RAG sends only the few passages that matter. See [Context Window](/topics/large-language-models/context-window).

### Why not fine-tune instead?

Fine-tuning changes the model's weights, which is great for tone, format and specialised behavior, but poor for facts: it is slow to update, can still hallucinate, and cannot cite. Facts belong in retrieval; behavior belongs in fine-tuning. Compare them in [RAG vs Fine-Tuning](/topics/rag/rag-vs-fine-tuning).

## Real-World Examples

- **Policy change:** a shipping fee goes up on Monday. Edit one page, re-index it, and the bot is correct on Tuesday. A fine-tuned model would need another training run.
- **Docs assistant:** a library ships version 3. RAG over the new docs answers version 3 questions; the base model might describe version 1.
- **Support with citations:** the bot answers "Your warranty is 2 years" and links the warranty page so the customer (and your agent) can verify.

## Practical Applications

Choose RAG when you need: answers about private or frequently changing text, citations, per-user access control, or a quick way to improve accuracy without ML infrastructure. Choose something else when the task is pure reasoning, math, or live data (use tools and APIs), or when the knowledge is small enough to place directly in the prompt.

## Code Examples

A guard that shows the "freshness" benefit: the answer depends only on what the store contains. This TypeScript sketch refuses to answer when nothing relevant was retrieved.

```ts
type Hit = { text: string; score: number };

export function buildPrompt(question: string, hits: Hit[]): string | null {
  const relevant = hits.filter((h) => h.score > 0.35); // tune this threshold on your own data
  if (relevant.length === 0) return null; // let the caller reply "I could not find that"

  const context = relevant.map((h, i) => `[${i + 1}] ${h.text}`).join("\n");
  return `Answer ONLY from the numbered sources. Cite them like [1].
If the sources do not contain the answer, say so.

Sources:
${context}

Question: ${question}`;
}
```

The refusal path is the practical payoff: when the knowledge is missing, the app can say so instead of inventing something.

## Related Terminology

- **Knowledge cutoff:** the date after which the model's training data stops.
- **Hallucination:** fluent output that is not supported by facts.
- **Grounding:** constraining answers to supplied evidence.
- **Citation:** a pointer from a claim to its source passage.

## Common Mistakes and Limitations

- Believing RAG *eliminates* hallucination. It reduces it; bad retrieval or a weak prompt still produces errors.
- Using RAG for everything, including tasks that need a calculator or a live API.
- Indexing messy, outdated or duplicated documents; the bot is only as good as the corpus.
- Ignoring permissions, so a user can retrieve documents they should not see.

## Related Topics

- [Introduction to RAG](/topics/rag/introduction-to-rag)
- [How RAG Works](/topics/rag/how-rag-works)
- [RAG vs Fine-Tuning](/topics/rag/rag-vs-fine-tuning)
- [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information)

## Summary

Plain LLMs are frozen in time, blind to your private data, and cannot show their sources. RAG fixes this by fetching the right passages at question time, so answers can be current, specific and verifiable, at far lower cost than retraining.
