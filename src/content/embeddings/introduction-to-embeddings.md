---
description: Embeddings turn text, images and other data into lists of numbers that capture meaning. Learn the core idea behind semantic search, RAG and recommendations.
difficulty: beginner
keywords: embeddings, vectors, semantic meaning, numbers, representation, semantic search, sentence-transformers
related: embeddings/vector-embeddings, embeddings/text-embeddings, embeddings/cosine-similarity, embeddings/vector-databases, large-language-models/tokens-and-tokenization
---

## Introduction

Computers are good with numbers and bad with meaning. The words "car" and "automobile" share no letters, so a plain text comparison sees them as unrelated. Yet any human knows they mean almost the same thing.

**Embeddings** solve this. They convert a piece of data into a list of numbers in such a way that similar meanings end up with similar numbers. Almost every modern AI feature that "understands" your content, such as smart search, recommendations and [RAG](/topics/rag/introduction-to-rag), is built on them.

## Simple Definition

> An **embedding** is a list of numbers (a *vector*) that represents the meaning of a piece of data, so that similar things get similar lists.

Think of a map. A city's latitude and longitude are two numbers, and cities that are close on the map have close numbers. An embedding is a coordinate on a *map of meaning* instead of a map of land.

## Why Is It Important?

- **Meaning, not spelling.** You can find "how do I reset my password" when the help article says "recover your account login".
- **One format for everything.** Text, images, audio and products can all become vectors and be compared with the same maths.
- **Fast comparison.** Comparing two lists of numbers is very cheap for a computer.
- **Foundation for AI apps.** [Vector databases](/topics/embeddings/vector-databases), [semantic search](/topics/embeddings/semantic-search-vs-keyword-search) and RAG all start here.

## How Does It Work?

Imagine a tiny two-number embedding, where the first number means "how animal-like" and the second means "how vehicle-like":

| Word | Animal-ness | Vehicle-ness |
|---|---|---|
| cat | 0.9 | 0.0 |
| dog | 0.8 | 0.1 |
| car | 0.0 | 0.9 |
| truck | 0.1 | 0.8 |

"cat" `[0.9, 0.0]` and "dog" `[0.8, 0.1]` are close together. "cat" and "car" `[0.0, 0.9]` are far apart. That distance *is* the meaning comparison.

Real embeddings work the same way, but with hundreds or thousands of numbers, and nobody labels the axes. A trained neural network chooses them. (See [How Embeddings Work](/topics/embeddings/how-embeddings-work).)

```mermaid
%% title: Using embeddings
flowchart TD
    T(["Text"]):::client --> M["Embedding model"]:::ai
    I(["Image"]):::client --> M
    X(["Other data, such as audio or products"]):::client --> M
    M -- "Fixed-length vector" --> V["Compare or store vectors"]:::store
    V --> U1["Semantic search and RAG"]:::ok
    V --> U2["Recommendations"]:::ok
    V --> U3["Clustering and duplicate detection"]:::ok
```

1. Send your data to an **embedding model**.
2. Receive a fixed-length vector.
3. Compare it with other vectors, or store it for later.
4. Items whose vectors are close are similar in meaning.

## Real-World Examples

- **Spotify-style recommendations:** songs and listeners become vectors, and nearby songs get suggested.
- **Help-centre search:** a customer's question is matched to the most relevant article even with different wording.
- **Photo search:** typing "dog on a beach" finds matching pictures because text and images share one space.
- **Duplicate detection:** support tickets with nearly identical vectors are grouped.

## Practical Applications

- Semantic search across docs, blogs or WordPress posts.
- Retrieval for chatbots that answer from your own content.
- "Related articles" widgets.
- Clustering and classifying feedback without hand-written rules.
- Spotting near-duplicate content.

## Code Examples

The `sentence-transformers` library runs a small embedding model locally and for free:

```python
from sentence_transformers import SentenceTransformer

# Download and load a small general-purpose embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")

sentences = ["The cat sat on the sofa", "A kitten rested on the couch", "Stock markets fell today"]

# Turn each sentence into a vector (a NumPy array)
vectors = model.encode(sentences)

print(vectors.shape)   # (3, number_of_dimensions)
print(vectors[0][:5])  # first five numbers of the first vector
```

Each row is one sentence. The first two rows will be close together; the third will be far from both. The next articles show how to measure that with [cosine similarity](/topics/embeddings/cosine-similarity).

## Related Terminology

- **Vector:** an ordered list of numbers.
- **Dimension:** how many numbers are in the vector.
- **Embedding model:** the neural network that produces embeddings.
- **Latent space / embedding space:** the "map" all the vectors live in.

## Common Mistakes / Limitations

- Mixing vectors from **different models**. Each model has its own map, so they cannot be compared.
- Thinking a single number or axis has a clear human meaning. Individual dimensions are usually not interpretable.
- Assuming embeddings are perfect. They capture general meaning but can miss exact details like part numbers or negation ("not working").
- Forgetting that changing the model means re-embedding all your data.

## Related Topics

[What Are Vector Embeddings?](/topics/embeddings/vector-embeddings), [Text Embeddings](/topics/embeddings/text-embeddings), [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization), [Introduction to Vector Databases](/topics/embeddings/vector-databases).

## Summary

- An embedding is a vector of numbers that represents meaning.
- Similar things sit close together on the "map of meaning".
- A trained model creates them; you compare them with simple maths.
- They power semantic search, recommendations and RAG.
- Always use the same model for the data and the query.
