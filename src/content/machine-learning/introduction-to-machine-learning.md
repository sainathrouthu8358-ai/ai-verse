---
description: Understand what machine learning is, how it differs from writing rules by hand, and where you already use it every day.
difficulty: beginner
keywords: machine learning, ML, model, data, patterns, rules, prediction, scikit-learn
related: machine-learning/how-machine-learning-works, machine-learning/types-of-machine-learning, ai-fundamentals/traditional-programming-vs-ai, machine-learning/supervised-learning
---

## Introduction

As a frontend or WordPress developer, you are used to writing explicit instructions: if the user clicks this button, show that menu. Now imagine you had to write instructions for spotting spam. You could write "if the email contains the word 'lottery', mark it as spam". Within a week, spammers change their wording and your rules break. You would be writing rules forever.

**Machine learning (ML)** takes a different route. Instead of you writing the rules, you show the computer many examples and let it work out the rules itself.

## Simple Definition

> **Machine learning** is a way of building software that **learns patterns from data** instead of following rules written by a programmer, so it can make predictions or decisions on new data.

The thing that gets learned is called a **model**: a mathematical recipe that turns an input (an email) into an output (spam or not spam).

## Why Is It Important?

Some problems are too complex or too changeable for hand-written rules. Nobody can write down every rule for recognizing a face, translating a sentence or predicting which customers will cancel. ML handles these because it extracts the rules from examples, and it can be retrained when the world changes. It is also the foundation of most modern AI, including the large language models behind chatbots.

## How Does It Work?

```mermaid
%% title: Traditional programming vs machine learning
flowchart LR
    subgraph TP["Traditional programming"]
        direction TB
        A1["Data"]:::store --> P1["Program<br/>(rules you write)"]:::service
        R1["Rules"]:::client --> P1
        P1 --> O1(["Answers"]):::ok
    end
    subgraph ML["Machine learning"]
        direction TB
        A2["Data"]:::store --> P2["Learning algorithm"]:::ai
        N2["Answers"]:::client --> P2
        P2 --> O2(["Rules: the model"]):::ok
    end
```

In short:

1. You collect **data** with known outcomes.
2. A **learning algorithm** looks for patterns that connect the inputs to the outcomes.
3. The result is a **model** you can save and reuse.
4. You give the model new inputs and it **predicts** the outputs.

The next article, [How Machine Learning Works](/topics/machine-learning/how-machine-learning-works), walks through this loop in detail.

### Comparison

| | Traditional programming | Machine learning |
|---|---|---|
| You provide | Rules and data | Data and answers |
| You get | Answers | Rules (a model) |
| Best for | Clear, stable logic (tax calculation) | Fuzzy patterns (image recognition) |
| When things change | Edit the code | Retrain with new data |

## Real-World Examples

- **Email spam filters** that learn from messages users mark as junk.
- **Recommendations** on streaming and shopping sites.
- **Voice assistants** converting speech to text.
- **Fraud detection** that flags unusual card transactions.
- **Photo apps** that group pictures by the people in them.

## Practical Applications

As a web developer you can use ML to recommend related posts, tag support tickets automatically, predict which leads will convert, detect spam comments on a WordPress site, or forecast traffic. Often you will call a ready-made model through an API, but understanding the basics helps you choose and judge it.

## Code Examples

A tiny example: teach a model to predict whether a student passes based on hours studied.

```python
from sklearn.linear_model import LogisticRegression

# Data: hours studied (input) and result (1 = passed, 0 = failed)
hours = [[1], [2], [3], [4], [5], [6], [7], [8]]
passed = [0, 0, 0, 0, 1, 1, 1, 1]

model = LogisticRegression()
model.fit(hours, passed)          # learn the pattern from examples

print(model.predict([[2.5]]))     # likely [0]
print(model.predict([[6.5]]))     # likely [1]
```

Step by step: we never wrote a rule such as "5 hours or more means pass". The `fit` call found the dividing line from the examples, and `predict` applies it to new values.

## Related Terminology

- **Model** — the learned recipe that makes predictions.
- **Training** — the process of learning from data.
- **Inference** — using a trained model on new data.
- **Algorithm** — the method used to learn (for example a decision tree).
- **Dataset** — the collection of examples.

## Common Mistakes and Limitations

- **Thinking ML is magic.** It only finds patterns present in the data.
- **Bad or biased data.** A model trained on poor data gives poor results ("garbage in, garbage out").
- **Using ML when rules would do.** If the logic is simple and fixed, ordinary code is cheaper and easier to explain.
- **Expecting certainty.** ML outputs are predictions, and some will be wrong.
- **Forgetting that the world changes.** A model can become outdated as behavior shifts.

## Related Topics

[How Machine Learning Works](/topics/machine-learning/how-machine-learning-works), [Types of Machine Learning](/topics/machine-learning/types-of-machine-learning), [Traditional Programming vs AI](/topics/ai-fundamentals/traditional-programming-vs-ai), [Supervised Learning](/topics/machine-learning/supervised-learning).

## Summary

- Machine learning learns rules from examples rather than having them written by hand.
- The learned result is called a model, used to predict on new data.
- It shines on fuzzy, complex or changing problems.
- Quality of data decides quality of results.
- Use plain code when the rules are simple and stable.
