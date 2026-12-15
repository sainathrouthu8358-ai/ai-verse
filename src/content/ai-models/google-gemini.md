---
description: Google's Gemini model family and the app: what it is, how developers access it, its multimodal strengths and how it compares.
difficulty: beginner
keywords: Google Gemini, multimodal, Google DeepMind, Vertex AI, Gemini API, long context, Google Cloud
related: ai-models/google-ai-studio, ai-models/openai-gpt, ai-models/anthropic-claude, ai-models/comparing-different-ai-models
---

## Introduction

Gemini is Google's family of AI models, built by Google DeepMind. The name also covers the Gemini chat app. For developers, the key point is that Gemini was designed from the start to handle several kinds of input, not only text.

## Simple Definition

> **Gemini** is Google's family of **multimodal** models, meaning they can work with text, images, audio and video, and produce text (and in some variants images or audio).

## Why Is It Important?

- It is one of the three or four major proprietary model families, so you will meet it in most comparisons.
- It integrates with Google products and Google Cloud, which matters if your company already uses them.
- Strong multimodal and long-document handling make it a natural pick for tasks involving files, screenshots, and media.

## How Does It Work?

Like other large language models, Gemini is a Transformer trained on large datasets and then tuned to follow instructions. Google offers it in tiers, in the same way other providers do:

| Tier idea | Typical purpose |
|---|---|
| Large, most capable | Complex reasoning, coding, analysis |
| Fast, cost-efficient | High-volume, low-latency tasks |
| Very small / on-device | Running on phones or edge devices |
| Specialised variants | Image generation, speech, embeddings, live audio |

Exact model names, context sizes and prices change frequently. Consult Google's official documentation for the current lineup.

### Two ways developers access it

```flow
title: Gemini access routes
Prototype or small app -> Gemini API with an API key -> Gemini models
Enterprise on Google Cloud -> Vertex AI with Google Cloud auth -> Gemini models
```

- **Gemini API:** simplest route. You get a key from [Google AI Studio](/topics/ai-models/google-ai-studio) and call it with an SDK or REST.
- **Vertex AI:** Google Cloud's platform, adding enterprise features such as cloud IAM, regional controls and integration with other cloud services.

## Real-World Examples

- Upload a PDF or a long report and ask for a summary with citations to sections.
- Send a screenshot of a UI and ask for the HTML and CSS to rebuild it.
- Transcribe and summarise a recorded meeting.
- Extract data from photos of receipts into JSON.

## Practical Applications

Good fits include document and image understanding, video analysis, multilingual tasks, coding assistance, and apps tied to Google Workspace or Google Cloud. Gemini models have generally been offered with large context windows, which helps when you want to pass big documents directly, though you should check current limits and still consider [RAG](/topics/rag/introduction-to-rag) for large collections.

## Code Examples

A minimal server-side call using the official JavaScript SDK:

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: process.env.GEMINI_MODEL!, // choose a current model from Google's docs
  contents: "Explain responsive images in two sentences.",
});

console.log(response.text);
```

Keep the key on the server.

## Common Mistakes/Limitations

- **Mixing up products:** the Gemini app, the Gemini API and Vertex AI have different access, billing and data terms.
- **Assuming a large context window means perfect recall.** Models can still miss details in very long inputs.
- **Using old SDKs.** Google has changed its client libraries over time; follow the current quickstart.
- **Ignoring free-tier terms.** Free usage may be subject to different data-use rules and low rate limits. Read them before sending sensitive data.
- **Expecting identical behaviour** to other providers. Prompts often need retuning.

## Related Terminology

- **Multimodal:** works across text, images, audio and video.
- **Context window:** how much input fits in one request.
- **Grounding:** connecting answers to sources, such as web search.
- **Vertex AI:** Google Cloud's managed AI platform.

## Related Topics

- [Google AI Studio](/topics/ai-models/google-ai-studio)
- [OpenAI and GPT Models](/topics/ai-models/openai-gpt)
- [Anthropic Claude](/topics/ai-models/anthropic-claude)
- [Comparing Different AI Models](/topics/ai-models/comparing-different-ai-models)
- [Introduction to RAG](/topics/rag/introduction-to-rag)

## Summary

Gemini is Google's multimodal model family, reachable through the Gemini API for quick builds or Vertex AI for enterprise needs. Its strengths are working with mixed media and large inputs and fitting into Google's ecosystem. Verify current models, limits and pricing in Google's documentation, and keep API keys on the server.
