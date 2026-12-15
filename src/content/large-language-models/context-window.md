---
description: The context window is the amount of text a model can consider at once. Learn what counts toward it, why chats forget, and how to manage it in real apps.
difficulty: beginner
keywords: context window, context length, token limit, chat history, truncation, summarization, RAG, memory
related: large-language-models/tokens-and-tokenization, large-language-models/self-attention, large-language-models/how-llms-work, ai-development/streaming-responses
---

## Introduction

An LLM has no memory of past conversations. Every time you call it, it only knows what you send in that request. The maximum amount of text it can take in and produce in one go is called the **context window**. Understanding it explains why chatbots "forget" and why long documents cause errors.

## Simple Definition

> The **context window** is the maximum number of tokens a model can handle in a single request, counting both your input and the model's output.

Think of a desk. The model can only work with papers on the desk. A bigger desk holds more, but it is not infinite, and everything on it adds cost.

## Why Is It Important?

- **Limits what you can send.** A very long contract or codebase may not fit.
- **Drives cost and speed.** You pay per token, and longer inputs are slower.
- **Explains forgetting.** Once old messages are dropped to make room, the model truly cannot see them.
- **Shapes app design.** Techniques like summarizing and retrieval exist because of it.

## How Does It Work?

Sizes are measured in [tokens](/topics/large-language-models/tokens-and-tokenization), not words; as a rough rule in English, a token is a bit under one word. Providers publish each model's limit, which has grown over time and differs between models, so always check current documentation.

What counts toward the limit:

```mermaid
%% title: Everything shares one context window
flowchart TD
    subgraph CW["Context window (measured in tokens)"]
        direction TB
        S1["System instructions"]:::service
        S2["Chat history"]:::store
        S3["Retrieved documents"]:::store
        S4["Your new message"]:::client
        S5["Model's reply"]:::ai
    end
    CW --> L{"All of it fits within the limit?"}
    L -- "Yes" --> OK(["Model can respond"]):::ok
    L -- "No" --> TR["Trim history or shorten input"]:::fail
```

In a chat app, your server resends the whole conversation each turn, because the model is stateless. So the input grows every turn until you must trim it.

### Why is there a limit at all?

The model was trained on sequences up to a certain length, and [self-attention](/topics/large-language-models/self-attention) compares every token with every other, so compute and memory grow quickly with length. Engineers keep extending limits, but costs and quality trade-offs remain.

### Bigger is not automatically better

Models can use information at the start or end of a long input more reliably than information buried in the middle, and irrelevant text can distract. Test with your own data.

## Real-World Examples

- **Support chatbot.** After 50 messages, early details such as the order number could be dropped unless you keep them.
- **Document Q&A.** A 300-page manual may not fit; you send only relevant sections.
- **Code assistant.** It can only see the files your tool chooses to include.

## Practical Applications

Common strategies:

| Strategy | Idea | Trade-off |
|---|---|---|
| Truncate old messages | Keep the most recent N | Loses early details |
| Summarize history | Replace old turns with a short summary | Summary may omit facts |
| Retrieval (RAG) | Fetch only relevant passages | Needs a search setup |
| Pin key facts | Always keep instructions and user profile | Uses part of the budget |

### Code example: trimming history

This server-side JavaScript keeps the system message plus as many recent messages as fit an approximate token budget. It estimates tokens with a rough characters-divided-by-four rule; for accuracy use your provider's token counting.

```js
function estimateTokens(text) {
  return Math.ceil(text.length / 4); // rough English estimate
}

function trimHistory(systemMessage, messages, budget) {
  let used = estimateTokens(systemMessage.content);
  const kept = [];
  // walk from newest to oldest
  for (let i = messages.length - 1; i >= 0; i--) {
    const cost = estimateTokens(messages[i].content);
    if (used + cost > budget) break;
    kept.unshift(messages[i]);
    used += cost;
  }
  return [systemMessage, ...kept];
}
```

Step by step: start with the system message's cost, loop backward from the newest message, stop when the budget is reached, and return the system message followed by the kept messages in original order. Leave headroom in the budget for the model's reply.

## Related Terminology

| Term | Meaning |
|---|---|
| Token | Unit of text counted by the limit |
| Max output tokens | Cap on reply length |
| Truncation | Cutting text to fit |
| Stateless | Model keeps nothing between requests |
| RAG | Retrieving relevant text to include in the prompt |

## Common Mistakes/Limitations

- **Forgetting the output counts too.** Filling the window with input leaves no room to answer.
- **Assuming the model remembers earlier chats.** Only what you resend is visible.
- **Stuffing everything in.** More text means more cost, latency and distraction.
- **Hard-coding limits.** They differ by model and change; read provider docs.

## Related Topics

- [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)
- [How LLMs Work](/topics/large-language-models/how-llms-work)
- [Self-Attention](/topics/large-language-models/self-attention)
- [Prompt Processing](/topics/large-language-models/prompt-processing)

## Summary

The context window is the per-request budget of tokens for everything the model sees and writes. Because models are stateless, your application must decide what to keep, trim, summarize or retrieve within that budget.
