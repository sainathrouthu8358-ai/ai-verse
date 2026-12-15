---
description: The components of a production RAG system, how data flows between them, and the design decisions at each layer from ingestion to answer.
difficulty: intermediate
keywords: RAG architecture, ingestion pipeline, query pipeline, vector store, reranker, orchestration, caching, access control
related: rag/how-rag-works, rag/document-loading-and-parsing, rag/storing-vectors, rag/building-a-rag-pipeline, rag/advanced-rag-techniques
---

## Introduction

A demo RAG script fits on one screen. A production system that serves a support team needs more: a way to keep documents in sync, permission checks, monitoring, and fallbacks. This article maps the moving parts so you can see where each later topic fits.

## Simple Definition

> **RAG architecture** is the set of components, and the data flowing between them, that together ingest your knowledge, find relevant pieces at question time, and produce grounded answers.

## Why Is It Important?

Quality problems hide in specific layers. With a clear map you can place a bug (bad parsing? weak chunking? no reranking?) instead of blindly tweaking prompts. It also lets you decide what to build, buy or skip.

## How Does It Work?

Production RAG is two pipelines sharing a vector store.

```mermaid
%% title: RAG architecture: indexing (offline) and retrieval (online)
flowchart LR
    subgraph IDX["PHASE 1: INDEXING<br/>offline, runs when documents change"]
        direction TB
        SRC[("Sources<br/>files, wiki, website, database")]:::external --> LD["Load and parse<br/>clean text + metadata"]:::service
        LD --> CH["Chunk<br/>overlapping pieces"]:::service
        CH --> EM1["Embedding model<br/>chunk to vector"]:::ai
        EM1 --> VS[("Vector database<br/>vectors, text, metadata")]:::store
    end
    subgraph RET["PHASE 2: RETRIEVAL AND GENERATION<br/>online, every question"]
        direction TB
        Q(["User question"]):::client --> RW["Auth and query rewrite"]:::service
        RW --> EM2["Embedding model<br/>question to vector"]:::ai
        EM2 --> SS["Similarity search<br/>top-k + metadata filters"]:::service
        VS2[("Vector database<br/>built in Phase 1")]:::store -- "nearest chunks" --> SS
        SS --> RK["Rerank (optional)"]:::service
        RK --> PB["Build prompt<br/>rules + chunks + question"]:::service
        PB --> LLM["LLM writes a grounded answer"]:::ai
        LLM --> ANS(["Answer with citations"]):::ok
        ANS --> LOG[("Logs + user feedback")]:::store
    end
    IDX ~~~ RET
```

### Component map

| Layer | Job | Covered in |
|---|---|---|
| Loaders and parsers | Turn PDFs, HTML, spreadsheets into clean text | [Document Loading and Parsing](/topics/rag/document-loading-and-parsing) |
| Chunker | Split text into retrievable pieces | [Document Chunking](/topics/rag/document-chunking) |
| Embedding model | Convert text to vectors | [Generating Embeddings](/topics/rag/generating-embeddings) |
| Vector store | Save vectors with metadata; search fast | [Storing Vectors](/topics/rag/storing-vectors) |
| Retriever | Query, filter, optionally hybrid search | [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information) |
| Reranker | Reorder candidates by true relevance | [Reranking](/topics/embeddings/reranking) |
| Prompt builder | Place sources and instructions | [Context Injection](/topics/rag/context-injection) |
| Generator | LLM writes the answer | [Response Generation](/topics/rag/response-generation) |
| Evaluation and logging | Measure and improve | [RAG Evaluation](/topics/rag/rag-evaluation) |

### Cross-cutting concerns

- **Sync.** When a source document changes or is deleted, its old chunks must be replaced or removed. Store a stable document ID and a content hash in metadata to detect changes.
- **Access control.** Attach permissions (team, role, tenant) as metadata and filter at retrieval time, not after generation.
- **Caching.** Cache embeddings for repeated queries and, where acceptable, whole answers for popular questions.
- **Observability.** Log the question, retrieved chunk IDs, scores, final prompt size and answer so failures can be replayed.
- **Latency budget.** Embedding and search are usually fast; the LLM call dominates. Stream the answer to keep the UI responsive.

## Real-World Examples

- **Company help center:** nightly ingestion from the CMS; each chunk tagged with product and language; the query pipeline filters by the user's product plan.
- **Docs search:** ingestion triggered by a git push; metadata holds the docs version so users only see their version.
- **E-commerce support:** product catalogue chunks refreshed hourly; order-status questions bypass RAG and call an order API instead.

## Practical Applications

Start small: one loader, one chunker, one embedding model, one vector store, one prompt. Add reranking, hybrid search and query rewriting only when evaluation shows retrieval is the bottleneck. See [Advanced RAG Techniques](/topics/rag/advanced-rag-techniques).

## Code Examples

Model the architecture as small interfaces so any component can be swapped. TypeScript sketch:

```ts
interface Chunk { id: string; text: string; metadata: Record<string, string> }

interface Embedder { embed(texts: string[]): Promise<number[][]> }
interface VectorStore {
  upsert(chunks: Chunk[], vectors: number[][]): Promise<void>;
  search(vector: number[], k: number, filter?: Record<string, string>): Promise<(Chunk & { score: number })[]>;
}
interface Generator { answer(prompt: string): Promise<string> }

export async function ask(
  question: string,
  deps: { embedder: Embedder; store: VectorStore; llm: Generator },
  userFilter: Record<string, string>,
) {
  const [qVec] = await deps.embedder.embed([question]);
  const hits = await deps.store.search(qVec, 5, userFilter); // permissions enforced here
  const context = hits.map((h, i) => `[${i + 1}] ${h.text}`).join("\n");
  const prompt = `Answer only from the sources and cite them.\n\n${context}\n\nQuestion: ${question}`;
  return { answer: await deps.llm.answer(prompt), sources: hits.map((h) => h.id) };
}
```

Run this on your server; the embedder and LLM implementations hold the API keys.

## Related Terminology

- **Ingestion:** getting source content into the index.
- **Upsert:** insert or update by ID.
- **Orchestration:** the code (or framework) that wires the steps together.
- **Re-indexing:** rebuilding vectors after changing the chunker or embedding model.

## Common Mistakes and Limitations

- Treating ingestion as a one-off script; content drifts and the bot goes stale.
- Filtering permissions after retrieval or in the prompt ("don't reveal secrets"); filter in the query.
- Changing the embedding model without re-embedding everything.
- Adding every advanced technique up front, which makes failures hard to localise.

## Related Topics

- [How RAG Works](/topics/rag/how-rag-works)
- [Document Chunking](/topics/rag/document-chunking)
- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [Building a RAG Pipeline](/topics/rag/building-a-rag-pipeline)

## Summary

A production RAG system is an ingestion pipeline that keeps a vector store in sync with your sources, plus a query pipeline that retrieves, optionally reranks, builds a prompt and generates a cited answer. Know the layers, enforce permissions at retrieval, and add complexity only when measurements justify it.
