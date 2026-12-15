---
description: How to save embeddings together with text and metadata in a vector store for RAG, with IDs, upserts, filtering, persistence and a working ChromaDB example.
difficulty: intermediate
keywords: storing vectors, vector store, vector database, metadata, upsert, persistence, ChromaDB, collection, index, deletion
related: rag/generating-embeddings, rag/retrieving-relevant-information, embeddings/vector-databases, embeddings/chromadb, embeddings/metadata-filtering
---

## Introduction

After embedding, you hold thousands of vectors. You need somewhere to keep them that can answer "which stored vectors are closest to this one?" in milliseconds. That is the **vector store**. But a vector alone is not enough: at answer time you need the original text, where it came from, and who may see it. So storing vectors in RAG really means storing three things together.

## Simple Definition

> **Storing vectors** means saving each chunk's embedding along with its text, a unique ID and metadata in a store that supports fast nearest-neighbour search.

## Why Is It Important?

- **Speed.** Comparing a query against millions of vectors one by one is too slow; stores build indexes for fast approximate search.
- **Completeness.** The store returns text and metadata with each hit, ready for the prompt and for citations.
- **Maintenance.** IDs and metadata let you update or delete a page's chunks when the page changes.
- **Safety.** Metadata filters enforce access rules and scope (product, language, version).

## How Does It Work?

```flow
title: What goes into the store
Chunk text -> Embedding vector
Chunk -> ID + metadata (source, page, section, doc_id, version, access)
Vector + text + ID + metadata -> Vector store (indexed for similarity search)
```

### The record

| Field | Purpose |
|---|---|
| `id` | Stable unique key, such as `doc42-chunk7`; enables upsert and delete |
| `vector` | The embedding |
| `text` | The chunk, returned to build the prompt |
| `metadata` | Source URL, title, page, language, access labels, updated date |

### Choosing a store

| Option | Fits when |
|---|---|
| Embedded, local (for example ChromaDB, FAISS) | Prototypes, small apps, single server. See [ChromaDB](/topics/embeddings/chromadb) and [FAISS](/topics/embeddings/faiss) |
| Self-hosted server (for example Qdrant, Weaviate) | You want control and scale. See [Qdrant](/topics/embeddings/qdrant) |
| Managed service (for example Pinecone) | You prefer no operations. See [Pinecone](/topics/embeddings/pinecone) |
| Your existing database with a vector extension | You already run it and want one system |

For a few hundred thousand chunks, nearly any option works. Decide on operations, filtering features and cost.

### Indexes and distance

Stores use an **approximate nearest neighbour (ANN)** index (such as HNSW) that trades a tiny accuracy loss for large speed gains. You also pick a **distance metric**, usually cosine; it must match how the embedding model was trained. Internals are in [Vector Database Architecture](/topics/embeddings/vector-databases).

### Keeping it in sync

- **Upsert** (insert or update) by ID rather than blindly adding.
- On document change: delete the old chunks by `doc_id`, then insert the new ones.
- Store the embedding model name and chunking version in metadata, so you know what needs rebuilding.
- Back up the store like any database.

```mermaid
%% title: Keeping the vector store in sync with documents (indexing)
flowchart TD
    S(["Source document"]):::client --> Q{"New, changed<br/>or deleted?"}
    Q -- "New" --> N["Chunk, embed, build records<br/>id + vector + text + metadata"]:::service
    Q -- "Changed" --> X["Delete old chunks by doc_id"]:::service
    X --> N
    Q -- "Deleted" --> X2["Delete chunks by doc_id"]:::service
    N --> U["Upsert by id"]:::service
    U --> DB[("Vector store<br/>ANN index")]:::store
    X --> DB
    X2 --> DB
```

## Real-World Examples

- **Help center:** metadata `{product: "pro", lang: "en", updated: "2026-11-02"}` lets a Pro customer's search skip Basic-plan articles.
- **Multi-tenant SaaS:** every chunk carries `tenant_id`, and every query filters on it, so customers never see each other's data.
- **Docs search:** `version: "3.x"` metadata keeps answers consistent with the user's installed version.

## Practical Applications

Prototype with a local persistent store, keep your own ingestion code store-agnostic (see the interface in [RAG Architecture](/topics/rag/rag-architecture)), and move to a server or managed store when you need multiple app instances, high availability or large scale.

## Code Examples

Store and query chunks with ChromaDB (embeddings supplied by us, so the model stays under our control):

```python
# pip install chromadb sentence-transformers
import chromadb
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.PersistentClient(path="./rag_store")        # saved on disk
collection = client.get_or_create_collection(
    name="help_center",
    metadata={"hnsw:space": "cosine"},                         # distance metric
)

chunks = [
    ("returns-0", "Items can be returned within 30 days.", {"doc": "returns", "lang": "en"}),
    ("returns-1", "Sale items are final sale.",            {"doc": "returns", "lang": "en"}),
    ("shipping-0", "Standard shipping takes 3-5 days.",    {"doc": "shipping", "lang": "en"}),
]

collection.upsert(                                             # safe to re-run
    ids=[c[0] for c in chunks],
    documents=[c[1] for c in chunks],
    metadatas=[c[2] for c in chunks],
    embeddings=model.encode([c[1] for c in chunks], normalize_embeddings=True).tolist(),
)

query = model.encode(["Can I send back a discounted item?"], normalize_embeddings=True).tolist()
res = collection.query(query_embeddings=query, n_results=2, where={"lang": "en"})

for doc, meta, dist in zip(res["documents"][0], res["metadatas"][0], res["distances"][0]):
    print(round(dist, 3), meta["doc"], "->", doc)

collection.delete(where={"doc": "returns"})                    # remove a changed document's chunks
```

Note that Chroma returns a *distance* (smaller is closer), not a similarity score.

## Related Terminology

- **Collection / index / namespace:** a named group of vectors in a store.
- **ANN:** approximate nearest neighbour search.
- **HNSW:** a popular graph-based ANN index.
- **Upsert:** insert or update by ID.
- **Payload / metadata:** extra fields stored beside a vector.

## Common Mistakes and Limitations

- Storing vectors without the text or source, then having to look them up elsewhere.
- Random IDs, which make updates and deletes impossible; use stable IDs.
- Leaving deleted or changed documents in the index, so stale answers keep appearing.
- Distance metric mismatch with the embedding model.
- Mixing vectors from different embedding models in one collection.
- Putting secrets or personal data in metadata that every query can read.

## Related Topics

- [Generating Embeddings](/topics/rag/generating-embeddings)
- [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information)
- [Introduction to Vector Databases](/topics/embeddings/vector-databases)
- [Metadata Filtering](/topics/embeddings/metadata-filtering)

## Summary

Storing vectors means saving embedding, text, stable ID and metadata together in an indexed vector store. Use upserts and deletes to keep it in sync with your documents, filter by metadata for scope and permissions, and start simple with a local store before scaling up.
