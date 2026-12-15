---
description: Follow audio from microphone to meaning to spoken reply. Understand samples, spectrograms, the listen-think-speak pipeline and where delay creeps in.
difficulty: beginner
keywords: voice pipeline, spectrogram, sample rate, stt, tts, latency, streaming audio
related: voice-ai/introduction-to-voice-ai, voice-ai/speech-to-text, voice-ai/text-to-speech, voice-ai/voice-ai-latency, voice-ai/voice-agent-architecture
---

## Introduction

A voice conversation with an AI feels like one smooth action, but behind it a chain of steps runs in well under a second. Understanding the chain helps you debug problems ("why did it hear 'wreck a nice beach' instead of 'recognize speech'?") and design better products.

## Simple Definition

> A **voice AI pipeline** is the sequence of stages that turns your spoken audio into text, decides on a reply, and turns that reply back into audio.

The classic shape is **listen, think, speak**.

## Why Is It Important?

Every quality, cost and speed problem in a voice product lives in one of the stages. If you know which stage is responsible, you know what to fix. It also explains why different providers can be mixed: you can pick one service for listening, another model for thinking, and another for speaking.

## How Does It Work?

### Step 0: Sound becomes numbers

Speaking makes air vibrate. A microphone converts the vibration into voltage, and an analog-to-digital converter measures it many times a second. Each measurement is a **sample**. The number of samples per second is the **sample rate**; speech systems commonly use 16,000 per second, while music uses 44,100 or more.

Raw samples are hard for models to read, so they are often converted into a **spectrogram**: a picture where the horizontal axis is time, the vertical axis is pitch (frequency), and brightness shows loudness. Different sounds make different patterns, much like fingerprints.

### The full pipeline

```mermaid
%% title: Cascaded voice AI pipeline
flowchart TD
    MIC(["Microphone audio frames"]):::client --> VAD["Voice activity detection<br/>speech or silence"]:::service
    VAD -- "speech" --> STT["Speech-to-text"]:::ai
    STT -- "transcript" --> LLM["Language model<br/>understands and replies"]:::ai
    LLM -- "reply text" --> TTS["Text-to-speech"]:::ai
    TTS -- "audio samples" --> SPK(["Speaker playback"]):::client
    STATE[("Conversation state<br/>earlier turns")]:::store -- "history" --> LLM
    LLM -- "new turn saved" --> STATE
```

| Stage | What happens | Typical output |
|---|---|---|
| Capture | Microphone records samples, often in small chunks | Audio frames |
| [VAD](/topics/voice-ai/vad) | Decide whether someone is speaking or it is silence | Start and end of speech |
| [STT](/topics/voice-ai/speech-to-text) | Convert speech to words | Transcript text |
| Understanding | A model or rules work out the intent and decide what to do | Reply text or an action |
| [TTS](/topics/voice-ai/text-to-speech) | Convert the reply to sound | Audio samples |
| Playback | Stream audio to the speaker | Sound |

### Streaming matters

A naive system waits for you to finish, transcribes everything, waits for the full reply, then synthesizes all of it. Better systems **stream**: they transcribe while you are still talking, start generating a reply as soon as it is clear, and begin speaking the first sentence while the rest is still being written. This is the same idea as [streaming responses](/topics/ai-development/streaming-responses) in text apps.

```mermaid
%% title: Streaming overlaps the stages
%%{init: {"sequence": {"actorMargin": 20, "width": 130}}}%%
sequenceDiagram
    autonumber
    participant U as User
    participant S as STT
    participant L as LLM
    participant T as TTS
    U->>S: audio, still talking
    S-->>L: partial transcript
    Note over S,L: reply starts when clear
    L-->>T: first sentence
    T-->>U: first audio plays
    L-->>T: next sentences
    T-->>U: playback continues
```


### Speech-to-speech alternative

Newer designs can skip the text step and let one model take audio in and produce audio out. See [Speech-to-Speech Models](/topics/voice-ai/speech-to-speech-models). The classic pipeline is still common because each part is easy to swap, test and log.

## Real-World Examples

- **Phone support bot.** Caller audio arrives over a phone line (low quality, 8,000 samples per second is common). VAD finds the end of the sentence, STT writes "where is my order", an LLM looks up the order, and TTS says "It ships tomorrow."
- **In-car assistant.** Noise from the road makes capture and recognition harder, so the system uses noise reduction and a microphone array.
- **Live captions.** Only the listen stage is needed, and the text is shown on screen instead of spoken.

## Practical Applications

- Choosing which stage to upgrade first when quality is poor.
- Logging transcripts at each stage so you can see whether an error was heard wrongly or understood wrongly.
- Measuring time spent per stage to find latency bottlenecks.

## Related Terminology

- **Frame / chunk:** a short slice of audio (often 20 to 100 milliseconds).
- **Codec:** a method of compressing audio, such as those used on phone calls.
- **Spectrogram:** a time-frequency picture of sound.
- **Streaming:** processing data as it arrives rather than waiting for the end.
- **Endpointing:** deciding that the speaker has finished. See [Turn-Taking](/topics/voice-ai/turn-taking).

## Common Mistakes and Limitations

- **Blaming the language model for a recognition error.** If the transcript is wrong, the model never saw the right words.
- **Wrong sample rate.** Sending 44,100 Hz audio to a model expecting 16,000 Hz gives garbled results unless resampled.
- **Adding delays up.** Each stage adds a little time; together they can reach seconds. See [Voice AI Latency](/topics/voice-ai/voice-ai-latency).
- **Losing information.** Text drops tone, emotion and emphasis. A transcript of a sarcastic remark may read as sincere.
- **Privacy.** Every stage may send audio to a server. Know where it goes and how long it is kept.

## Related Topics

- [Introduction to Voice AI](/topics/voice-ai/introduction-to-voice-ai)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)

## Summary

Voice AI works by turning sound into samples, samples into text, text into a decision, and the decision back into sound. Streaming each stage keeps conversations smooth. When something goes wrong, check each stage in turn: was the audio captured well, heard correctly, understood correctly, and spoken clearly?
