---
description: Build a complete RAG pipeline in Python, from loading documents to chunking, embedding, storing in ChromaDB, retrieving and generating a cited answer.
difficulty: intermediate
keywords: build RAG, RAG pipeline, python, chromadb, embeddings, ingestion, indexing, query, end-to-end
related: rag/rag-architecture, rag/document-chunking, rag/generating-embeddings, rag/storing-vectors, rag/retrieving-relevant-information, rag/response-generation, embeddings/chromadb
---

## Introduction

You have met the parts of RAG one by one. Now we assemble them into a small but real pipeline you can run on your laptop. It has two phases: an **ingestion** phase you run when documents change, and a **query** phase you run for every question. The whole thing fits in about 80 lines of Python.

## Simple Definition

> A **RAG pipeline** is code that loads documents, splits them into chunks, stores their embeddings, and at question time retrieves the best chunks and asks an LLM to answer from them.

## Why Is It Important?

Reading about RAG is easy to nod along to; building it exposes the real decisions (chunk size, k, prompts). A minimal pipeline also becomes the baseline you improve, measure and compare against.

## How Does It Work?

```flow
title: Two phases
Ingest: Load files -> Chunk -> Embed -> Store in ChromaDB
Query: Question -> Embed -> Retrieve top-k -> Build prompt -> LLM -> Answer + sources
```

| Step | Function below | Related article |
|---|---|---|
| Load | `load_texts` | [Document Loading and Parsing](/topics/rag/document-loading-and-parsing) |
| Chunk | `chunk` | [Document Chunking](/topics/rag/document-chunking) |
| Embed | `embed` | [Generating Embeddings](/topics/rag/generating-embeddings) |
| Store | `ingest` | [Storing Vectors](/topics/rag/storing-vectors) |
| Retrieve | `retrieve` | [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information) |
| Generate | `answer` | [Response Generation](/topics/rag/response-generation) |

The same two phases as a sequence, matching the functions in the code below:

```mermaid
%% title: Ingest script and query: who calls whom
%%{init: {"sequence": {"width": 130, "diagramMarginX": 10, "actorMargin": 30}}}%%
sequenceDiagram
    autonumber
    participant S as Script
    participant E as Embedder
    participant C as ChromaDB
    participant L as Claude
    Note over S,C: INDEXING (offline)
    loop each .md file
        S->>S: load_texts, chunk
        S->>E: embed(pieces)
        E-->>S: vectors
        S->>C: upsert with metadata
    end
    Note over S,L: RETRIEVAL + GENERATION (online)
    S->>E: embed([question])
    E-->>S: query vector
    S->>C: query(n_results=k)
    C-->>S: top-k chunks
    S->>L: sources + question
    L-->>S: answer with [n]
```

## Real-World Examples

- A freelancer indexes a client's WordPress export so the client can ask "where do we describe shipping?".
- A team indexes its Markdown handbook and answers onboarding questions.
- A developer indexes API docs for a private "ask the docs" tool.

## Practical Applications

Use this skeleton as a starting point for docs search, FAQ bots, and internal assistants. Swap pieces freely: a different vector store, loader, or LLM changes only one function.

## Code Examples

Install: `pip install chromadb openai anthropic`. Set `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` as environment variables (never in client code).

```python
from pathlib import Path
import chromadb
from openai import OpenAI
import anthropic

oai = OpenAI()
claude = anthropic.Anthropic()
db = chromadb.PersistentClient(path="./rag_db")
col = db.get_or_create_collection("docs", metadata={"hnsw:space": "cosine"})

# 1. LOAD: read every .md file in ./docs as plain text
def load_texts(folder: str) -> dict[str, str]:
    return {p.name: p.read_text(encoding="utf-8") for p in Path(folder).glob("*.md")}

# 2. CHUNK: fixed-size windows with overlap so sentences are not cut off cleanly
def chunk(text: str, size: int = 800, overlap: int = 100) -> list[str]:
    step = size - overlap
    return [text[i:i + size] for i in range(0, max(len(text) - overlap, 1), step)]

# 3. EMBED: one API call can embed many strings
def embed(texts: list[str]) -> list[list[float]]:
    resp = oai.embeddings.create(model="text-embedding-3-small", input=texts)
    return [d.embedding for d in resp.data]

# 4. STORE: run when documents change
def ingest(folder: str) -> None:
    for name, text in load_texts(folder).items():
        pieces = chunk(text)
        col.upsert(
            ids=[f"{name}-{i}" for i in range(len(pieces))],
            documents=pieces,
            embeddings=embed(pieces),
            metadatas=[{"source": name, "chunk": i} for i in range(len(pieces))],
        )

# 5. RETRIEVE
def retrieve(question: str, k: int = 4) -> list[dict]:
    r = col.query(query_embeddings=embed([question]), n_results=k)
    return [
        {"text": d, "meta": m}
        for d, m in zip(r["documents"][0], r["metadatas"][0])
    ]

# 6. GENERATE
def answer(question: str) -> str:
    hits = retrieve(question)
    sources = "\n".join(
        f'<source id="{i}" name="{h["meta"]["source"]}">\n{h["text"]}\n</source>'
        for i, h in enumerate(hits, 1)
    )
    msg = claude.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=500,
        temperature=0.2,
        system=(
            "Answer using ONLY the sources. Cite them like [1]. "
            "If they do not contain the answer, say: I don't know based on the documents."
        ),
        messages=[{"role": "user", "content": f"<sources>\n{sources}\n</sources>\n\nQuestion: {question}"}],
    )
    return msg.content[0].text

if __name__ == "__main__":
    ingest("./docs")
    print(answer("What is our refund policy?"))
```

Step by step:

1. `load_texts` reads Markdown files into a dictionary of name to text.
2. `chunk` slices text into 800-character windows that overlap by 100, so a fact on a boundary still appears whole in one chunk.
3. `embed` converts strings to vectors; batching keeps API calls few.
4. `ingest` uses `upsert` so re-running updates existing chunks instead of duplicating them. Metadata records where each chunk came from.
5. `retrieve` embeds the question with the **same** model and asks Chroma for the 4 nearest chunks.
6. `answer` labels the chunks, tells the model to stay inside them, and returns the reply.

Try it: put a few Markdown files in `./docs`, run the script, then ask something the files cover and something they do not. The second should produce the "I don't know" line.

## Related Terminology

- **Ingestion:** the offline loading, chunking, embedding and storing phase.
- **Upsert:** insert, or update if the id already exists.
- **Overlap:** characters shared between neighbouring chunks.
- **Persistent client:** a Chroma client that saves to disk.
- **Baseline:** the simple version you measure improvements against.

## Common Mistakes

- Re-embedding everything on every run; use stable ids and only update changed files.
- Different embedding models for ingestion and querying.
- Chunking by raw characters only; prefer paragraph or heading boundaries when possible (see [Document Chunking](/topics/rag/document-chunking)).
- Skipping evaluation: always keep a list of test questions and check them after each change.
- Putting API keys in front-end code.

## Related Topics

[RAG Architecture](/topics/rag/rag-architecture), [Advanced RAG Techniques](/topics/rag/advanced-rag-techniques), [RAG Evaluation](/topics/rag/rag-evaluation), [Building a Knowledge Base Chatbot](/topics/rag/building-a-knowledge-base-chatbot).

## Summary

- A RAG pipeline has an offline ingestion phase and an online query phase.
- Load, chunk, embed and store once; embed, retrieve, build prompt and generate per question.
- Keep embedding models consistent and ids stable.
- Start simple, then measure and improve.
