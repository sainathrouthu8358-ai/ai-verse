---
description: How words, sentences and whole documents are turned into vectors, why sentence-level embeddings matter, and how to handle long text.
difficulty: beginner
keywords: text embeddings, word embeddings, sentence embeddings, document embeddings, chunking, sentence-transformers, embedding API
related: embeddings/introduction-to-embeddings, embeddings/vector-embeddings, embeddings/semantic-similarity, rag/document-chunking, large-language-models/tokens-and-tokenization
---

## Introduction

Text is the most common thing people embed. A text embedding turns a word, sentence, paragraph or document into a vector so you can compare texts by meaning. This article covers the levels of text you can embed and how to do it.

## Simple Definition

> A **text embedding** is a vector that represents the meaning of a piece of text, whatever its length.

## Why Is It Important?

Almost every text-based AI feature, such as searching a knowledge base, finding duplicate questions, routing support emails or feeding context to an LLM, starts by embedding text. Choosing *what size of text* to embed affects quality a lot.

## How Does It Work?

There are three common levels:

| Level | Example | Typical use |
|---|---|---|
| Word | "bank" | Older techniques; limited today |
| Sentence / paragraph | "How do I reset my password?" | Search, matching, clustering |
| Document | A whole article | Rough topic matching; often too blurry |

**Word embeddings** (older methods like Word2Vec) give each word one fixed vector. The problem: "bank" in "river bank" and "bank account" gets the same vector.

**Modern text embeddings** read the whole passage, so the vector depends on context. "I went to the bank to deposit cash" and "We sat on the river bank" get quite different vectors.

```mermaid
%% title: Embedding a passage
flowchart TD
    T(["Text passage"]):::client --> TK["Tokenizer splits into tokens"]:::service
    TK --> M["Model reads tokens in context"]:::ai
    M -- "One vector per token" --> P["Pooling, often averaging"]:::service
    P -- "One fixed-size vector" --> E(["Text embedding"]):::ok
    E --> ST[("Store for later")]:::store
    E --> CP["Compare with other vectors"]:::service
```

The text is first split into [tokens](/topics/large-language-models/tokens-and-tokenization). The model produces a vector per token and then combines them (often by averaging, a step called *pooling*) into **one vector for the whole passage**. That is why a 5-word query and a 300-word paragraph both produce vectors of the same length.

**Length limits.** Each model accepts only a maximum number of tokens. Longer text is cut off or must be split. And a single vector for a very long document is a blurry average of many topics. The usual fix is **chunking**: split the document into passages and embed each one. See [Document Chunking](/topics/rag/document-chunking).

## Real-World Examples

- A documentation site embeds every section, then embeds each visitor's query and returns the closest sections.
- An email tool embeds incoming messages and routes them by comparing to examples of each category.
- A review dashboard clusters thousands of comments into themes.

## Practical Applications

- Semantic search and chatbots over your own content.
- Deduplicating articles or FAQs.
- Zero-training classification: compare text to short label descriptions.
- Recommending related posts on a blog.

## Code Examples

Embedding with `sentence-transformers`, then finding the most similar sentence:

```python
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

docs = [
    "How to reset your account password",
    "Our refund policy for annual plans",
    "Steps to recover a forgotten login",
]
query = "I can't sign in to my account"

doc_vecs = model.encode(docs)       # one vector per document
query_vec = model.encode(query)     # one vector for the query

# Cosine similarity between the query and every document
scores = util.cos_sim(query_vec, doc_vecs)[0]

best = int(scores.argmax())         # index of the highest score
print(docs[best], float(scores[best]))
```

Step by step: encode the documents once, encode the query, score every document, pick the highest. Notice the query shares almost no words with the best match; meaning does the work.

For hosted models you call an embeddings API from your **server** (never in browser code, so your key stays secret) and send the text to get vectors back. Check your provider's docs for the exact call.

## Related Terminology

- **Pooling:** combining per-token vectors into one.
- **Chunk:** a piece of a document embedded separately.
- **Max sequence length:** the token limit for one embedding.
- **Bi-encoder:** a model that embeds query and documents separately.

## Common Mistakes / Limitations

- Embedding whole long documents, which gives vague vectors.
- Chunks too small (lose context) or too big (mix topics).
- Ignoring language: use a multilingual model if your content is not English.
- Expecting exact matches. Product codes, names and numbers are weak spots for embeddings; see [hybrid search](/topics/embeddings/hybrid-search).

## Related Topics

[Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings), [How Embeddings Work](/topics/embeddings/how-embeddings-work), [Semantic Similarity](/topics/embeddings/semantic-similarity), [Generating Embeddings](/topics/rag/generating-embeddings).

## Summary

- Text embeddings map words, sentences or documents to vectors.
- Modern models use context, so one word can have different vectors.
- Pooling gives a fixed-size vector for any length, up to a token limit.
- Chunk long documents before embedding.
- Use one model consistently for queries and documents.
