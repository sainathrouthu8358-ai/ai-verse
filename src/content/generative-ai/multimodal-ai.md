---
description: Learn how multimodal models understand and produce text, images, audio and video together, with practical uses and a safe server-side image question example.
difficulty: intermediate
keywords: multimodal, vision, speech, image understanding, OCR, embeddings, text-to-image, video, audio
related: generative-ai/image-generation, generative-ai/diffusion-models, generative-ai/text-generation, embeddings/introduction-to-embeddings
---

## Introduction

People rarely use one sense at a time. You read a menu, look at the photos, and listen to the waiter. Early AI systems were the opposite: one model handled text, a different one handled images, another handled speech. **Multimodal AI** brings these together so a single system can, for example, look at a screenshot of your website and explain what is wrong with the layout.

## Simple Definition

> A **modality** is a type of data: text, image, audio, video, or even code and sensor data. A **multimodal model** can take in, and often produce, more than one modality.

Two directions are worth separating:

- **Multimodal input:** you send an image plus a question and get text back.
- **Multimodal output:** you send text and get an image, speech or video back.

## Why Is It Important?

- **Real data is mixed.** Support tickets include screenshots, invoices are scanned PDFs, product pages mix photos and descriptions.
- **Less glue code.** One model can replace a pipeline of separate OCR, captioning and language tools.
- **Natural interfaces.** Users can speak, snap a photo or type, whichever is convenient.
- **Accessibility.** Automatic image descriptions and spoken answers help users with visual or reading difficulties.

## How Does It Work?

Computers only understand numbers, so each modality is first converted into numbers.

1. **Encode each input.** Text is split into tokens. An image is cut into small patches. Audio is turned into short slices of sound features. Each piece becomes a list of numbers called an **embedding**.
2. **Share one space.** The model is trained so that related things land near each other: the words "red sneaker" and a photo of a red sneaker should have similar embeddings.
3. **Reason together.** A transformer, the same architecture behind chatbots, processes the mixed sequence of text and image pieces, so the words can "pay attention" to parts of the picture.
4. **Decode the output.** The model writes text, or hands off to a generator, such as a [diffusion model](/topics/generative-ai/diffusion-models), for images, or a speech synthesizer for audio.

```mermaid
%% title: A multimodal request from input to answer
flowchart TD
    P["Photo"]:::client --> E1["Encode into patch embeddings"]:::ai
    Q["Question text"]:::client --> E2["Encode into token embeddings"]:::ai
    E1 --> S["Shared embedding space"]:::service
    E2 --> S
    S --> T["One transformer reasons over the mixed sequence"]:::ai
    T --> G["Generate answer"]:::ai
    G --> O1(["Text reply"]):::ok
    G --> O2(["Spoken reply"]):::ok
```

Some systems are truly one model trained on all modalities. Others are an orchestra: a language model calling specialist models. Users usually cannot tell the difference, but the second design can behave less consistently.

## Real-World Examples

- **Support chatbot:** a customer uploads a photo of a damaged parcel and the bot starts a return.
- **E-commerce search:** "find shoes like this picture" using image embeddings.
- **Document processing:** extracting totals and dates from scanned invoices.
- **Developer tools:** turning a design mockup screenshot into HTML and CSS.
- **Accessibility:** generating alt text for images on a WordPress site.
- **Voice assistants:** hearing a question, reasoning, and answering aloud.
- **Video analysis:** summarizing a recorded meeting or tagging scenes.

## Practical Applications

| Input | Output | Business use |
|---|---|---|
| Image + text | Text | Product-photo quality checks, alt text |
| Audio | Text | Call transcripts and summaries |
| Text | Image | Marketing visuals |
| Text | Speech | Narrated articles, voice bots |
| Screenshot | Code | Prototype a UI |

## Code Examples

This server-side Node.js example sends an image URL and a question to a vision-capable model and gets alt text back. The key stays in an environment variable on your server, never in browser JavaScript.

```javascript
// npm install @anthropic-ai/sdk
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function makeAltText(imageUrl) {
  const response = await client.messages.create({
    model: process.env.MODEL_NAME, // a vision-capable model from your provider
    max_tokens: 150,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "url", url: imageUrl } },
          {
            type: "text",
            text: "Write concise alt text (under 125 characters) for this product photo. Describe only what is visible.",
          },
        ],
      },
    ],
  });
  return response.content[0].text;
}
```

Step by step: a single message holds a list of content parts, one image and one instruction. The model sees both together. The instruction limits length and says "only what is visible" to reduce invented details. In production, store the result and have a person spot-check it.

## Related Terminology

- **Modality:** a kind of data such as text or audio.
- **Vision-language model:** a model that understands images and text together.
- **OCR:** optical character recognition, reading text out of images.
- **Embedding:** numbers representing meaning, shared across modalities in some models.
- **Text-to-speech / speech-to-text:** converting between written and spoken language.
- **Captioning:** generating a description of an image.

## Common Mistakes/Limitations

- **Assuming perfect vision.** Models can miscount objects, misread small text or misjudge spatial layouts.
- **Hallucinated details.** They may describe things not in the image. See [AI Hallucinations](/topics/generative-ai/ai-hallucinations).
- **Privacy.** Images and audio can contain faces, addresses and personal data; check consent and where data is sent.
- **Cost and latency.** Images and video consume far more processing than plain text.
- **Resolution limits.** Very large or tiny images may be resized, losing detail.
- **Treating "multimodal" as magic.** Some products only chain separate models, so failures can occur at any hand-off.

## Related Topics

- [Image Generation](/topics/generative-ai/image-generation)
- [Diffusion Models](/topics/generative-ai/diffusion-models)
- [Text Generation](/topics/generative-ai/text-generation)
- [Introduction to Embeddings](/topics/embeddings/introduction-to-embeddings)

## Summary

Multimodal AI handles several kinds of data, such as text, images, audio and video, in one system by converting each into embeddings a shared model can reason over. It enables screenshot-to-code, photo-based support, accessible alt text and voice assistants. Keep expectations realistic: errors in perception and invented details still happen, so verify important outputs and protect user data.
