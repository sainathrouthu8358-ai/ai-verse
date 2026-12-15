---
description: How synthetic voices are produced, from old concatenative and formant methods to neural acoustic models, vocoders and diffusion or token-based approaches.
difficulty: intermediate
keywords: speech synthesis, vocoder, prosody, neural tts, concatenative, mel spectrogram, ssml, expressive speech
related: voice-ai/text-to-speech, voice-ai/voice-cloning, voice-ai/speech-to-speech-models, voice-ai/voice-ai-latency
---

## Introduction

[Text-to-speech](/topics/voice-ai/text-to-speech) is what you use; **speech synthesis** is how it is built. Making a computer talk means creating a believable sound wave, with correct words, rhythm, emotion and a consistent voice, from nothing but text. This article explains how that has been done over time and what happens inside a modern system.

## Simple Definition

> **Speech synthesis** is the artificial production of human speech, either by rules and recordings or, today, by neural networks that generate audio.

## Why Is It Important?

The method decides how natural a voice sounds, how fast it starts talking, how much it costs to run and whether it can run on a phone. If you build voice products, you will choose between voices, models and deployment styles, so you need the vocabulary.

## How Does It Work?

### A short history

| Era | Method | Sound |
|---|---|---|
| Early | **Formant / rule-based**: simulate the vocal tract with equations | Robotic |
| 1990s-2000s | **Concatenative**: cut a huge recorded voice into tiny pieces and stitch them together | Clear but choppy and inflexible |
| 2010s | **Statistical parametric**: models predict sound parameters | Smooth but buzzy |
| Late 2010s onward | **Neural**: deep networks generate speech | Natural and expressive |

### The neural recipe

```flow
title: Typical neural synthesis
Text -> Phonemes + context -> Acoustic model predicts mel spectrogram -> Neural vocoder -> Waveform at 16-48 kHz
```

1. **Front end.** Convert text to phonemes, plus cues like punctuation and sentence type.
2. **Acoustic model.** Predict a **mel spectrogram**, a time-frequency picture on a scale resembling human hearing. It also decides **prosody**: pitch, duration and loudness of each sound.
3. **Vocoder.** A neural network turns the spectrogram into the raw waveform. This step is what removes the buzzy sound of older systems.

### Newer approaches

- **End-to-end models** skip separate stages and map text directly to audio.
- **Codec / token-based models** represent audio as discrete tokens and generate them like an LLM generates text. This makes expressive control and voice prompts easier.
- **Diffusion and flow-based models** refine noise into audio step by step.

Each trade-off is among quality, speed, controllability and compute. Real-time agents need **streaming** synthesis that starts after the first few words.

## Real-World Examples

- **Assistant voices:** a company builds a branded voice from a hired voice actor with consent and contract.
- **Audiobook platforms:** expressive models read with emotion, different characters and pacing.
- **Dubbing:** translated speech is synthesized to match the timing of a video.
- **On-device voices:** small models read screen text offline for accessibility.

## Practical Applications

- Choosing between a small local model (private, offline) and a large cloud model (richer, costlier).
- Writing SSML to add pauses, emphasis or fixed pronunciation.
- Testing a voice by listening to numbers, names, questions and long sentences.

## Related Terminology

- **Prosody:** melody, rhythm and stress of speech.
- **Mel spectrogram:** a perceptual time-frequency representation.
- **Vocoder:** converts a spectrogram to a waveform.
- **Neural codec:** a model that compresses audio into tokens.
- **MOS (Mean Opinion Score):** listeners rate naturalness, usually 1 to 5.
- **Zero-shot voice:** a voice imitated from a short sample without retraining. See [Voice Cloning](/topics/voice-ai/voice-cloning).

## Common Mistakes and Limitations

- **Judging by one demo sentence.** Try your real content: numbers, addresses, product names, different languages.
- **Over-expressiveness.** Dramatic styles may sound wrong for a support bot or medical instruction.
- **Hallucinated audio.** Generative models can skip, repeat or mispronounce words, especially in long text. Split long input into sentences.
- **Latency ignored.** High quality models may take noticeable time to start speaking. See [Voice AI Latency](/topics/voice-ai/voice-ai-latency).
- **Misuse.** Realistic synthetic voices can be used for impersonation. Label synthetic audio where possible and follow platform rules and local law.
- **Language coverage gaps.** Quality can be much lower for less common languages and accents.

## Related Topics

- [Text-to-Speech (TTS)](/topics/voice-ai/text-to-speech)
- [Voice Cloning](/topics/voice-ai/voice-cloning)
- [Speech-to-Speech Models](/topics/voice-ai/speech-to-speech-models)
- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)

## Summary

Speech synthesis has moved from rule-based robots and stitched recordings to neural networks that predict spectrograms, then render them with vocoders or generate audio tokens directly. Naturalness is improving fast, but you should still test with your own content, watch latency, and treat realistic synthetic voices responsibly.
