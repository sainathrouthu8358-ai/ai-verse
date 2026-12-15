---
description: Understand how AI creates speech, music and sound effects, where it fits in apps and websites, and how to turn text into audio with an API.
difficulty: intermediate
keywords: audio generation, text-to-speech, music generation, sound effects, waveform, voice cloning, spectrogram
related: voice-ai/text-to-speech, voice-ai/voice-cloning, generative-ai/how-generative-ai-works, generative-ai/multimodal-ai
---

## Introduction

Audio is everywhere in software: voice assistants, podcast apps, video narration, game sound and hold music. Generative AI can now produce much of it on demand, from a natural-sounding voice reading your blog post to a short instrumental track for a promo video.

## Simple Definition

> **Audio generation** is the use of AI models to create new sound, including **speech**, **music** and **sound effects**, from text or other inputs.

Three common types:

- **Text-to-speech (TTS):** text in, spoken voice out.
- **Music generation:** a description such as "calm lo-fi beat" in, a track out.
- **Sound effects and ambience:** "rain on a tin roof" in, a clip out.

## Why Is It Important?

- **Accessibility.** Spoken versions of pages help users who cannot or prefer not to read on screen.
- **Scale.** Narrate thousands of product pages or lessons without booking studio time.
- **Speed and cost.** Prototype a voice-over or soundtrack quickly.
- **Localization.** The same content can be spoken in many languages and voices.

## How Does It Work?

Sound is a **waveform**: a very long list of numbers describing air pressure, often tens of thousands of values per second. Predicting every value directly is difficult, so models use shortcuts.

```mermaid
%% title: Typical audio generation pipeline
flowchart TD
    A(["Text or description"]):::client --> B["Model predicts a compact representation<br/>spectrogram or audio tokens"]:::ai
    B --> C{"How is it generated?"}
    C -- "One piece after another" --> D["Token-by-token generation"]:::ai
    C -- "Diffusion" --> E["Remove noise until sound emerges"]:::ai
    D --> F["Decoder: vocoder or codec"]:::service
    E --> F
    F --> G(["Audible waveform"]):::ok
```


1. **Input.** Text for speech; a style description for music.
2. **Intermediate representation.** The model predicts something compact, such as a **spectrogram** (a picture of which frequencies are present over time) or discrete audio "tokens" produced by a neural audio codec.
3. **Generation.** Some systems generate these pieces one after another, like text tokens. Others use diffusion, removing noise until sound emerges.
4. **Decoding.** A component often called a **vocoder** or codec turns the representation into a real waveform you can play.

For speech, extra control covers voice, speed, emotion and language. For music, models learn structure such as rhythm, instruments and genre from large collections of recordings.

## Real-World Examples

| Use | Example |
|---|---|
| Speech | A news site offering "listen to this article" |
| Voice assistants | A support line answering in a natural voice |
| Education | Language lessons with spoken examples |
| Marketing | Background music for product videos |
| Games | Dynamic ambient sound and character voices |
| Dubbing | Translating a video's narration into other languages |

## Practical Applications

- Add audio versions of blog posts in a WordPress or custom site.
- Create voice-overs for tutorials and demo videos.
- Produce IVR or chatbot voices for customer service.
- Generate royalty-aware background tracks for presentations (check licence terms).
- Pair with speech-to-text to build full voice assistants; see [Text-to-Speech](/topics/voice-ai/text-to-speech).

## Code Examples

This Node.js function converts text to an MP3 using a provider's text-to-speech API (shown with the OpenAI SDK; other vendors work similarly). Run it on the server.

```javascript
// npm install openai
import OpenAI from "openai";
import fs from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function narrate(text, outFile = "article.mp3") {
  const response = await client.audio.speech.create({
    model: process.env.TTS_MODEL,   // speech model name from config
    voice: "alloy",                 // one of the provider's built-in voices
    input: text,
  });

  // The response holds the audio bytes.
  const audio = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(outFile, audio);
  return outFile;
}

await narrate("Welcome to our store. Today we are launching a new summer collection.");
```

Step by step:

1. Create the client; the key stays in an environment variable.
2. Pick a speech model and a built-in **voice** from the provider's list.
3. Send the text. Long articles are usually split into paragraphs to stay under input limits.
4. Save the returned bytes as an audio file, then store it in your media library or cache it so you do not pay to regenerate it on every page view.

## Related Terminology

- **TTS:** text-to-speech.
- **Waveform:** the raw sound signal over time.
- **Spectrogram:** a frequency-over-time view of sound.
- **Vocoder:** converts a spectrogram into audible audio.
- **Voice cloning:** making a synthetic voice resemble a real person; see [Voice Cloning](/topics/voice-ai/voice-cloning).
- **Prosody:** rhythm, stress and intonation of speech.

## Common Mistakes/Limitations

- **Cloning voices without consent.** This raises legal and ethical issues and can enable fraud. Use only voices you have permission for.
- **Not disclosing synthetic audio** where rules or trust require it.
- **Mispronunciation.** Brand names, acronyms and numbers may need phonetic hints.
- **Generating on every request.** Cache the result to control cost and latency.
- **Music rights.** Licence terms for generated music vary by tool; read them before commercial use.
- **Long-form consistency.** Voice tone can drift across long outputs.

## Related Topics

[Text-to-Speech](/topics/voice-ai/text-to-speech), [Voice Cloning](/topics/voice-ai/voice-cloning), [How Generative AI Works](/topics/generative-ai/how-generative-ai-works), [Multimodal AI](/topics/generative-ai/multimodal-ai).

## Summary

- Audio generation creates speech, music and sound effects with AI.
- Models predict a compact sound representation, then decode it to a waveform.
- Useful for accessibility, narration, localization and media production.
- Cache outputs, respect consent and licences, and call APIs from the server.
