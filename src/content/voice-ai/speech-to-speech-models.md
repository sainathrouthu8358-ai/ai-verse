---
description: Speech-to-speech models take audio in and produce audio out directly. Learn how they differ from the classic STT, LLM, TTS pipeline and when to choose each.
difficulty: advanced
keywords: speech-to-speech, audio native, end-to-end voice model, cascaded pipeline, realtime API, multimodal, full duplex, STT LLM TTS
related: voice-ai/real-time-voice-ai, voice-ai/voice-agent-architecture, voice-ai/voice-ai-latency, voice-ai/speech-to-text, voice-ai/text-to-speech
---

## Introduction

The classic voice assistant is three programs in a trench coat: one transcribes speech to text, one thinks in text, one reads the answer aloud. A **speech-to-speech (S2S) model** replaces the trench coat with one model that listens to audio and speaks audio, without turning everything into text in the middle.

## Simple Definition

> A **speech-to-speech model** is a single AI model that takes audio as input and generates audio as output, so it hears tone and timing and can reply with its own expressive voice.

## Why Is It Important?

Text is a lossy middle step. When "Fine." is transcribed, you lose whether it was said cheerfully, angrily, or with a sigh. A cascaded pipeline also adds delay at each hand-off. S2S models can respond faster, keep emotion and emphasis, handle interruptions more gracefully, and sound more human.

## How Does It Work?

```mermaid
%% title: Cascaded pipeline vs speech-to-speech
flowchart LR
    subgraph CAS["CASCADED"]
        direction TB
        A1(["Audio in"]):::client --> STT["STT"]:::ai
        STT -- "text" --> LLM["LLM"]:::ai
        LLM -- "text" --> TTS["TTS"]:::ai
        TTS --> O1(["Audio out"]):::client
    end
    subgraph S2S["SPEECH-TO-SPEECH"]
        direction TB
        A2(["Audio in"]):::client --> M["One audio-native model<br/>audio tokens in and out"]:::ai
        M --> O2(["Audio out"]):::client
    end
    CAS ~~~ S2S
```

Inside an S2S model, audio is converted into **audio tokens**: discrete units from a neural audio codec, similar to how text becomes tokens (see [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)). The model reads a stream of input audio tokens and generates output audio tokens, which a decoder turns back into a waveform. Many models also produce text tokens alongside the audio, which helps reasoning and gives you a transcript.

Some models are **full duplex**: they listen and speak at the same time, so they can say "mm-hm" while you talk or stop when you cut in. Others are still turn-based and rely on VAD events to decide when to reply.

Developers usually reach these models through a real-time API over a WebSocket or WebRTC connection: you stream microphone audio in, and receive audio (and events such as "user started speaking", "response done", tool-call requests) out. See [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai).

## Cascaded vs speech-to-speech

| | Cascaded (STT, LLM, TTS) | Speech-to-speech |
|---|---|---|
| Latency | Sum of three stages; needs careful streaming | Often lower, one hop |
| Emotion and tone | Lost at transcription | Preserved and generated |
| Control | High: swap any stage, tune each | Lower: a more "black box" |
| Transcript / logging | Natural, exact | Available, but sometimes less exact |
| Voice choice | Any TTS voice, cloned voices | Limited to the model's voices |
| Tool use and reasoning | Use the strongest text LLM | Depends on the model's reasoning ability |
| Compliance, redaction | Easy to filter text between stages | Harder; audio goes straight through |
| Cost | Pay per stage; can mix cheap parts | Single audio-token price, often higher |

## Real-World Examples

- **Language tutor app:** the model hears pronunciation and tone, and replies conversationally. S2S shines here.
- **Appointment booking by phone:** needs strict tool calls to a calendar, exact transcripts for records, and compliance checks. A cascaded pipeline is often safer.
- **Companion or game character:** expressive, interruptible voice matters more than exact control, so S2S fits.
- **Drive-through ordering:** accuracy of menu items matters; many teams still use cascades with custom vocabulary, but S2S with tools is also used.

## Practical Applications

Choose S2S for natural conversation, quick prototypes, and emotionally rich experiences. Choose cascaded when you need a specific voice, strict guardrails, auditable text, domain vocabulary, or the freedom to upgrade one component. A hybrid is common: S2S for chat flow, plus tool calls to your backend for facts and actions.

## Code Examples

Provider APIs change quickly, so here is only a vendor-neutral sketch of the event loop you would write. Event names are illustrative.

```js
// Illustrative only: real event names differ per provider.
ws.on("message", (raw) => {
  const event = JSON.parse(raw);
  switch (event.type) {
    case "audio.delta":        // a piece of the model's spoken reply
      player.enqueue(Buffer.from(event.audio, "base64"));
      break;
    case "user.speech_started": // user interrupted
      player.clear();           // stop playback at once
      break;
    case "tool.call":           // model wants a backend action
      runTool(event).then((result) => ws.send(JSON.stringify(result)));
      break;
  }
});
```

Handling `user.speech_started` by clearing the playback queue is what makes interruptions feel natural.

## Related Terminology

- **Audio-native / omni model:** a model trained on audio directly.
- **Audio codec tokens:** compressed discrete representation of sound.
- **Full duplex:** listening while speaking.
- **Prosody:** rhythm, pitch, and emphasis of speech.
- **Cascade:** the STT, LLM, TTS chain.

## Common Mistakes / Limitations

- Assuming S2S is always better: it trades control and auditability for naturalness.
- Forgetting to store transcripts for debugging and compliance.
- Using a fixed model voice when your brand needs a particular one.
- Not testing accents, noisy audio, and domain words such as product names.
- Hard-coding one vendor's event format instead of wrapping it in your own adapter.

## Related Topics

- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)
- [Speech-to-Text (STT)](/topics/voice-ai/speech-to-text)
- [Text-to-Speech (TTS)](/topics/voice-ai/text-to-speech)

## Summary

Speech-to-speech models go from audio straight to audio, keeping tone and cutting hand-off delay, while cascaded pipelines give you control, visibility, and the freedom to swap parts. Pick by what matters: naturalness and speed favor S2S; accuracy, compliance, and customization favor cascades. Many production systems mix both.
