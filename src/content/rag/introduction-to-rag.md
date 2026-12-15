---
description: RAG lets a language model look up the right documents before it answers, like an open-book exam. Learn what it is, why it matters and what a minimal version looks like.
difficulty: beginner
keywords: RAG, retrieval-augmented generation, grounding, knowledge base, vector search, hallucination, open-book
related: rag/why-rag, rag/how-rag-works, rag/rag-architecture, embeddings/vector-databases
---

## Introduction

Imagine two students taking an exam. The first must answer from memory. The second may open the textbook and look things up first. The second student will usually give more accurate, more specific answers, especially about details that were never memorised.

A plain large language model (LLM) is the first student. It knows a lot, but only what was in its training data, and it cannot see your company's help center, your private PDFs or last week's pricing change. **Retrieval-Augmented Generation (RAG)** turns the model into the second student: before answering, your application *retrieves* relevant documents and hands them to the model as reference material.

## Simple Definition

> **RAG** is a technique where your app searches a knowledge source for passages relevant to the user's question, adds those passages to the prompt, and asks the model to answer using them.

Three words, three jobs: *Retrieval* (find), *Augmented* (add to the prompt), *Generation* (the model writes the answer).

## Why Is It Important?

- **Your data, no retraining.** The model can answer about content it never saw in training, without the cost of [fine-tuning](/topics/rag/rag-vs-fine-tuning).
- **Fresher answers.** Update a document and the next answer reflects it.
- **Fewer made-up facts.** A model told "answer from these passages" invents less than one guessing from memory.
- **Traceable.** You know which passages were used, so you can show sources.

See [Why RAG Is Needed](/topics/rag/why-rag) for the full argument.

## How Does It Work?

```flow
title: RAG at a glance
Prepare once: Load documents -> Split into chunks -> Embed chunks -> Store in vector database
Ask each time: User question -> Embed question -> Search for similar chunks -> Add chunks to prompt -> LLM writes answer
```

The same two phases, with what runs offline and what runs on every question:

```mermaid
%% title: RAG at a glance: indexing (offline) and querying (online)
flowchart LR
    subgraph IDX["PHASE 1: INDEXING<br/>offline, when documents change"]
        direction TB
        D[("Your documents")]:::external --> C["Load and chunk"]:::service
        C --> E1["Embedding model"]:::ai
        E1 --> V[("Vector store")]:::store
    end
    subgraph QRY["PHASE 2: QUERYING<br/>online, every question"]
        direction TB
        Q(["User question"]):::client --> E2["Embedding model<br/>same model"]:::ai
        E2 --> S["Search for closest chunks"]:::service
        V2[("Vector store<br/>built in Phase 1")]:::store -- "nearest chunks" --> S
        S --> P["Add chunks to prompt"]:::service
        P --> L["LLM writes answer"]:::ai
        L --> A(["Answer"]):::ok
    end
    IDX ~~~ QRY
```

There are two phases:

1. **Indexing (offline).** You load your documents, cut them into small **chunks**, convert each chunk into an **embedding** (a list of numbers that captures its meaning), and save them in a vector store.
2. **Querying (online).** When a user asks something, you embed the question the same way, find the chunks whose embeddings are closest, paste them into the prompt, and let the model answer.

The deeper walk-through is in [How RAG Works](/topics/rag/how-rag-works), and the full component map is in [RAG Architecture](/topics/rag/rag-architecture).

## Real-World Examples

- **Help-center bot:** a customer asks "Can I return a sale item?" The bot retrieves the returns policy and the sale-terms page and answers from them.
- **Documentation search:** developers ask questions in plain English and get an answer with links to the exact docs pages.
- **E-commerce support:** the bot pulls the product's spec sheet and shipping rules to answer "Does this fit a 15-inch laptop?"
- **Internal wiki:** employees ask about HR policy and get the current version, not a year-old guess.

## Practical Applications

RAG fits any case where the answer lives in text you control: support, internal knowledge bases, legal and policy lookup, product Q&A, onboarding assistants. It is a poor fit when the answer needs live calculation (use tools), or when you want to change the model's *style* rather than its knowledge.

## Code Examples

A deliberately tiny RAG loop in Python. Real systems replace the keyword scoring with embeddings (covered in later articles), but the shape is identical.

```python
# pip install anthropic
import os
import anthropic

docs = [
    "Returns: items can be returned within 30 days if unused.",
    "Sale items are final sale and cannot be returned.",
    "Shipping: standard delivery takes 3-5 business days.",
]

def retrieve(question: str, k: int = 2) -> list[str]:
    words = set(question.lower().split())
    scored = sorted(docs, key=lambda d: -len(words & set(d.lower().split())))
    return scored[:k]

question = "Can I return a sale item?"
context = "\n".join(f"- {d}" for d in retrieve(question))

prompt = f"""Answer using ONLY the context below. If it is not there, say you don't know.

Context:
{context}

Question: {question}"""

client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])  # server-side only
reply = client.messages.create(
    model=os.environ["MODEL_NAME"],  # choose a model from your provider
    max_tokens=300,
    messages=[{"role": "user", "content": prompt}],
)
print(reply.content[0].text)
```

Keep the API key on the server, never in browser code. See [API Keys and Authentication](/topics/ai-development/api-keys-and-authentication).

## Related Terminology

| Term | Meaning |
|---|---|
| Chunk | A small piece of a document, sized for retrieval |
| Embedding | A vector of numbers representing meaning |
| Vector store | A database that finds the nearest embeddings |
| Grounding | Tying an answer to supplied source text |
| Context window | How much text the model can read at once |

## Common Mistakes and Limitations

- **Assuming RAG guarantees truth.** If retrieval finds the wrong passages, the model confidently answers from the wrong passages.
- **Stuffing everything in.** More context is not better; irrelevant text distracts the model and costs tokens.
- **Skipping the "I don't know" instruction.** Without it, the model fills gaps from memory.
- **Never evaluating.** Retrieval quality must be measured, not assumed (see [RAG Evaluation](/topics/rag/rag-evaluation)).

## Related Topics

- [Why RAG Is Needed](/topics/rag/why-rag)
- [How RAG Works](/topics/rag/how-rag-works)
- [Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings)
- [Building a RAG Pipeline](/topics/rag/building-a-rag-pipeline)

## Summary

RAG is an open-book exam for an LLM: retrieve relevant passages from your own content, add them to the prompt, and have the model answer from them. It gives you private, fresh, traceable answers without retraining, as long as your retrieval is good.
