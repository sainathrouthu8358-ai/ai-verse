---
description: Learn how language models write text one token at a time, what you can control, and how to call a text generation API safely from a server.
difficulty: beginner
keywords: text generation, LLM, token, next-token prediction, temperature, max tokens, API, chatbot
related: generative-ai/how-generative-ai-works, large-language-models/tokens-and-tokenization, large-language-models/temperature-and-top-p, generative-ai/ai-hallucinations
---

## Introduction

Text generation is the most widely used form of generative AI. Chatbots, email assistants, summarizers and writing tools all rely on it. If you have ever watched a chatbot reply appear word by word, you have seen the process happening live.

## Simple Definition

> **Text generation** is when a language model writes new text by repeatedly predicting the most suitable next **token** (a small chunk of text) given everything so far.

A token is roughly a word or part of a word. "Unbelievable" might be split into a few tokens; short common words are usually one.

## Why Is It Important?

Almost every business has text work: support replies, descriptions, documentation, reports, translations. Text generation handles a first draft quickly, so people edit instead of starting from a blank page. It is also the foundation for AI assistants that follow instructions, answer questions and write code.

## How Does It Work?

```mermaid
%% title: Generating text token by token
flowchart TD
    P(["Your prompt"]):::client --> T["Split into tokens"]:::service
    T --> M["Model scores every possible next token"]:::ai
    M --> S["Sample one token: temperature and top-p"]:::service
    S --> A["Append token to the text"]:::service
    A --> D{"Stop signal or max tokens reached?"}
    D -- "No" --> M
    D -- "Yes" --> O(["Finished reply"]):::ok
```

1. **Tokenize.** Your prompt is split into tokens and converted into numbers.
2. **Predict.** The model calculates a probability for each possible next token. "The capital of France is" gives "Paris" a very high score.
3. **Sample.** One token is chosen. Settings influence the choice:
   - **Temperature:** low values pick the most likely tokens (steady, factual); high values allow surprising choices (creative, riskier).
   - **Top-p:** only considers the smallest group of tokens whose probabilities add up to a chosen amount.
   - **Max tokens:** a hard limit on the length of the reply.
4. **Repeat.** The new token joins the text and the model predicts the next one, until it produces a stop signal or hits the limit.

Models able to do this are called **large language models (LLMs)**. Chat versions are further trained to follow instructions and hold conversations. The model can only look at a limited amount of text at once, called its **context window**.

## Real-World Examples

- **Support chatbot:** answers questions using your help-centre content.
- **E-commerce:** drafts product descriptions in a consistent brand voice.
- **WordPress:** suggests post titles, meta descriptions and excerpts.
- **Business software:** summarizes long email threads or meeting transcripts.
- **Localization:** translates interface text and product pages.

## Practical Applications

- Summarizing, rewriting, expanding or changing the tone of content.
- Extracting structured data (for example turning an invoice into JSON).
- Classifying text, such as tagging tickets by topic.
- Question answering over your own documents when you provide relevant text in the prompt.

## Code Examples

This Node.js example calls an LLM through the Anthropic SDK to write a product description. The same pattern applies to other providers' SDKs. It must run on a **server** (an API route or backend), never in browser code, because the API key is a secret.

```javascript
// npm install @anthropic-ai/sdk
import Anthropic from "@anthropic-ai/sdk";

// The key is read from an environment variable on the server.
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function describeProduct(product) {
  const message = await client.messages.create({
    model: process.env.LLM_MODEL,   // set the model name in config, not in code
    max_tokens: 300,                 // upper limit on reply length
    temperature: 0.7,                // some creativity
    system: "You write short, friendly e-commerce product descriptions.",
    messages: [
      {
        role: "user",
        content: `Write a 2-sentence description for: ${product.name}. Features: ${product.features.join(", ")}`,
      },
    ],
  });

  // The reply is a list of content blocks; take the first text block.
  return message.content[0].text;
}
```

Step by step:

1. Create a client with the key from an environment variable.
2. Choose a model name from configuration so you can change it without editing code.
3. The **system** message sets the role and style; the **user** message holds the task.
4. `max_tokens` caps length and cost; `temperature` sets how varied the writing is.
5. Read the text from the response and return it to your frontend.

In a real site, your frontend calls your own endpoint, and only that endpoint talks to the AI provider. Add validation, rate limiting and error handling around it.

## Related Terminology

- **Prompt:** the instructions and context you send.
- **System prompt:** background instructions that set behaviour.
- **Completion / response:** the text the model returns.
- **Streaming:** receiving tokens as they are produced, so users see text appear immediately.
- **Context window:** the maximum text the model can consider at once.

## Common Mistakes/Limitations

- **Calling the API from the browser** and exposing your key.
- **Trusting facts.** Models can make up details (see [AI Hallucinations](/topics/generative-ai/ai-hallucinations)). Provide source text and verify important claims.
- **Vague prompts.** "Write something about shoes" gives generic output; state audience, length, tone and format.
- **No length limits.** Long outputs cost more and are slower.
- **Sending sensitive data** without checking the provider's privacy terms.
- **Assuming consistency.** The same prompt can produce different text each time.

## Related Topics

[How Generative AI Works](/topics/generative-ai/how-generative-ai-works), [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization), [Temperature and Top-P](/topics/large-language-models/temperature-and-top-p), [Code Generation](/topics/generative-ai/code-generation), [AI Hallucinations](/topics/generative-ai/ai-hallucinations).

## Summary

- Text generation predicts one token at a time, repeatedly, to form sentences.
- Temperature, top-p and max tokens control style and length.
- Use it for drafting, summarizing, translating and extracting information.
- Call APIs from the server, keep keys secret, and review outputs for accuracy.
