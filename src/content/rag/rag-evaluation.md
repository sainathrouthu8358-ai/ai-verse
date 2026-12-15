---
description: How to measure a RAG system: retrieval metrics like recall@k and MRR, generation metrics like faithfulness and answer relevance, and the pitfalls of using an LLM as judge.
difficulty: advanced
keywords: RAG evaluation, recall@k, MRR, faithfulness, groundedness, answer relevance, LLM-as-judge, golden dataset, hit rate
related: rag/advanced-rag-techniques, rag/retrieving-relevant-information, rag/response-generation, rag/building-a-rag-pipeline, generative-ai/ai-hallucinations
---

## Introduction

"It seems to work" is not a measurement. RAG systems fail quietly: the answer reads well but cites the wrong page. **RAG evaluation** gives you numbers so you can change a chunk size or add reranking and know whether things truly improved. The core idea is to evaluate the two halves separately: did we **find** the right material, and did we **use** it properly?

## Simple Definition

> **RAG evaluation** is testing retrieval quality and answer quality on a fixed set of questions with known good answers, so every change can be compared with a score.

## Why Is It Important?

- A wrong answer could come from retrieval or from generation; without separate metrics you debug blindly.
- Changes often help one question type and hurt another. Only a test set reveals this.
- Stakeholders need evidence before trusting a bot with customers.

## How Does It Work?

```flow
title: Evaluating both halves
Test questions -> Retrieval metrics (recall@k, MRR)
Test questions -> Generation metrics (faithfulness, answer relevance)
Scores -> Change one thing -> Re-run and compare
```

```mermaid
%% title: RAG evaluation loop: what is measured at each stage
flowchart TD
    G[("Golden dataset<br/>questions, expected answers, correct chunk ids")]:::store --> R["Run the RAG pipeline"]:::service
    R --> RT["Retrieval stage<br/>returned chunk ids"]:::service
    R --> GN["Generation stage<br/>answer + context"]:::ai
    RT --> RM["Retrieval metrics<br/>recall@k, precision@k, MRR"]:::neutral
    GN --> J["LLM-as-judge"]:::ai
    J --> GM["Generation metrics<br/>faithfulness, answer relevance,<br/>context relevance, correctness"]:::neutral
    RM --> SC["Scores"]:::service
    GM --> SC
    SC --> CH["Change one thing<br/>chunking, k, prompt, model"]:::human
    CH --> R
```

### Step 1: build a golden dataset

Collect 30 to 100 realistic questions. For each, record the expected answer and which document or chunk contains it. Use real user questions where possible; supplement with LLM-generated ones, reviewed by a human.

### Step 2: retrieval metrics

These need only the question and the known-correct chunk id; no LLM required.

| Metric | Meaning | Example |
|---|---|---|
| **Recall@k** (hit rate) | Fraction of questions where a correct chunk is in the top k | 42 of 50 questions: 0.84 |
| **Precision@k** | Fraction of the k returned chunks that are relevant | 2 of 5: 0.4 |
| **MRR** (mean reciprocal rank) | Average of 1/rank of the first correct chunk | Correct at rank 1, 2, 4: (1 + 0.5 + 0.25) / 3 = 0.58 |

Recall@k tells you if the answer was available at all; MRR tells you how high it ranked, which matters because models favour earlier chunks.

### Step 3: generation metrics

- **Faithfulness (groundedness):** is every claim in the answer supported by the retrieved context? This detects hallucination.
- **Answer relevance:** does the answer actually address the question, rather than being true but off-topic?
- **Context relevance:** how much of the retrieved context was useful?
- **Correctness:** does it match the reference answer?

These are usually scored by another LLM, called an **LLM-as-judge**.

### LLM-as-judge caveats

- Judges have biases: they prefer longer answers, their own writing style, and the first option shown.
- Scores can vary between runs; use temperature 0 and several samples.
- The judge can be wrong on specialised topics.
- **Calibrate:** hand-label 20 to 30 examples and check that the judge agrees with you before trusting it.
- Use a clear rubric ("list each claim, mark supported or not") instead of "rate 1 to 10".

## Real-World Examples

- A team raises chunk size and sees recall@5 rise from 0.78 to 0.86 but faithfulness fall, because the bigger chunks add noise. They settle in the middle.
- Adding a reranker lifts MRR from 0.52 to 0.68 with no change in recall, exactly as expected.
- A nightly job runs 60 questions after each content update and alerts if the scores drop.

## Practical Applications

Run evaluation before launch, on every pipeline change, and periodically on fresh real questions. Also log live thumbs-up/down feedback and review the failures weekly; they become new test cases.

## Code Examples

```python
def recall_at_k(results: list[list[str]], truth: list[set[str]], k: int) -> float:
    hits = sum(1 for got, want in zip(results, truth) if want & set(got[:k]))
    return hits / len(results)

def mrr(results: list[list[str]], truth: list[set[str]]) -> float:
    total = 0.0
    for got, want in zip(results, truth):
        for rank, chunk_id in enumerate(got, start=1):
            if chunk_id in want:
                total += 1 / rank
                break
    return total / len(results)

# results[i] = ids returned for question i, best first
results = [["c1", "c9", "c4"], ["c7", "c2", "c3"], ["c5", "c6", "c8"]]
truth = [{"c1"}, {"c3"}, {"c0"}]
print(recall_at_k(results, truth, k=3))  # 0.666...
print(mrr(results, truth))               # (1 + 1/3 + 0) / 3 = 0.444...
```

A simple faithfulness judge with the Anthropic SDK:

```python
import json
import anthropic

claude = anthropic.Anthropic()

def faithfulness(context: str, answer: str) -> dict:
    msg = claude.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=500,
        temperature=0,
        system='List each factual claim in the ANSWER and mark whether the CONTEXT supports it. '
               'Reply with JSON only: {"claims": [{"claim": "...", "supported": true}]}',
        messages=[{"role": "user", "content": f"CONTEXT:\n{context}\n\nANSWER:\n{answer}"}],
    )
    claims = json.loads(msg.content[0].text)["claims"]
    supported = sum(c["supported"] for c in claims)
    return {"score": supported / max(len(claims), 1), "claims": claims}
```

Step by step: the first functions compute retrieval scores from ids alone. The judge breaks the answer into claims and checks each against the context; the score is the supported fraction. In production, handle invalid JSON and retry.

## Related Terminology

- **Golden dataset:** questions with known good answers and sources.
- **Hit rate:** another name for recall@k in this setting.
- **Groundedness:** synonym for faithfulness.
- **Regression:** a change that makes results worse.
- **Judge model:** the LLM that scores outputs.

## Common Mistakes

- Evaluating only the final answer, so you cannot locate the fault.
- A tiny or unrealistic test set.
- Trusting an uncalibrated LLM judge.
- Tuning to the test set until it no longer predicts real performance; keep a held-out set.
- Changing several things at once.

## Related Topics

[Advanced RAG Techniques](/topics/rag/advanced-rag-techniques), [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information), [Response Generation](/topics/rag/response-generation), [AI Hallucinations](/topics/generative-ai/ai-hallucinations).

## Summary

- Evaluate retrieval and generation separately.
- Recall@k and MRR measure finding and ranking; faithfulness and answer relevance measure the answer.
- LLM judges are useful but biased; calibrate them against human labels.
- Use a golden dataset and compare before and after every change.
