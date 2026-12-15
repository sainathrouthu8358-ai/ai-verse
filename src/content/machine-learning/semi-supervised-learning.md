---
description: See how a small set of labeled examples plus a large pool of unlabeled data can train a good model, with a Python self-training example.
difficulty: intermediate
keywords: semi-supervised, self-training, pseudo-labels, unlabeled data, label propagation, scikit-learn
related: machine-learning/supervised-learning, machine-learning/unsupervised-learning, machine-learning/types-of-machine-learning, machine-learning/classification
---

## Introduction

Labeling data is slow and costly. A radiologist labeling thousands of scans, or a team transcribing hours of audio, can take months. Yet unlabeled data, such as raw scans or recordings, is usually abundant. **Semi-supervised learning** sits between supervised and unsupervised learning to make use of both.

## Simple Definition

> **Semi-supervised learning** trains a model using a **small amount of labeled data** together with a **large amount of unlabeled data**.

The labeled examples tell the model what the categories are. The unlabeled examples show the model how the data is shaped, which helps it draw better boundaries.

## Why Is It Important?

It can deliver good accuracy at a fraction of the labeling cost. If you have 100 labeled examples and 100,000 unlabeled ones, a purely supervised model wastes the 100,000. Semi-supervised methods exploit them, which matters in fields where expert labels are scarce, such as medicine, law and speech.

## How Does It Work?

A common technique is **self-training** (also called pseudo-labeling):

```mermaid
%% title: Self-training loop
flowchart TD
    A["Train on the small labeled set"]:::ai --> B["Predict labels for<br/>unlabeled data"]:::ai
    B --> C{"Any highly confident<br/>predictions?"}
    C -- "Yes" --> D["Add them as pseudo-labels<br/>to the training set"]:::service
    D --> E["Retrain the model"]:::ai
    E --> B
    C -- "No" --> F(["Stop: final model"]):::ok
```

1. Train a model on the few labeled examples.
2. Use it to guess labels (**pseudo-labels**) for unlabeled examples.
3. Keep only guesses where the model is highly confident.
4. Add those to the training set and retrain.
5. Repeat until no more confident guesses remain.

Another approach is **label propagation**, which spreads labels from labeled points to nearby unlabeled points, assuming that close points share a label.

Both lean on an assumption: points that are close together, or in the same dense cluster, tend to share a label.

### Where it fits

| Approach | Labels needed | Uses unlabeled data? |
|---|---|---|
| Supervised | All | No |
| Semi-supervised | A few | Yes |
| Unsupervised | None | Yes (only) |

## Real-World Examples

- **Medical imaging:** a few expert-labeled scans plus many unlabeled ones.
- **Speech recognition:** limited transcriptions plus large amounts of raw audio.
- **Web page classification:** a handful of hand-sorted pages plus millions of unsorted ones.
- **Text classification:** labeling a few hundred support tickets and letting the model extend to thousands.

## Practical Applications

Consider it when labeling is the bottleneck. A site owner with 200 manually tagged comments (spam or not) and 20,000 untagged ones could use self-training to improve a spam filter without tagging everything by hand. Always keep a separate, carefully labeled test set to check real quality.

## Code Examples

scikit-learn marks unlabeled samples with `-1`. This example hides most iris labels, then lets a self-training wrapper learn from them.

```python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.semi_supervised import SelfTrainingClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0)

# Pretend we only know about 10% of the training labels
rng = np.random.RandomState(0)
y_partial = y_train.copy()
hidden = rng.rand(len(y_train)) > 0.1
y_partial[hidden] = -1                      # -1 means "unlabeled"

# Self-training wraps a classifier that can output probabilities
base = SVC(probability=True, gamma="auto")
model = SelfTrainingClassifier(base, threshold=0.8)
model.fit(X_train, y_partial)

print("Labeled examples used:", (y_partial != -1).sum())
print("Test accuracy:", model.score(X_test, y_test))
```

Step by step: we mask about 90% of the labels with `-1`. The wrapper trains on the labeled rows, pseudo-labels unlabeled rows it is at least 80% sure about (`threshold=0.8`), and retrains. We score on a fully labeled test set.

## Related Terminology

- **Pseudo-label** — a label guessed by the model rather than given by a person.
- **Confidence threshold** — the minimum certainty needed to accept a pseudo-label.
- **Label propagation** — spreading labels through similar neighbors.
- **Active learning** — a related idea where the model asks humans to label the most useful examples.

## Common Mistakes and Limitations

- **Error reinforcement.** If early pseudo-labels are wrong, retraining on them amplifies the mistakes.
- **Unrepresentative labeled data.** A tiny labeled set that misses some categories leads the model astray.
- **It does not always help.** If the unlabeled data comes from a different distribution, accuracy may not improve or may drop.
- **Skipping a clean test set.** Pseudo-labels cannot be used to judge quality.

## Related Topics

[Supervised Learning](/topics/machine-learning/supervised-learning), [Unsupervised Learning](/topics/machine-learning/unsupervised-learning), [Types of Machine Learning](/topics/machine-learning/types-of-machine-learning), [Classification](/topics/machine-learning/classification).

## Summary

- Semi-supervised learning blends few labels with many unlabeled examples.
- Self-training adds confident pseudo-labels and retrains.
- It cuts labeling costs, especially where expert labels are rare.
- Watch for reinforced errors, and evaluate on a properly labeled test set.
