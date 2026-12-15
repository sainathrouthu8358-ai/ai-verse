---
description: How RAG turns chunks and questions into vectors, how to choose an embedding model, batch the work, and avoid mismatches between indexing and querying.
difficulty: intermediate
keywords: generating embeddings, embedding model, dimensions, batching, normalization, hosted vs local, sentence-transformers, re-embedding
related: rag/document-chunking, rag/storing-vectors, embeddings/text-embeddings, embeddings/cosine-similarity, embeddings/vector-embeddings
---

## Introduction

Computers cannot compare meaning directly, but they can compare numbers. An **embedding model** reads a piece of text and outputs a list of numbers (a **vector**) so that texts with similar meaning get similar vectors. This stage converts every chunk, and later every question, into such a vector so search by meaning becomes possible. For the theory, see [Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings); here we focus on doing it well inside RAG.

## Simple Definition

> **Generating embeddings** means running each chunk through an embedding model to get a fixed-length vector that you store for similarity search.

## Why Is It Important?

The embedding model decides what "similar" means. A good one connects "Can I send this back?" to your returns policy. A poor one (or one that does not know your language or domain) returns plausible but wrong chunks, and the LLM then answers from the wrong evidence.

## How Does It Work?

```flow
title: Embedding in RAG
Indexing: Chunks -> Embedding model -> Vectors -> Vector store
Querying: Question -> SAME embedding model -> Query vector -> Compare with stored vectors
```

The hard rule: **use the same model, and the same settings, for chunks and questions**. Vectors from different models live in different spaces and cannot be compared.

```mermaid
%% title: Embedding chunks with caching and batching (indexing)
flowchart TD
    CH(["Chunks"]):::client --> H["Hash each chunk's content"]:::service
    H --> Q{"Hash seen before<br/>with this model?"}
    Q -- "Yes: unchanged" --> CA[("Embedding cache")]:::store
    Q -- "No: new or changed" --> B["Group into batches"]:::service
    B --> M["Embedding model<br/>same model and settings as queries"]:::ai
    M --> N["Normalise if needed"]:::service
    N --> CA
    CA --> VS[("Vector store<br/>with model name in metadata")]:::store
```

### Choosing a model

| Factor | What to consider |
|---|---|
| Hosted vs local | A hosted API is easy and strong but sends text to a vendor and costs per token. A local open model keeps data in-house and has no per-call fee but needs compute. |
| Language | Check multilingual support if your content is not only English |
| Dimensions | Vector length (for example 384, 768, 1536). More dimensions can capture more nuance but cost more storage and search time. Some models let you shorten vectors. |
| Max input length | Chunks longer than the limit get truncated, silently losing text |
| Domain fit | Legal, medical or code content may suit specialised models |
| Quality | Compare on your own questions, not just public leaderboards |

Model names and rankings change quickly, so evaluate a couple of candidates on your data rather than copying a recommendation.

### Practical details

- **Batch** many chunks per request or per `encode` call; it is much faster than one at a time.
- **Normalise** vectors to unit length if your store uses dot product to mimic [cosine similarity](/topics/embeddings/cosine-similarity).
- **Cache** by content hash so unchanged chunks are never re-embedded.
- **Version** your embeddings: record the model name in metadata. Changing models means re-embedding the whole collection.
- Some models expect different prefixes or task types for queries and documents; read the model's guidance.

## Real-World Examples

- **Help center in several languages:** a multilingual model lets a Spanish question retrieve an English article.
- **Private legal documents:** a local open model is chosen so no text leaves the company network.
- **Large docs site:** embeddings are generated in batches overnight and only changed pages are re-embedded.

## Practical Applications

Start with a solid general-purpose model, build a small test set of real questions with their correct chunks, and compare two or three models on "is the right chunk in the top 5?" Choose the cheapest that passes.

## Code Examples

Local embeddings with sentence-transformers:

```python
# pip install sentence-transformers
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")   # small, runs on a laptop

chunks = [
    "Items can be returned within 30 days of delivery.",
    "Standard shipping takes 3-5 business days.",
]
vectors = model.encode(chunks, batch_size=32, normalize_embeddings=True)
print(vectors.shape)          # (2, 384): two chunks, 384 numbers each

query_vec = model.encode(["How long to send something back?"], normalize_embeddings=True)
print((vectors @ query_vec[0]).round(3))   # similarity per chunk; the first should be higher
```

A hosted API in TypeScript (server-side; the key stays in an environment variable). Shown with the OpenAI SDK, but other providers follow the same pattern: send a list of strings, get back a list of vectors.

```ts
// npm install openai
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function embed(texts: string[]): Promise<number[][]> {
  const res = await client.embeddings.create({
    model: process.env.EMBEDDING_MODEL!, // keep the model name in config
    input: texts,
  });
  return res.data.map((d) => d.embedding);
}
```

## Related Terminology

- **Dimension:** the number of values in a vector.
- **Normalisation:** scaling a vector to length 1.
- **Batching:** processing many inputs per call.
- **Re-embedding:** regenerating all vectors after a model change.
- **Query vs document embedding:** some models treat the two differently.

## Common Mistakes and Limitations

- Mixing models between indexing and querying.
- Ignoring the input length limit, so long chunks are silently truncated.
- Embedding one chunk per API call, which is slow and may hit rate limits (see [Rate Limits and Token Limits](/topics/ai-development/rate-limits-and-token-limits)).
- Choosing by leaderboard alone instead of testing on your questions.
- Forgetting that embeddings capture meaning but can miss exact codes, SKUs and names (see [Hybrid Search](/topics/embeddings/hybrid-search)).

## Related Topics

- [Document Chunking](/topics/rag/document-chunking)
- [Storing Vectors](/topics/rag/storing-vectors)
- [Text Embeddings](/topics/embeddings/text-embeddings)
- [What Are Vector Embeddings?](/topics/embeddings/vector-embeddings)

## Summary

Embedding generation converts chunks and questions into vectors using one consistent model. Pick the model by testing on your own data, batch and cache the work, record the model version, and re-embed everything if you ever change it.
