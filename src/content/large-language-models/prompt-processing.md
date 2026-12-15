---
description: Follow your prompt from the moment you press send to the first generated token. Learn about templates, tokenization, the prefill phase, the KV cache and why long prompts add delay.
difficulty: intermediate
keywords: prompt processing, prefill, time to first token, KV cache, prompt caching, chat template, latency, tokenization
related: large-language-models/tokens-and-tokenization, large-language-models/llm-inference, large-language-models/context-window, ai-development/streaming-responses
---

## Introduction

When you send a prompt, there is a short pause before the first word of the answer appears. That pause is not the model "thinking" in a human sense. It is the model reading your entire prompt. This stage is called **prompt processing**, or **prefill**, and understanding it explains many latency and cost surprises.

## Simple Definition

> **Prompt processing** is everything that happens between receiving your input and producing the first output token: building the full prompt, tokenizing it, and running the whole thing through the model once to prepare for generation.

## Why Is It Important?

- It determines **time to first token**, the delay users feel before anything appears.
- Long prompts (big documents, long chat history, many retrieved passages) make this delay longer.
- It is where **prompt caching** can save money and time.
- It shows why trimming unnecessary context is a real optimisation, not just tidiness.

## How Does It Work?

```mermaid
%% title: Life of a prompt: prefill then decode
flowchart TD
    subgraph PRE["Prefill: all prompt tokens in parallel"]
        direction TB
        A1["App assembles messages"]:::service --> A2["Chat template adds roles and markers"]:::service
        A2 --> A3["Tokenizer: text to token IDs"]:::service
        A3 --> A4["Model reads all tokens at once"]:::ai
        A4 --> A5[("KV cache stored")]:::store
    end
    subgraph DEC["Decode: one token at a time"]
        direction TB
        B1["Generate first token"]:::ai --> B2["Generate next token, reusing the KV cache"]:::ai
        B2 -- "Repeat until done" --> B2
    end
    A5 --> B1
```

1. **Assembly.** Your application combines the system prompt, earlier conversation turns, any retrieved documents and the new user message.
2. **Templating.** The provider wraps this in the special format the model was trained on, with markers for who said what. You usually never see this.
3. **Tokenization.** Text becomes token IDs. See [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).
4. **Prefill.** The model processes all prompt tokens in one parallel pass. GPUs are good at this, so it is much faster per token than generation.
5. **KV cache.** While reading, the model stores intermediate attention results (the "keys" and "values" for each token) so it does not recompute them for every new token it writes.
6. **First token.** The model outputs the first token, and the generation loop begins (covered in [LLM Inference](/topics/large-language-models/llm-inference)).

### Prefill versus decode

| | Prefill (prompt processing) | Decode (generation) |
|---|---|---|
| Work | Reads all input tokens together | Produces one token at a time |
| Parallel? | Yes | No, each token depends on the previous |
| Grows with | Prompt length | Answer length |
| Felt by user as | Wait before first word | Typing speed |

### Prompt caching

Many apps send the same long prefix every time: a big system prompt, tool descriptions or a reference document. Some providers can reuse the processed result of an unchanged prefix, making repeated requests faster and cheaper. Rules about what is cacheable and how it is billed vary, so read your provider's docs. A common design tip: put stable content first and changing content (the user's question) last.

## Real-World Examples

- **Support chatbot with a 2,000-word policy in its system prompt:** without caching, every message re-reads the policy. With caching, only the new message is fresh work.
- **"Chat with a PDF":** uploading a long file makes the first reply slower than later ones.
- **Code assistant:** sending the whole repository on every keystroke would be slow, so tools choose which files to include.

## Practical Applications

- Keep prompts lean: send what is needed, not everything available.
- Order prompts as stable prefix first, dynamic part last, to benefit from caching.
- Use [streaming](/topics/ai-development/streaming-responses) so users see output as soon as prefill ends.
- Measure time to first token separately from total time. They have different causes.

## Related Terminology

- **Prefill:** the parallel reading phase.
- **Time to first token (TTFT):** delay until the first output token.
- **KV cache:** stored attention data from earlier tokens.
- **Chat template:** the model-specific message format.

## Common Mistakes and Limitations

- **Blaming the model for slow starts** when the real cause is a huge prompt.
- **Stuffing the context** with irrelevant text, which costs money and can distract the model.
- **Breaking cache reuse** by putting changing data (like a timestamp) at the start of the prompt.
- **Assuming the window is free.** Everything within the [context window](/topics/large-language-models/context-window) still has to be processed and billed.

## Related Topics

- [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)
- [Context Window](/topics/large-language-models/context-window)
- [LLM Inference](/topics/large-language-models/llm-inference)
- [Streaming AI Responses](/topics/ai-development/streaming-responses)

## Summary

Before answering, an LLM must read your whole prompt: your app assembles it, a template formats it, a tokenizer converts it, and a parallel prefill pass builds a KV cache. Longer prompts mean a longer wait for the first token. Keep prompts lean, put stable content first, and use caching where your provider supports it.
