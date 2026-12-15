---
description: Learn how temperature and top-p control whether an LLM gives predictable or creative output, and how to choose settings for your application.
difficulty: intermediate
keywords: temperature, top-p, nucleus sampling, top-k, sampling, randomness, determinism, creativity, probability distribution
related: large-language-models/how-llms-work, large-language-models/llm-inference, generative-ai/ai-hallucinations, prompt-engineering/structured-output
---

## Introduction

Ask a chatbot the same question twice and you may get two different answers. That is not a bug. It is controlled by **sampling settings** such as **temperature** and **top-p**. These two knobs decide how adventurous the model is when picking the next token.

## Simple Definition

> **Temperature** controls how much randomness the model uses when choosing the next token. **Top-p** limits the choice to the smallest group of likely tokens whose probabilities add up to p.

## Why Is It Important?

Different jobs need different behaviour:

- A support bot quoting a refund policy should be steady and predictable.
- A marketing assistant brainstorming product names should be varied.
- A data-extraction step feeding your code should be as repeatable as possible.

The same model can serve all three just by changing these settings.

## How Does It Work?

At every step, the model does not pick a word directly. It scores every token in its vocabulary and turns the scores into **probabilities**. For example, after "The customer was very", it might give: "happy" 40%, "satisfied" 25%, "upset" 15%, and a long tail of unlikely tokens. Then a token is **sampled** from that distribution. See [LLM Inference](/topics/large-language-models/llm-inference) for the full generation loop.

### Temperature

Temperature reshapes the probabilities before sampling:

| Temperature | Effect | Good for |
|---|---|---|
| Low (near 0) | Sharpens the distribution; the top token wins almost always | Extraction, classification, factual Q&A, code |
| Medium | Balanced | General chat |
| High | Flattens the distribution; unlikely tokens get a real chance | Brainstorming, creative writing |

At or near zero, the model is close to deterministic: it picks the most likely token each time. Note that even then, identical outputs are not strictly guaranteed on every provider.

### Top-p (nucleus sampling)

Instead of reshaping probabilities, top-p cuts off the tail. With top-p = 0.9, the model sorts tokens from most to least likely, keeps adding them until their combined probability reaches 90%, throws away the rest, and samples from what is left.

```mermaid
%% title: From scores to a sampled token
flowchart TD
    L["Model scores for every token"]:::ai --> T["Temperature reshapes the probabilities"]:::service
    T --> SO["Sort tokens from most to least likely"]:::service
    SO --> K["Keep adding tokens until total reaches the top-p value"]:::service
    K --> DR["Drop the remaining tail"]:::fail
    K --> SM["Sample from the kept group"]:::service
    SM --> OUT(["Next token"]):::ok
```

This avoids bizarre low-probability tokens while still allowing variety when many options are reasonable. When the model is very sure, the kept group is tiny. When unsure, it is wider.

### Top-k

Some APIs also offer **top-k**, which keeps only the k most likely tokens. It is simpler but less adaptive than top-p.

## Real-World Examples

- **FAQ chatbot:** low temperature so the same question gets the same trustworthy answer.
- **Product description generator:** moderate-to-high temperature so 50 similar products do not all read identically.
- **Invoice field extraction:** lowest temperature, since you want the same JSON shape every run.

## Practical Applications

- Adjust **one knob at a time**. Many providers advise changing temperature or top-p, not both.
- Use low values when output feeds other code, and pair them with [structured output](/topics/prompt-engineering/structured-output).
- Use higher values to generate several different options for a user to pick from.
- Parameter names, ranges and defaults differ between providers, and some newer models fix or ignore them (reasoning models often do). Always check the current docs.

## Code Examples

A server-side request body typically looks like this. Field names follow a common convention, but confirm yours in your provider's docs.

```js
// Illustrative request body, built on your server (never in the browser)
const body = {
  model: "your-chosen-model",
  temperature: 0.2, // low: steady, factual answers
  top_p: 1,         // leave at default while tuning temperature
  messages: [{ role: "user", content: "Summarise our returns policy." }],
};
```

Here `temperature: 0.2` makes the reply consistent, and leaving `top_p` alone follows the "one knob at a time" rule. Send this from your backend with your API key kept in an environment variable.

## Related Terminology

- **Sampling:** choosing the next token from the probability distribution.
- **Greedy decoding:** always choosing the single most likely token.
- **Determinism:** getting the same output for the same input.
- **Logits:** the raw scores before they become probabilities.

## Common Mistakes and Limitations

- **Thinking low temperature removes hallucinations.** It makes output steadier, not more truthful. See [AI Hallucinations](/topics/generative-ai/ai-hallucinations).
- **High temperature for facts.** More randomness means more chances to drift into errors.
- **Changing both settings at once**, which makes results hard to reason about.
- **Expecting exact repeatability.** Hardware and provider details can still cause small differences.

## Related Topics

- [How LLMs Work](/topics/large-language-models/how-llms-work)
- [LLM Inference](/topics/large-language-models/llm-inference)
- [AI Hallucinations](/topics/generative-ai/ai-hallucinations)

## Summary

The model ranks possible next tokens by probability, and sampling picks one. Temperature makes that pick more or less random, and top-p trims the unlikely tail. Use low settings for facts and structured work, higher ones for creativity, tune one knob at a time, and check provider docs for supported values.
