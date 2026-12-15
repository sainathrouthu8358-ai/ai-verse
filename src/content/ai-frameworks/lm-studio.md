---
description: Learn what LM Studio is, a desktop app for downloading and chatting with local models, including its OpenAI-compatible local server.
difficulty: beginner
keywords: LM Studio, local LLM, desktop app, GGUF, OpenAI-compatible, local server, offline, quantization
related: ai-frameworks/ollama, ai-frameworks/hugging-face-transformers, ai-models/open-weight-vs-proprietary-models, large-language-models/quantization
---

## Introduction

Running a model locally used to mean terminals, Python environments and guesswork about file formats. **LM Studio** offers a graphical alternative: a desktop application where you search for a model, download it, and start chatting, much like using a normal app.

## Simple Definition

> **LM Studio** is a desktop application for discovering, downloading and running open models on your own computer, with a chat interface and an optional local API server.

## Why Is It Important?

- **Low barrier.** No command line is required to try a local model.
- **Hardware awareness.** The app helps you see which model files are likely to fit your machine.
- **Developer-friendly server.** It can expose a local server compatible with the OpenAI API style, so code written for a hosted service can often be pointed at your own computer by changing the base URL.
- **Privacy and cost.** As with other local tools, prompts stay on your device and there are no per-token charges.

## How Does It Work?

```mermaid
%% title: From download to your own app
flowchart TD
    CAT["Search model catalog"]:::client --> DL["Download a quantized model file"]:::external
    DL --> LD["Load it into memory"]:::service
    LD --> CHAT(["Chat in the app"]):::ok
    LD --> SRV["Start local server"]:::service
    SRV --> APP(["Your code sends OpenAI-style requests"]):::client
```

Key concepts:

- **Model catalog.** A built-in browser over models from public hubs such as [Hugging Face](/topics/ai-models/hugging-face).
- **Quantized files.** Models usually arrive in compressed variants (a common format family is GGUF). Smaller variants use less memory but may lose some quality. See [Quantization](/topics/large-language-models/quantization).
- **Settings.** Controls such as the system prompt, context length and how much of the model to place on the GPU.
- **Local server.** A switch in the app starts a server on your machine that accepts requests in the familiar chat-completions style.

## Code Examples

The exact port and available options are shown inside the app, so treat the address below as an example and confirm it there. The idea is to reuse an OpenAI-style client with a different base URL:

```js
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "http://localhost:1234/v1", // confirm in LM Studio's server tab
  apiKey: "not-needed-locally",
});

const reply = await client.chat.completions.create({
  model: "<model-name-shown-in-the-app>",
  messages: [{ role: "user", content: "Give me three names for a coffee app." }],
});
console.log(reply.choices[0].message.content);
```

## Real-World Examples

- A writer drafting with a model that never uploads their manuscript.
- A developer building a feature locally before switching to a hosted model for production.
- A student comparing how different model sizes answer the same prompt.

## Practical Applications

Use LM Studio to compare several models on your own prompts, to prototype an app against a free local endpoint, or to work offline.

## Related Terminology

| Term | Meaning |
|---|---|
| GGUF | A file format commonly used for quantized local models |
| Base URL | The address your client sends requests to |
| GPU offload | Running part or all of the model on the graphics card for speed |
| Context length | The maximum amount of text the model handles at once |

## Common Mistakes and Limitations

- **Downloading a model that is too large.** Check available memory first.
- **Assuming full API compatibility.** Compatible does not mean identical; some features, such as certain tool-calling behaviours, may differ by model and version.
- **Judging local models by the biggest hosted ones.** Expect differences in reasoning and instruction following.
- **Leaving the server open.** Keep it bound to your own machine unless you understand the risks.
- **Overlooking licences** attached to individual models.

## Related Topics

- [Ollama](/topics/ai-frameworks/ollama)
- [Hugging Face Transformers](/topics/ai-frameworks/hugging-face-transformers)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [Quantization](/topics/large-language-models/quantization)

## Summary

LM Studio is the friendliest way to run open models locally: browse, download, chat, and optionally serve an OpenAI-style API to your own code. It shares the strengths and limits of all local tools: privacy and no usage fees, but constrained by your hardware.
