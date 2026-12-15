---
description: Learn how Ollama lets you download and run open language models on your own computer, with a simple CLI and a local HTTP API.
difficulty: beginner
keywords: Ollama, local LLM, open models, ollama run, localhost 11434, privacy, offline, quantization
related: ai-frameworks/lm-studio, ai-frameworks/hugging-face-transformers, ai-models/open-weight-vs-proprietary-models, large-language-models/quantization
---

## Introduction

Most AI examples call a hosted API: your text travels to a company's servers. Sometimes that is not ideal. You may be offline, working with private data, or just want to experiment without paying per request. **Ollama** makes it easy to run open models directly on your own machine.

## Simple Definition

> **Ollama** is a tool that downloads open-weight language models and runs them locally, offering both a command-line chat and a local HTTP API.

## Why Is It Important?

- **Privacy.** Prompts stay on your computer.
- **No per-token bills.** You pay in hardware and electricity instead.
- **Offline work.** Useful for travel or restricted networks.
- **Great for learning.** You can experiment freely, with no API key.
- **Drop-in development target.** Your app talks to a local server the same way it would talk to a hosted one.

## How Does It Work?

Ollama runs a background server on your machine. The command-line tool and your code both talk to it. Models are pulled from a library and stored locally, usually in a compressed ("quantized") form so they fit in normal memory. [Quantization](/topics/large-language-models/quantization) stores a model's numbers with fewer bits, trading a little quality for much smaller size.

```mermaid
%% title: Local model setup with Ollama
flowchart TD
    I(["Install Ollama"]):::client --> PU["Pull a model: first run downloads it"]:::service
    PU --> SV["Local server at localhost:11434"]:::service
    SV --> CLI["CLI chat"]:::client
    SV --> APP["Your app via HTTP"]:::client
```

Core ideas:

- **Model library.** Named models with size variants; bigger variants need more RAM or GPU memory.
- **Modelfile.** A small text file that customises a model with a system prompt or parameters.
- **Local API.** An HTTP interface on port 11434, plus compatibility endpoints that resemble the OpenAI API, so some existing client code can be pointed at it.

```mermaid
%% title: Local model serving versus a cloud API
flowchart TD
    APP(["Your app"]):::client -- "HTTP to localhost:11434" --> OL["Ollama server"]:::service
    OL --> RT["Model runtime: local quantized model"]:::ai
    RT --> HW["Your GPU or CPU and RAM"]:::external
    APP -. "HTTPS over the internet" .-> CL["Cloud model API"]:::external
```

## Code Examples

Chat in the terminal (the model name is a placeholder; pick one from the library):

```bash
ollama run <model>
```

Start the server explicitly if it is not already running:

```bash
ollama serve
```

Once the server is up, you can call it from JavaScript. Check the official API documentation for the current request shape before relying on this:

```js
const res = await fetch("http://localhost:11434/api/generate", {
  method: "POST",
  body: JSON.stringify({ model: "<model>", prompt: "Explain CSS grid in one sentence.", stream: false }),
});
const data = await res.json();
console.log(data.response);
```

## Real-World Examples

- Summarising confidential notes without sending them anywhere.
- Testing prompts and app logic during development at no cost.
- Running a small assistant on an air-gapped or offline machine.

## Practical Applications

Use it as a development stand-in for a hosted model, as a private note summariser, or as the model backend for a local experiment with RAG or agents.

## Related Terminology

| Term | Meaning |
|---|---|
| Open-weight model | A model whose trained weights you can download |
| Inference | Running a trained model to get outputs |
| VRAM | Memory on a graphics card, often the limiting factor for model size |
| Context window | How much text the model can consider at once |

## Common Mistakes and Limitations

- **Choosing a model too large for your hardware.** It will be extremely slow or fail to load.
- **Expecting hosted-model quality.** Small local models are generally weaker at complex reasoning and tool use than the largest hosted ones.
- **Exposing the server to a network.** The local API is meant for your machine; do not open it to the internet without protection.
- **Ignoring licences.** Each model has its own terms.
- **Not a production serving stack.** For many users at once you need dedicated serving infrastructure.

## Related Topics

- [LM Studio](/topics/ai-frameworks/lm-studio)
- [Hugging Face Transformers](/topics/ai-frameworks/hugging-face-transformers)
- [Open-Weight vs Proprietary Models](/topics/ai-models/open-weight-vs-proprietary-models)
- [Quantization](/topics/large-language-models/quantization)

## Summary

Ollama is the simplest route to running open models locally: install, run a model, optionally call its local API. It gives privacy and zero per-request cost, at the price of hardware limits and usually weaker models than the top hosted ones.
