---
description: Compare supervised, unsupervised, semi-supervised and reinforcement learning and learn which fits which kind of problem.
difficulty: beginner
keywords: supervised, unsupervised, semi-supervised, reinforcement learning, labels, reward, types of machine learning
related: machine-learning/supervised-learning, machine-learning/unsupervised-learning, machine-learning/semi-supervised-learning, machine-learning/reinforcement-learning
---

## Introduction

Not every ML problem looks the same. Sometimes you have the right answers for your data, sometimes you do not, and sometimes the "teacher" is just a score from a game. Machine learning is usually divided into four families based on what kind of feedback the model receives while learning.

## Simple Definition

> The **types of machine learning** describe *how a model learns*: from labeled examples (supervised), from unlabeled data (unsupervised), from a mix of both (semi-supervised), or from rewards earned by acting (reinforcement).

A **label** is simply the correct answer attached to an example, such as "spam" on an email.

## Why Is It Important?

Choosing the right type is the first big decision in any project. Using supervised learning when you have no labels is impossible, and using a complicated reinforcement approach when a simple classifier would do wastes months. Matching the problem to the type saves time and money.

## How Does It Work?

```mermaid
%% title: Which type of machine learning fits my data?
flowchart TD
    Q(["What feedback is available?"]):::client --> A{"Pick the closest match"}
    A -- "Labeled answers" --> S["Supervised<br/>predict labels"]:::ai
    A -- "No labels at all" --> U["Unsupervised<br/>clustering"]:::ai
    A -- "Few labels, much raw data" --> SS["Semi-supervised<br/>few labels"]:::ai
    A -- "Rewards from acting" --> R["Reinforcement<br/>sequential decisions"]:::ai
```

### The four types compared

| Type | Feedback | Typical task | Example |
|---|---|---|---|
| [Supervised](/topics/machine-learning/supervised-learning) | Correct answers (labels) | Classification, regression | Spam detection, price prediction |
| [Unsupervised](/topics/machine-learning/unsupervised-learning) | None | Clustering, finding structure | Grouping customers by behavior |
| [Semi-supervised](/topics/machine-learning/semi-supervised-learning) | A few labels plus many unlabeled examples | Labeling is expensive | Classifying medical scans with few expert labels |
| [Reinforcement](/topics/machine-learning/reinforcement-learning) | Rewards and penalties | Sequential decisions | Game-playing, robot control |

## Real-World Examples

- **Supervised:** predicting whether a loan will be repaid from past loans.
- **Unsupervised:** an online shop finding natural groups of shoppers without predefined groups.
- **Semi-supervised:** a speech system trained on a few hours of transcribed audio and many hours of untranscribed audio.
- **Reinforcement:** a program learning to play a video game by trying moves and seeing its score.

## Practical Applications

Ask yourself three questions. Do I have historical outcomes? If yes, start with supervised learning. Do I just want to explore or segment my data? Try unsupervised. Does the model need to take a series of actions and learn from the results, like controlling a robot? That is reinforcement learning. In practice, the vast majority of everyday business applications are supervised.

## Code Examples

The same dataset can be used two ways. Supervised learning uses the species labels, while unsupervised ignores them.

```python
from sklearn.datasets import load_iris
from sklearn.neighbors import KNeighborsClassifier
from sklearn.cluster import KMeans

X, y = load_iris(return_X_y=True)

# Supervised: uses labels y
clf = KNeighborsClassifier(n_neighbors=3).fit(X, y)
print("Supervised prediction:", clf.predict([[5.1, 3.5, 1.4, 0.2]]))

# Unsupervised: never sees y, invents its own groups
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print("Cluster for the same flower:", km.predict([[5.1, 3.5, 1.4, 0.2]]))
```

Step by step: the classifier learns from `X` and `y` and returns a species number. K-means receives only `X` and returns a cluster number, an arbitrary group ID with no built-in name.

## Related Terminology

- **Label** — the known correct answer.
- **Reward** — a numeric score telling an agent how good its action was.
- **Agent** — the learner that acts in reinforcement learning.
- **Self-supervised learning** — a related approach where labels are created automatically from the data itself, as when language models predict the next word.

## Common Mistakes and Limitations

- Assuming one type is "best". Each suits different data.
- Expecting unsupervised results to be labeled for you. You must interpret the groups.
- Underestimating the cost of labeling in supervised projects.
- Reaching for reinforcement learning too early; it needs a simulator or environment and a lot of trial and error.

## Related Topics

[Supervised Learning](/topics/machine-learning/supervised-learning), [Unsupervised Learning](/topics/machine-learning/unsupervised-learning), [Semi-Supervised Learning](/topics/machine-learning/semi-supervised-learning), [Reinforcement Learning](/topics/machine-learning/reinforcement-learning).

## Summary

- The four types differ by the feedback the model gets.
- Supervised needs labels; unsupervised needs none.
- Semi-supervised mixes a few labels with plenty of unlabeled data.
- Reinforcement learns from rewards for actions.
- Pick the type based on the data you actually have.
