---
description: The building blocks of a production voice agent: telephony or client transport, VAD, STT, LLM, tools, TTS, and the orchestrator that ties them together.
difficulty: advanced
keywords: voice agent, architecture, orchestrator, telephony, SIP, STT, LLM, TTS, tools, function calling, state, observability
related: voice-ai/real-time-voice-ai, voice-ai/speech-to-speech-models, voice-ai/voice-ai-latency, voice-ai/turn-taking, voice-ai/barge-in, voice-ai/building-voice-assistants
---

## Introduction

A voice agent is not one model. It is a small distributed system: audio arrives, gets cleaned, transcribed, reasoned about, turned back into speech, and delivered, all while the user may interrupt at any moment. Knowing the components helps you debug problems ("is it slow because of STT or the LLM?") and swap pieces without rewriting everything.

## Simple Definition

> A **voice agent** is an AI system that holds a spoken conversation and can take actions, built from transport, listening, thinking, speaking, and orchestration components.

## Why Is It Important?

Voice apps fail in the seams between parts: audio format mismatches, late interruptions, tools that take too long. A clear architecture gives each concern one owner and makes latency, cost, and quality measurable per component.

## How Does It Work?

```mermaid
%% title: Voice agent architecture
flowchart TD
    CALLER(["Caller or app"]):::client <-- "audio" --> TR["Transport<br/>phone network, WebRTC, WebSocket"]:::external
    TR <-- "audio frames" --> ORC
    subgraph ORC["ORCHESTRATOR: owns state and events"]
        direction TB
        VT["VAD + turn detection"]:::service --> STT["STT"]:::ai
        STT -- "transcript" --> LLM["LLM + tools"]:::ai
        LLM -- "reply text, sentence by sentence" --> TTS["TTS"]:::ai
    end
    ORC -- "audio out" --> TR
    LLM <-- "function calls" --> BE[("Backend<br/>calendar, CRM, database")]:::external
    ORC -- "logs, timings" --> OBS[("Observability<br/>transcripts, recordings")]:::store
```

| Component | Job | Notes |
|---|---|---|
| Transport | Move audio between user and server | Phone provider stream, WebRTC, or WebSocket |
| Audio front end | Echo cancellation, noise suppression, resampling | Often in the client or transport |
| VAD / turn detector | Find speech start, end, and finished thoughts | See [VAD](/topics/voice-ai/vad), [Turn-Taking](/topics/voice-ai/turn-taking) |
| STT | Streaming transcription with partial results | See [Speech-to-Text](/topics/voice-ai/speech-to-text) |
| LLM | Understand, decide, write a short spoken reply | Prompted for brevity |
| Tools | Real actions: check calendar, book, look up order | Called via function calling |
| TTS | Streaming speech from text | See [Text-to-Speech](/topics/voice-ai/text-to-speech) |
| Orchestrator | Coordinates all of the above and owns state | The "brain stem" |
| Observability | Logs, transcripts, per-stage timings, recordings | Essential for improving |

A [speech-to-speech model](/topics/voice-ai/speech-to-speech-models) can replace the STT, LLM, and TTS rows with one component, but the transport, tools, orchestrator, and observability remain.

### The orchestrator

The orchestrator is a state machine plus event loop. Typical states: `listening`, `thinking`, `speaking`, `interrupted`. Events: speech started, speech ended, transcript partial, LLM text chunk, audio chunk ready, user interrupted, tool finished. On "user interrupted" while `speaking`, it cancels TTS, flushes audio already queued, cancels the in-flight LLM request, and returns to `listening`. See [Barge-In](/topics/voice-ai/barge-in).

```mermaid
%% title: Orchestrator states
stateDiagram-v2
    [*] --> Listening
    Listening --> Thinking: "speech ended"
    Thinking --> Speaking: "first audio chunk ready"
    Speaking --> Listening: "reply finished"
    Speaking --> Interrupted: "user interrupted"
    Interrupted --> Listening: "cancel TTS, flush audio,<br/>cancel LLM"
    class Listening client
    class Thinking ai
    class Speaking service
    class Interrupted fail
```


### Conversation state and tools

The agent keeps a transcript of turns plus structured facts (caller name, requested date). When the LLM requests a tool call, the orchestrator runs it, then feeds the result back. Slow tools need filler speech ("One moment while I check that") so the line does not go silent.

### Streaming everywhere

STT streams partial transcripts, the LLM streams tokens, and TTS begins when the first sentence is complete. The orchestrator splits LLM output at sentence boundaries and sends each to TTS immediately. See [Voice AI Latency](/topics/voice-ai/voice-ai-latency).

## Real-World Examples

- **Dental appointment line:** transport is a phone number; tools are `check_availability` and `book_slot`; state tracks patient name and chosen time.
- **In-app shopping assistant:** WebRTC from the browser; tools search the catalogue and add to cart.
- **Drive-through:** far-field microphone, heavy noise handling, tools that update the order screen.

## Practical Applications

Customer support, reservations, order taking, internal helpdesks, voice interfaces for tools, and accessibility. The same architecture covers them; only prompts and tools change.

## Code Examples

A tiny orchestrator state machine skeleton in JavaScript (framework-free, illustrative):

```js
class VoiceSession {
  state = "listening";

  onSpeechStart() {
    if (this.state === "speaking") this.interrupt();
    this.state = "listening";
  }

  async onSpeechEnd(transcript) {
    this.state = "thinking";
    this.abort = new AbortController();
    try {
      for await (const sentence of llmSentences(transcript, this.abort.signal)) {
        this.state = "speaking";
        tts.speak(sentence);           // streams audio out immediately
      }
    } catch (err) {
      if (err.name !== "AbortError") throw err;
    }
  }

  interrupt() {
    this.abort?.abort();   // stop the LLM
    tts.cancel();          // stop synthesis
    transport.clearOutput(); // drop audio already queued
  }
}
```

`llmSentences`, `tts`, and `transport` are your own wrappers.

## Related Terminology

- **Orchestrator:** the code that coordinates components.
- **Function calling / tools:** letting the LLM trigger code.
- **Telephony / SIP:** phone network connection standards.
- **Partial transcript:** an in-progress STT result that may change.
- **Guardrails:** checks that keep replies safe and on-topic.

## Common Mistakes / Limitations

- Waiting for the full LLM reply before starting TTS.
- Leaving tools silent for several seconds.
- Long, essay-like LLM answers: spoken replies should be short.
- No timeouts or fallbacks ("Sorry, can I try that again?") when a component fails.
- Not recording per-stage timings, which makes slowness impossible to diagnose.
- Not handling consent, recording laws, and privacy for call audio.

## Related Topics

- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)
- [Speech-to-Speech Models](/topics/voice-ai/speech-to-speech-models)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)
- [Building Voice Assistants](/topics/voice-ai/building-voice-assistants)

## Summary

A voice agent is transport, audio front end, VAD and turn detection, STT, LLM with tools, TTS, and an orchestrator that manages state and interruptions, all observed with logs and timings. Stream between every stage, keep replies short, and design for failures and interruptions from the start.
