---
description: Understand why AI models confidently state false things and learn practical ways to reduce hallucinations in chatbots and apps.
difficulty: beginner
keywords: hallucination, fabrication, grounding, RAG, verification, citations, temperature, reliability
related: rag/introduction-to-rag, rag/why-rag, generative-ai/text-generation, prompt-engineering/introduction-to-prompt-engineering
---

## Introduction

Imagine a very confident colleague who never says "I don't know". Ask about a policy that does not exist and they invent a plausible answer, in a polished tone. AI chatbots can behave exactly like this. We call it a **hallucination**.

For anyone building a customer-facing chatbot or content tool, this is the most important limitation to understand.

## Simple Definition

> An **AI hallucination** is output that sounds fluent and confident but is false, fabricated or unsupported by the provided information.

Examples: a made-up citation, a function that does not exist in a library, a refund policy your company never had, or a wrong date.

## Why Is It Important?

- **Trust:** one wrong answer from a support bot can damage a brand.
- **Legal and financial risk:** wrong advice about prices, medical, legal or compliance matters can cause real harm.
- **Hidden failures:** hallucinations look just like correct answers, so you cannot spot them by tone.
- **Design impact:** it decides whether you need retrieval, human review or guardrails.

## How Does It Work?

Why does it happen? A language model is trained to predict the most plausible next word, not to look facts up. It stores patterns, not a database of verified truths. When it lacks the knowledge, it still produces the most likely-sounding continuation.

Common causes:

1. **Gaps in knowledge.** Rare topics, recent events or private company data were not in training data.
2. **Plausibility over truth.** Fluent text is rewarded; "I'm not sure" is a less common pattern.
3. **Ambiguous or leading prompts.** "Why is product X better than Y?" assumes it is.
4. **Long or messy context.** Important details get lost or mixed up.
5. **Randomness.** Higher **temperature** settings (a creativity dial) make unlikely words more probable.

```flow
title: How a hallucination forms
Question about unknown fact -> Model has no reliable knowledge -> Predicts plausible-sounding words -> Fluent but false answer
```

## Real-World Examples

- **Support chatbot:** invents a 60-day return window when the real policy is 30 days.
- **Content tool:** cites a research paper with a realistic title that does not exist.
- **Code assistant:** calls a WordPress function that sounds right but is not in the API.
- **Summarizer:** adds a detail that was not in the original document.
- **Product descriptions:** claims a waterproof rating the item does not have.

## Practical Applications

Ways to reduce, not eliminate, hallucinations:

| Technique | How it helps |
|---|---|
| **Grounding with RAG** | Retrieve your real documents and tell the model to answer only from them. See [Introduction to RAG](/topics/rag/introduction-to-rag) |
| **Allow "I don't know"** | Explicitly permit refusal when information is missing |
| **Ask for quotes or sources** | Require evidence you can check |
| **Lower temperature** | Reduces random wandering for factual tasks |
| **Structured outputs** | Constrain answers to known options, such as product IDs |
| **Verification** | Check claims against a database, code tests or a second pass |
| **Human review** | Keep people in the loop for high-stakes content |

```mermaid
%% title: Reducing hallucinations: ground, verify, review
flowchart TD
    Q(["User question"]):::client --> R["Ground: retrieve real documents with RAG"]:::service
    R --> M["Model answers from them, may say I don't know"]:::ai
    M --> V{"Claims check out against sources or database?"}
    V -- "Yes" --> H{"High-stakes content?"}
    V -- "No" --> F["Fall back: refuse or ask a human"]:::human
    H -- "No" --> A(["Deliver answer"]):::ok
    H -- "Yes" --> HR["Human review"]:::human
    HR --> A
```

## Code Examples

A prompt pattern that grounds the model in supplied text and permits refusal. This Python example runs on the server; the key comes from an environment variable.

```python
# pip install anthropic
import os
from anthropic import Anthropic

client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

policy = """Returns: items can be returned within 30 days with a receipt.
Shipping: free over $50. Gift cards are non-refundable."""

def answer(question: str) -> str:
    system = (
        "You are a support assistant. Answer ONLY using the text inside "
        "<policy> tags. If the answer is not there, reply exactly: "
        "\"I don't have that information.\" Quote the relevant sentence."
    )
    user = f"<policy>{policy}</policy>\n\nQuestion: {question}"
    msg = client.messages.create(
        model=os.environ["MODEL_NAME"],  # choose a current model
        max_tokens=300,
        temperature=0,  # keep factual answers stable
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    return msg.content[0].text

print(answer("Can I return a gift card?"))
print(answer("Do you ship to Mars?"))  # should refuse
```

Step by step: the policy text is the only allowed source. The system prompt forbids outside knowledge and gives an exact refusal phrase. Requiring a quote makes errors easier to spot. Temperature 0 reduces randomness. The second question tests that the model refuses instead of inventing. Always test with questions whose answers are missing.

## Related Terminology

- **Grounding:** tying answers to trusted source material.
- **Fabrication:** inventing facts, citations or quotes.
- **Temperature:** a setting controlling randomness.
- **Faithfulness:** whether an answer stays true to the provided sources.
- **Guardrails:** rules or checks that restrict outputs.
- **Knowledge cutoff:** the date after which the model learned nothing.

## Common Mistakes/Limitations

- **Believing confidence means correctness.** Tone is not evidence.
- **Thinking a better model removes the problem.** Newer models hallucinate less, but none are immune.
- **Thinking RAG fixes everything.** Poor retrieval or ignoring sources can still produce wrong answers.
- **No testing.** Build a list of tricky questions and re-run it whenever you change prompts or models.
- **Hiding uncertainty from users.** Show sources and say the assistant can make mistakes.
- **Automating high-stakes decisions.** Keep human approval for legal, medical, financial and safety content.

## Related Topics

- [Introduction to RAG](/topics/rag/introduction-to-rag)
- [Why RAG Is Needed](/topics/rag/why-rag)
- [Text Generation](/topics/generative-ai/text-generation)
- [Introduction to Prompt Engineering](/topics/prompt-engineering/introduction-to-prompt-engineering)

## Summary

Hallucinations happen because language models predict plausible text rather than retrieve verified facts. They cannot be fully removed, but you can reduce them with grounding in your own documents, permission to say "I don't know", source quotes, low temperature, verification and human review. Always design your product assuming the model will sometimes be wrong.
