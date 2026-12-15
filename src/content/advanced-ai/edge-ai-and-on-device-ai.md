---
description: Edge and on-device AI runs models on phones, laptops and devices instead of in the cloud. Learn the benefits, the constraints, and how a web developer can use it.
difficulty: intermediate
keywords: edge AI, on-device AI, local inference, WebGPU, privacy, latency, offline, NPU, browser AI
related: advanced-ai/small-language-models, advanced-ai/model-quantization, advanced-ai/gpus-and-tpus, ai-frameworks/ollama
---

## Introduction

Most AI features today send your data to a server, wait, and get an answer back. **Edge AI** flips that: the model runs right where the data is, on a phone, a laptop, a camera or even your browser tab. This is already how face unlock, voice wake words and keyboard suggestions work.

## Simple Definition

> **Edge AI** (or **on-device AI**) means running a trained model on the user's own hardware rather than on a remote server.

"Edge" refers to the edge of the network, far from the central data center. **Inference** (using a trained model to produce answers) happens locally. Training usually still happens in the cloud.

## Why Is It Important?

- **Privacy.** Photos, voice and documents can stay on the device.
- **Latency.** No network round trip. This matters for real-time camera or audio features.
- **Offline.** Works on a plane or with poor signal.
- **Cost.** You do not pay per request; the user's hardware does the work.
- **Reliability.** No dependency on a vendor's uptime for that feature.

## How Does It Work?

```mermaid
%% title: Cloud vs edge inference
flowchart TD
    subgraph CL["Cloud inference"]
        direction TB
        D1["Device"]:::client -- "Request over network" --> S["Big server model"]:::ai
        S -- "Response over network" --> D1R["Device"]:::client
    end
    subgraph ED["Edge inference"]
        direction TB
        D2["Device"]:::client --> LM["Small local model"]:::ai
        LM --> R["Result on device"]:::ok
    end
```

Devices are far less powerful than servers, so models must be shrunk first:

1. **Pick or train a small model**, see [Small Language Models](/topics/advanced-ai/small-language-models).
2. **Compress it.** Quantization stores numbers with fewer bits, cutting memory and often speeding things up. See [Model Quantization](/topics/advanced-ai/model-quantization).
3. **Package it** in a format a runtime understands (various on-device runtimes exist for phones, desktops and browsers).
4. **Run it on available accelerators.** Many modern devices include a GPU or a dedicated neural processing unit (NPU) built for these calculations. See [GPUs and TPUs](/topics/advanced-ai/gpus-and-tpus).

### Where can it run?

| Place | Typical use | Main constraint |
|---|---|---|
| Phone | Photo features, dictation, suggestions | Battery, memory, heat |
| Laptop / desktop | Local assistants, code help | RAM and GPU |
| Browser | Light inference via WebAssembly or WebGPU | Download size, device variety |
| Embedded / IoT | Sensors, cameras, wake words | Tiny memory and power |

## Real-World Examples

- **Keyboard word prediction** and on-device dictation.
- **Camera features** such as object detection or background blur.
- **Local AI chat** running through a desktop tool such as [Ollama](/topics/ai-frameworks/ollama).
- **Smart cameras** that detect events locally and upload only the interesting clip.

## Practical Applications

For a web developer, the most reachable options are:

- **Browser inference** for small tasks like classifying text, detecting language or generating embeddings, using JavaScript libraries that run models via WebAssembly or WebGPU (support varies by browser, so feature-detect).
- **A local model server** during development, so you iterate without an API bill.
- **Hybrid design:** do quick, private work locally and send hard requests to a cloud model.

## Code Examples

An *illustrative* hybrid pattern. `localModel` and `cloudModel` are placeholders for your own integrations.

```ts
async function summarize(text: string): Promise<string> {
  const hasLocal = typeof navigator !== "undefined" && "gpu" in navigator; // WebGPU present?
  if (hasLocal && text.length < 4000) {
    try {
      return await localModel.summarize(text); // private, free, offline
    } catch {
      // fall through to the cloud on any local failure
    }
  }
  return cloudModel.summarize(text); // more capable, costs money
}
```

The sketch shows the principle: capability detection plus a graceful fallback.

```mermaid
%% title: Hybrid pattern: local first, cloud fallback
flowchart TD
    T(["Summarize request"]):::client --> C{"WebGPU available<br/>and text under 4000 chars?"}
    C -- "No" --> CL["Cloud model: more capable, costs money"]:::external
    C -- "Yes" --> L["Local model: private, free, offline"]:::ai
    L --> OK{"Local call succeeded?"}
    OK -- "Yes" --> R(["Return summary"]):::ok
    OK -- "No: any local failure" --> CL
    CL --> R
```

## Related Terminology

- **Inference** — running a trained model to get outputs.
- **NPU** — a chip specialized for neural network math.
- **WebGPU** — a browser API giving pages access to the GPU.
- **Federated learning** — improving a model from many devices without collecting their raw data centrally.
- **Hybrid AI** — splitting work between device and cloud.

## Common Mistakes and Limitations

- Assuming every user's device is capable. Hardware varies enormously, so detect and fall back.
- Shipping huge model files to browsers. Download size and first-load time matter.
- Expecting local models to match the biggest cloud models on hard reasoning.
- Forgetting battery and heat on mobile.
- Assuming "local" means "secure". The model file and its outputs on the device can still be inspected by a user.
- Updating: a model baked into an app is harder to improve than a server-side one.

## Related Topics

[Small Language Models (SLMs)](/topics/advanced-ai/small-language-models), [Model Quantization](/topics/advanced-ai/model-quantization), [GPUs and TPUs](/topics/advanced-ai/gpus-and-tpus), [Ollama](/topics/ai-frameworks/ollama).

## Summary

- Edge AI runs inference on the user's device for privacy, speed, offline use and lower serving cost.
- It depends on small, compressed models and on-device accelerators.
- Hybrid designs (local first, cloud fallback) are often the practical answer.
- Expect capability limits and device variation; always detect and fall back.
