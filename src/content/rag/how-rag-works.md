---
description: Follow one question through the retrieve, augment, generate loop, with the indexing step that makes it possible, a worked example and runnable code.
difficulty: beginner
keywords: how RAG works, retrieve, augment, generate, indexing, query embedding, top-k, prompt, grounded answer
related: rag/introduction-to-rag, rag/rag-architecture, rag/retrieving-relevant-information, rag/context-injection
---

## Introduction

RAG sounds complicated, but at runtime it is a three-step loop: **retrieve** relevant passages, **augment** the prompt with them, and **generate** an answer. Everything else exists to make the first step work well. This article follows a single customer question from start to finish.

## Simple Definition

> **RAG works by turning the question into a search, pasting the best search results into the prompt, and letting the model write an answer from them.**

## Why Is It Important?

Knowing the loop lets you debug. When an answer is wrong, you can ask which stage failed: did retrieval miss the right passage, did the prompt bury it, or did the model ignore it? Most RAG problems are retrieval problems, not model problems.

## How Does It Work?

First, a one-time preparation (indexing) so there is something to search.

```flow
title: Stage 0: Indexing (done ahead of time)
Documents -> Parse to text -> Chunk -> Embed each chunk -> Vector store (+ metadata)
```

Then, for every question:

```flow
title: The three-stage loop
1. Retrieve: Embed question -> Find top-k similar chunks
2. Augment: Build prompt = instructions + chunks + question
3. Generate: LLM answers from the chunks -> Return answer + sources
```

Putting both together, with the case where nothing relevant is found:

```mermaid
%% title: RAG at question time: retrieve, augment, generate
flowchart TD
    subgraph IDX["INDEXING (offline, done ahead of time)"]
        direction LR
        DOC[("Documents")]:::external --> PR["Parse, chunk, embed"]:::service --> VS[("Vector store<br/>chunks + metadata")]:::store
    end
    subgraph ONL["QUESTION TIME (online)"]
        direction TB
        Q(["User question"]):::client --> R1["Stage 1: Retrieve<br/>embed question, find top-k"]:::service
        R1 --> F{"Relevant chunks found?"}
        F -- "Yes" --> R2["Stage 2: Augment<br/>instructions + chunks + question"]:::service
        R2 --> R3["Stage 3: Generate<br/>LLM answers from the chunks"]:::ai
        R3 --> ANS(["Answer + sources"]):::ok
        F -- "No" --> IDK(["I don't know<br/>based on the documents"]):::fail
    end
    VS -- "nearest chunks" --> R1
```

### Stage 1: Retrieve

The question is converted into an embedding using the *same* model used for the chunks. The vector store returns the **top-k** nearest chunks (k is a small number like 3 to 8). Nearby vectors mean similar meaning, so "Can I send back a sale item?" matches a chunk titled "Returns policy" even though the words differ. See [Vector Search](/topics/embeddings/vector-search).

### Stage 2: Augment

You assemble a prompt: instructions ("answer only from the sources"), the retrieved chunks (labelled so they can be cited), and the question. This is detailed in [Context Injection](/topics/rag/context-injection).

### Stage 3: Generate

The LLM reads the prompt and writes an answer. Because the evidence is right there, it can quote and cite rather than guess. See [Response Generation](/topics/rag/response-generation).

## Real-World Examples

**Question:** "How long does standard shipping take to Canada?"

| Step | What happens |
|---|---|
| Embed | Question becomes a vector |
| Retrieve | Top 3 chunks: "International shipping times", "Customs and duties", "Standard delivery" |
| Augment | The three chunks plus instructions are placed in the prompt |
| Generate | "Standard shipping to Canada takes 7 to 10 business days [1]." |

A docs-search bot works identically: retrieve the three most relevant API pages, then summarise them.

## Practical Applications

Any Q&A over text. The same loop supports chat (carry the conversation history into the retrieval query), summarisation of a specific document set, and "find me the policy that applies to..." lookups.

## Code Examples

A runnable end-to-end loop using in-memory embeddings (no database), with a local embedding library and an LLM call.

```python
# pip install sentence-transformers numpy anthropic
import os
import numpy as np
from sentence_transformers import SentenceTransformer
import anthropic

chunks = [
    "Standard shipping to Canada takes 7-10 business days.",
    "Returns are accepted within 30 days of delivery.",
    "Gift cards never expire and cannot be refunded.",
]

embedder = SentenceTransformer("all-MiniLM-L6-v2")
chunk_vecs = embedder.encode(chunks, normalize_embeddings=True)   # indexing

def retrieve(question: str, k: int = 2):
    q = embedder.encode([question], normalize_embeddings=True)[0]
    scores = chunk_vecs @ q                      # cosine similarity (vectors are unit length)
    top = np.argsort(-scores)[:k]
    return [chunks[i] for i in top]

question = "How many days does delivery to Canada take?"
sources = retrieve(question)                      # 1. retrieve

context = "\n".join(f"[{i+1}] {s}" for i, s in enumerate(sources))
prompt = (                                        # 2. augment
    "Answer only from the sources and cite like [1]. "
    "If unsure, say you don't know.\n\n"
    f"Sources:\n{context}\n\nQuestion: {question}"
)

client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
reply = client.messages.create(                   # 3. generate
    model=os.environ["MODEL_NAME"],
    max_tokens=300,
    messages=[{"role": "user", "content": prompt}],
)
print(reply.content[0].text)
```

## Related Terminology

| Term | Meaning |
|---|---|
| Top-k | The number of chunks retrieved per query |
| Query embedding | The question converted into a vector |
| Similarity score | How close a chunk is to the query |
| Prompt template | The fixed wording that wraps context and question |
| Source attribution | Showing which chunks supported the answer |

## Common Mistakes and Limitations

- **Using different embedding models** for indexing and querying. Vectors from different models are not comparable.
- **Top-k too low or too high.** Too low misses evidence; too high adds noise and cost.
- **Follow-up questions.** "What about for gift cards?" means nothing alone; rewrite it using chat history before retrieving.
- **Trusting similarity blindly.** The nearest chunk is not always a relevant chunk; set a minimum score.

## Related Topics

- [Introduction to RAG](/topics/rag/introduction-to-rag)
- [RAG Architecture](/topics/rag/rag-architecture)
- [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information)
- [Generating Embeddings](/topics/rag/generating-embeddings)

## Summary

RAG is retrieve, augment, generate. A one-time indexing step prepares searchable chunks; at question time you search, build a prompt around the best chunks, and let the model answer from them. When results are poor, check retrieval first.
