---
description: Why documents are split into chunks for RAG, how chunk size and overlap affect retrieval, and the main strategies from fixed-size to structure-aware splitting.
difficulty: intermediate
keywords: chunking, chunk size, overlap, recursive splitter, semantic chunking, text splitter, tokens, parent document
related: rag/document-loading-and-parsing, rag/generating-embeddings, rag/retrieving-relevant-information, rag/advanced-rag-techniques
---

## Introduction

You cannot embed a 200-page manual as one vector and expect useful search. A single vector can only summarise so much, and the model cannot read the whole book per question anyway. So you cut documents into **chunks**: pieces small enough to be specific, large enough to make sense. Choosing how to cut is one of the biggest levers in RAG.

Think of an index card system. Cards that hold a whole chapter are too vague to find anything; cards with half a sentence are useless when found. You want one idea per card.

## Simple Definition

> **Chunking** is splitting documents into smaller, self-contained passages, each of which is embedded and retrieved on its own.

## Why Is It Important?

- **Precision.** A chunk about "refund timing" matches a refund question better than a whole policy document mixing ten topics.
- **Fit.** Retrieved chunks must fit in the prompt alongside instructions and the question.
- **Cost and focus.** Sending small relevant pieces is cheaper and distracts the model less.

Wrong sizes hurt in both directions: too big dilutes the meaning and wastes tokens; too small loses context ("It must be returned within 30 days" - what is "it"?).

## How Does It Work?

```flow
title: Chunking
Clean document -> Split at boundaries -> Apply size limit and overlap -> Attach metadata to each chunk -> Chunks ready to embed
```

### Size and overlap

| Setting | Typical starting point | Effect |
|---|---|---|
| Chunk size | 200 to 500 tokens (roughly 800 to 2000 characters) for prose | Smaller is more precise; larger keeps more context |
| Overlap | 10 to 20 percent of chunk size | Repeats the end of one chunk at the start of the next so ideas cut at a boundary are not lost |

These are starting values, not rules. Tune them against real questions (see [RAG Evaluation](/topics/rag/rag-evaluation)). Also check your embedding model's maximum input length.

```mermaid
%% title: Overlap between neighbouring chunks
flowchart TD
    T["Clean document text"]:::neutral --> C1["Chunk 1: text A + shared end"]:::service
    C1 -- "end repeated at start of next" --> C2["Chunk 2: shared start + text B"]:::service
    C1 --> EM["Embed each chunk"]:::ai
    C2 --> EM
```

### Strategies

| Strategy | How it splits | Good for | Weakness |
|---|---|---|---|
| **Fixed-size** | Every N characters or tokens | Quick baselines | Cuts mid-sentence |
| **Recursive** | Tries paragraphs, then lines, then sentences, then words until pieces fit | General text; the usual default | Ignores meaning |
| **Structure-aware** | Splits on headings, sections, Markdown or HTML tags | Docs, wikis, manuals | Needs clean structure |
| **Semantic** | Starts a new chunk when the topic shifts (by embedding similarity) | Long unstructured text | Slower, less predictable |
| **Parent-child** | Search small chunks, then return the larger parent section | Precision plus context | More moving parts |

A strong default is **recursive splitting that respects headings**, and prefixing each chunk with its title or section path ("Returns > Sale items") so it stands alone.

```mermaid
%% title: Choosing a chunking strategy
flowchart TD
    S(["Clean document"]):::client --> Q1{"Has clear headings<br/>or tags?"}
    Q1 -- "Yes" --> A["Structure-aware<br/>split on sections"]:::service
    Q1 -- "No" --> Q2{"Long, unstructured<br/>text?"}
    Q2 -- "Yes, quality matters most" --> B["Semantic<br/>split when topic shifts"]:::ai
    Q2 -- "No" --> C["Recursive<br/>paragraphs, lines, sentences, words"]:::service
    A --> Q3{"Section still<br/>too large?"}
    Q3 -- "Yes" --> C
    Q3 -- "No" --> D["Apply size limit and overlap"]:::service
    B --> D
    C --> D
    D --> E["Add title or section path<br/>and metadata"]:::service
    E --> F(["Chunks ready to embed"]):::ok
    G["Quick baseline only:<br/>fixed-size split"]:::neutral -.-> D
```

## Real-World Examples

- **FAQ page:** each question and answer is already a perfect chunk; do not merge or re-split them.
- **Product manual:** split by section heading, then recursively inside long sections; store `section` and `page` as metadata.
- **Support tickets (long threads):** chunk per message group, keeping the ticket subject in each chunk.
- **Code docs:** keep a code block together with the paragraph that introduces it.

## Practical Applications

Start with about 400 tokens and 50 overlap, build 20 real test questions, and compare a few settings by checking whether the correct chunk appears in the top 5 results. Different content types may deserve different settings.

## Code Examples

Using LangChain's text splitter (a small, widely used package).

```python
# pip install langchain-text-splitters
from langchain_text_splitters import RecursiveCharacterTextSplitter

text = open("returns-policy.txt", encoding="utf-8").read()

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,       # characters, not tokens, by default
    chunk_overlap=150,
    separators=["\n\n", "\n", ". ", " ", ""],   # try big boundaries first
)

pieces = splitter.split_text(text)
chunks = [
    {
        "id": f"returns-policy-{i}",
        "text": f"Returns policy. {piece}",       # add context to each chunk
        "metadata": {"source": "returns-policy.txt", "chunk": i},
    }
    for i, piece in enumerate(pieces)
]
print(len(chunks), "chunks; first:", chunks[0]["text"][:120])
```

Prefer to avoid a dependency? A simple version in TypeScript:

```ts
export function chunkText(text: string, size = 1000, overlap = 150): string[] {
  const chunks: string[] = [];
  for (let start = 0; start < text.length; start += size - overlap) {
    chunks.push(text.slice(start, start + size).trim());
    if (start + size >= text.length) break;
  }
  return chunks.filter(Boolean);
}
```

This naive splitter can cut mid-sentence; use it only for experiments.

## Related Terminology

- **Token:** the unit models count; chunk sizes are often given in tokens.
- **Overlap:** text shared between adjacent chunks.
- **Splitter:** the code that performs chunking.
- **Context-enriched chunk:** a chunk prefixed with title or section info.
- **Parent document:** the larger section a small chunk came from.

## Common Mistakes and Limitations

- Using one size for every content type.
- Zero overlap, which splits answers across two chunks.
- Huge overlap, which creates near-duplicates that crowd the top-k.
- Splitting tables and code blocks in half.
- Losing the title, so a chunk like "It expires after 90 days" is meaningless alone.
- Never testing; chunking choices are empirical.

## Related Topics

- [Document Loading and Parsing](/topics/rag/document-loading-and-parsing)
- [Generating Embeddings](/topics/rag/generating-embeddings)
- [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)
- [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information)

## Summary

Chunking cuts documents into self-contained passages, usually a few hundred tokens with 10 to 20 percent overlap. Prefer recursive, structure-aware splitting, add titles to each chunk, and tune sizes against real questions rather than guessing.
