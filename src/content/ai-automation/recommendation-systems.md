---
description: How apps suggest products, videos and articles. Learn collaborative and content-based filtering, the cold start problem, and an embeddings approach with working Python.
difficulty: intermediate
keywords: recommendation system, collaborative filtering, content-based filtering, cold start, embeddings, cosine similarity, personalization
related: embeddings/cosine-similarity, embeddings/vector-search, embeddings/text-embeddings, ai-automation/ai-in-e-commerce, embeddings/semantic-similarity
---

## Introduction

"Customers who bought this also bought...", the next video that starts playing, the "recommended for you" row on a news site: these are all **recommendation systems**. They solve a simple problem. Catalogs are too big to browse, so the software has to guess which few items you will care about.

## Simple Definition

> A **recommendation system** predicts which items a particular user is likely to want and ranks them, using past behavior, item information, or both.

## Why Is It Important?

- **Discovery.** Users find items they would never have searched for.
- **Engagement and sales.** Good suggestions keep people reading, watching or buying.
- **Scale.** No team can hand-curate a list for every visitor.

## How Does It Work?

There are two classic approaches, and most real systems blend them.

| | Collaborative filtering | Content-based filtering |
|---|---|---|
| Idea | People who behaved like you liked X | You liked items with features like X |
| Needs | A history of user-item interactions | Descriptions or attributes of items |
| Strength | Finds surprising, non-obvious items | Works for brand-new items |
| Weakness | Fails with little history | Tends to repeat the same kind of thing |

**Collaborative filtering** ignores what an item *is*. If you and another user both liked five of the same films, you probably share taste, so films they liked and you haven't seen become candidates.

**Content-based filtering** looks at item attributes (genre, text, tags) and recommends items similar to ones you already liked.

```mermaid
%% title: Hybrid recommendation pipeline
flowchart TD
    U(["User and context"]):::client --> CF["Collaborative filtering:<br/>users with similar behaviour"]:::ai
    U --> CB["Content-based filtering:<br/>items with similar features"]:::ai
    CF --> M["Merge candidate items"]:::service
    CB --> M
    M --> F["Remove already-seen items"]:::service
    F --> T(["Top N recommendations"]):::ok
    CT["Cold start: new user or item"]:::neutral -. "popular items, content signals" .-> M
```

### The embeddings approach

Modern systems turn each item into an [embedding](/topics/embeddings/text-embeddings), a list of numbers where similar items sit close together. Then recommending becomes a nearest-neighbor search.

```mermaid
%% title: Embedding-based recommendations
flowchart TD
    D["Item descriptions"]:::store --> E["Embedding model"]:::ai
    E --> IV[("Item vectors, stored")]:::store
    H["User history"]:::client --> AV["Average the liked items' vectors"]:::service
    IV --> AV
    AV --> UV["User vector"]:::service
    UV --> NN["Find nearest item vectors"]:::service
    IV --> NN
    NN --> RM["Remove already-seen items"]:::service
    RM --> TN(["Top N list"]):::ok
```

The "closeness" is usually [cosine similarity](/topics/embeddings/cosine-similarity). For large catalogs, a [vector database](/topics/embeddings/vector-databases) does the search quickly.

### The cold start problem

A **cold start** is when the system has nothing to go on. A new user has no history; a new item has no interactions. Common fixes: ask new users to pick a few interests, show popular items, and rely on content-based signals (an item's description is available on day one).

## Real-World Examples

- **Video app:** collaborative signals (watch history of similar viewers) plus content tags.
- **Online store:** "frequently bought together" from purchase patterns.
- **Blog or docs site:** "related articles" using text embeddings, with no user data at all.

## Practical Applications

For a small site, start with the embeddings approach on item text. It needs no user tracking and works from day one. Add behavior signals later, once you have real traffic.

## Code Examples

A tiny content-based recommender. The vectors here are made up by hand; in practice you would get them from an embedding model (call it server-side).

```python
import numpy as np

items = {
    "Intro to Python":     np.array([0.9, 0.1, 0.0]),
    "Advanced Python":     np.array([0.8, 0.3, 0.1]),
    "CSS Grid Guide":      np.array([0.0, 0.9, 0.2]),
    "Flexbox Cheatsheet":  np.array([0.1, 0.8, 0.3]),
}

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

def recommend(liked, n=2):
    # User vector = average of liked items
    user = np.mean([items[t] for t in liked], axis=0)
    scores = [(t, cosine(user, v)) for t, v in items.items() if t not in liked]
    return sorted(scores, key=lambda s: s[1], reverse=True)[:n]

print(recommend(["Intro to Python"]))
# "Advanced Python" ranks first
```

Cosine similarity measures the angle between vectors, so it compares direction (topic) rather than size.

## Related Terminology

- **Implicit feedback:** signals like clicks and watch time, as opposed to explicit ratings.
- **Candidate generation:** a fast first pass that picks a few hundred items.
- **Re-ranking:** a second, smarter pass that orders those candidates.
- **Filter bubble:** when recommendations narrow what a user ever sees.

## Common Mistakes / Limitations

- **Recommending what they already own or saw.** Always filter seen items.
- **Optimizing only for clicks.** Clickbait wins clicks but loses trust.
- **Ignoring privacy.** Behavior tracking needs consent and a clear purpose; collect only what you use.
- **Popularity bias.** Popular items get shown more and so get more popular; add some diversity on purpose.
- **No evaluation.** Test with real users (A/B tests) rather than trusting similarity scores alone.

## Related Topics

- [Cosine Similarity](/topics/embeddings/cosine-similarity)
- [Vector Search](/topics/embeddings/vector-search)
- [AI in E-commerce](/topics/ai-automation/ai-in-e-commerce)

## Summary

Recommendation systems rank items for each user. Collaborative filtering learns from behavior, content-based filtering learns from item attributes, and embeddings make both practical by turning "similar" into "nearby". Plan for cold start, keep users' privacy in mind, and measure results with real users.
