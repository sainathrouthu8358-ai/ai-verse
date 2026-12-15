---
description: How voice apps stream audio in both directions with low delay, using WebSockets or WebRTC, so conversations with AI feel natural instead of like leaving voicemails.
difficulty: advanced
keywords: real-time, streaming audio, WebSocket, WebRTC, PCM, chunks, jitter, full duplex, low latency voice
related: voice-ai/voice-ai-latency, voice-ai/voice-agent-architecture, voice-ai/speech-to-speech-models, ai-development/websockets, voice-ai/vad
---

## Introduction

Imagine calling a restaurant and the host says nothing until you have finished, hung up, and called back to hear the answer. That is "record, upload, process, download, play" voice AI. **Real-time voice AI** instead keeps a live channel open: your speech flows up while the AI's speech flows down, a few dozen milliseconds at a time, just like a phone call.

## Simple Definition

> **Real-time voice AI** means audio is captured, processed, and played back as a continuous stream of tiny chunks, in both directions at once, so the AI can begin working on your words while you are still speaking.

## Why Is It Important?

Humans leave gaps of only about a quarter to half a second between turns in conversation. A voice AI that takes three seconds feels broken. Streaming is the only way to get close, because it overlaps work instead of doing it step by step. See [Voice AI Latency](/topics/voice-ai/voice-ai-latency).

## How Does It Work?

### Audio as chunks

Digital audio is a long list of numbers (samples). At 16,000 samples per second, mono, 16-bit, one second is about 32 KB. Real-time apps cut it into **frames** of roughly 20 to 100 ms and send each as soon as it is captured. The common raw format is **PCM** (uncompressed samples); phone networks often use companded formats like mu-law, and browsers often use Opus compression.

```mermaid
%% title: Full-duplex streaming between client and server
sequenceDiagram
    autonumber
    participant C as Client<br/>(mic, jitter buffer, speaker)
    participant N as Network<br/>(WebSocket or WebRTC)
    participant S as Server
    par Upstream
        C->>N: 20 ms frames
        N->>S: frames
    and Downstream
        S->>N: AI audio frames
        N->>C: frames, uneven arrival
    end
    Note over C: jitter buffer smooths playback
    Note over C,S: both directions at once
```

### Transport: WebSockets vs WebRTC

| | WebSocket | WebRTC |
|---|---|---|
| Built on | TCP (reliable, ordered) | UDP (fast, may drop packets) |
| Setup | Easy; you already know it from web dev | Harder: signalling, ICE, STUN/TURN |
| Best for | Server-to-server, simple clients | Browsers and mobile, poor networks |
| Extras | None | Echo cancellation, noise suppression, adaptive bitrate built in |
| Weakness | A lost packet stalls everything behind it | More moving parts |

Rule of thumb: use WebSockets between your own servers and AI providers; use WebRTC for end users' browsers and phones when quality matters. Phone calls arrive via telephony providers that usually hand you a WebSocket audio stream. For background see [WebSockets](/topics/ai-development/websockets).

### Jitter and buffering

Network packets arrive unevenly (**jitter**). Players keep a small **jitter buffer** of audio, trading a bit of delay for smooth sound. Too small: choppy audio. Too large: laggy conversation.

### Streaming at every stage

Real-time voice is a pipeline where each stage streams into the next: speech-to-text emits partial transcripts, the LLM emits tokens, text-to-speech starts speaking from the first sentence. Details in [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture).

## Real-World Examples

- **Phone support agent:** a call is bridged to your server as a live audio stream.
- **In-app assistant:** a "talk to the app" button using the browser microphone and WebRTC.
- **Live translation:** speech streamed to a model that returns translated speech seconds behind the speaker.

## Practical Applications

Anything conversational: booking, ordering, tutoring, accessibility tools, hands-free field work. Not needed for voicemail transcription or podcast processing, where ordinary batch APIs are cheaper and simpler.

## Code Examples

A Node.js skeleton using the `ws` package that relays caller audio to your pipeline and sends audio back. Keep provider keys on the server, never in the browser.

```js
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (socket) => {
  console.log("client connected");

  socket.on("message", (data, isBinary) => {
    if (isBinary) {
      // data is a Buffer of raw audio (for example 20 ms of PCM)
      pipeline.pushAudio(data);
    } else {
      const msg = JSON.parse(data.toString()); // control messages
      if (msg.type === "stop") pipeline.end();
    }
  });

  // Your pipeline calls this whenever the AI has audio ready.
  pipeline.onAudio((chunk) => socket.send(chunk, { binary: true }));

  socket.on("close", () => pipeline.end());
});
```

`pipeline` is your own object that wraps VAD, speech-to-text, the LLM, and text-to-speech. Binary frames carry audio; text frames carry small JSON control messages like "stop" or "interrupt".

## Related Terminology

- **Full duplex:** both sides can talk at once.
- **Sample rate:** samples per second (8 kHz phone, 16 kHz speech models, 24-48 kHz music-grade).
- **Codec:** compression format such as Opus.
- **Backpressure:** what happens when one side produces data faster than the other consumes it.
- **STUN/TURN:** servers that help WebRTC connect through firewalls.

## Common Mistakes / Limitations

- Mixing up sample rates, producing chipmunk or slow-motion voices.
- Sending big chunks (seconds long) and losing the real-time benefit.
- Ignoring reconnection: mobile networks drop constantly.
- Putting API keys in client code.
- Testing only on fast office Wi-Fi.
- Forgetting that WebSockets over TCP can stall on a bad network.

## Related Topics

- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)
- [Speech-to-Speech Models](/topics/voice-ai/speech-to-speech-models)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Voice Activity Detection (VAD)](/topics/voice-ai/vad)

## Summary

Real-time voice AI streams small audio frames in both directions over a persistent connection. WebSockets are simple and fit server-to-server links; WebRTC is better for end-user devices and bad networks. Every stage of the pipeline should stream into the next, and chunk size, buffering, and sample rates are the details that decide whether it feels like a conversation.
