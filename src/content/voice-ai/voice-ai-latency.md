---
description: Where delay comes from in a voice AI system, how to build a latency budget, and the techniques (streaming, short replies, region placement) that make conversations feel instant.
difficulty: advanced
keywords: latency, voice latency, time to first audio, streaming, latency budget, TTFT, network delay, endpointing delay, response time
related: voice-ai/real-time-voice-ai, voice-ai/voice-agent-architecture, voice-ai/turn-taking, voice-ai/speech-to-speech-models, ai-development/streaming-responses
---

## Introduction

In text chat, a two-second wait is fine. In voice, two seconds of silence feels like the line dropped. **Latency** is the delay between the user finishing a sentence and hearing the AI begin to answer. It is the single biggest factor in whether a voice agent feels natural.

## Simple Definition

> **Voice latency** is the time from the moment the user stops speaking to the moment they hear the first sound of the reply (sometimes called time to first audio).

## Why Is It Important?

People expect a reply within roughly half a second to a second in conversation. Longer pauses make users repeat themselves, talk over the AI, or hang up. Shorter-than-human responses can also feel rude if the AI cuts in too early, so the goal is *fast but correct*, not *as fast as possible*. See [Turn-Taking](/topics/voice-ai/turn-taking).

## How Does It Work?

### Where the delay comes from

```mermaid
%% title: Where delay accumulates in the cascaded path
flowchart TD
    A(["User stops talking"]):::client --> B["Network in<br/>20-100 ms"]:::external
    B --> C["Endpointing wait<br/>200-600 ms"]:::service
    C --> D["STT finalization<br/>50-300 ms"]:::ai
    D --> E["LLM first token<br/>200-800 ms"]:::ai
    E --> F["Sentence buffering<br/>100-400 ms"]:::service
    F --> G["TTS first audio<br/>100-400 ms"]:::ai
    G --> H["Network out + jitter buffer<br/>50-200 ms"]:::external
    H --> I(["User hears reply"]):::ok
```

### An illustrative latency budget

These numbers are **illustrative examples only**, not benchmarks. Real values depend on providers, models, regions, and network.

| Stage | What happens | Illustrative time |
|---|---|---|
| Network in | Audio travels to your server | 20-100 ms |
| Endpointing | Waiting to be sure the user is done | 200-600 ms |
| STT finalization | Last words transcribed | 50-300 ms |
| LLM time to first token | Prompt processed, first words generated | 200-800 ms |
| Sentence buffering | Wait for a speakable chunk | 100-400 ms |
| TTS first audio | Synthesize the first chunk | 100-400 ms |
| Network out + jitter buffer | Travel and playback buffering | 50-200 ms |
| **Total** | | **roughly 0.7 to 2.8 s** |

Notice that the biggest controllable item is often **endpointing**: you must wait to be sure the user has stopped, and that wait is pure silence.

```mermaid
%% title: Streaming lets stages overlap
%%{init: {"sequence": {"actorMargin": 20, "width": 130}}}%%
sequenceDiagram
    autonumber
    participant S as STT
    participant L as LLM
    participant T as TTS
    participant U as User hears
    S-->>L: partial transcript
    L-->>T: first sentence
    T-->>U: first audio chunk
    L-->>T: next sentences
    T-->>U: playback continues
    Note over L,U: no waiting for full result
```


### Techniques to cut delay

1. **Stream at every stage.** Never wait for a full result. STT partials, LLM tokens, and TTS chunks should all flow onward immediately.
2. **Start TTS at the first sentence** (or even first clause), not the full answer.
3. **Prefetch and speculate.** Start the LLM on a likely-final partial transcript and discard it if the user keeps talking.
4. **Keep prompts small.** A huge system prompt and history slow the first token. Cache static prompt parts if your provider supports it.
5. **Use a fast model for voice.** Smaller models often give a better experience than a smarter, slower one.
6. **Ask for short replies.** One or two sentences, since users can ask follow-ups.
7. **Co-locate services.** Run your server near your STT, LLM, and TTS providers, and near users. Avoid crossing oceans between stages.
8. **Reuse connections.** Keep WebSockets or HTTP connections open so you skip handshakes.
9. **Tune turn detection.** Smart end-of-turn detection beats a blanket long silence timer.
10. **Mask unavoidable waits.** Say "Let me check that" before a slow tool call, or play a subtle sound.
11. **Consider [speech-to-speech models](/topics/voice-ai/speech-to-speech-models)**, which remove the text hand-offs.

## Real-World Examples

- **Phone booking agent:** moving the server into the same region as the LLM provider cut a whole network round trip per turn.
- **Drive-through:** short fixed confirmations ("Got it, anything else?") are pre-generated audio, so they play instantly.
- **In-app assistant:** a quick acknowledgement ("Sure") plays while a database lookup runs.

## Practical Applications

Measure first. Log a timestamp at each stage per turn, then review the median and the slow tail (95th percentile); a few very slow turns ruin trust. Set a budget per stage and alert when it is exceeded.

## Code Examples

Simple per-turn timing in Node.js so you can see where time goes:

```js
const marks = {};
const mark = (name) => (marks[name] = performance.now());

// Call these from the right places in your pipeline:
// mark("speech_end"); mark("stt_final"); mark("llm_first_token");
// mark("tts_first_audio");

function report() {
  const ms = (a, b) => Math.round(marks[b] - marks[a]);
  console.table({
    endpoint_to_stt: ms("speech_end", "stt_final"),
    stt_to_llm_token: ms("stt_final", "llm_first_token"),
    llm_to_audio: ms("llm_first_token", "tts_first_audio"),
    total: ms("speech_end", "tts_first_audio"),
  });
}
```

## Related Terminology

- **Time to first token (TTFT):** delay until an LLM emits its first piece.
- **Time to first audio:** delay until the user hears speech.
- **p50 / p95:** median and slow-tail timings.
- **Jitter buffer:** playback buffer that smooths network variation.
- **Speculative processing:** starting work before you are sure it is needed.

## Common Mistakes / Limitations

- Optimizing the LLM while ignoring a 700 ms silence timeout.
- Measuring only averages.
- Testing from the same data center as the servers.
- Long spoken answers that take ages to read aloud: spoken length is latency too.
- Chaining many LLM calls (planner, then checker, then writer) in the critical path.
- Making the AI so eager that it interrupts people.

## Related Topics

- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Turn-Taking](/topics/voice-ai/turn-taking)
- [Streaming Responses](/topics/ai-development/streaming-responses)

## Summary

Voice latency is the silence between the user finishing and the AI beginning. It accumulates from network, endpointing, transcription, the LLM, and speech synthesis. Build a budget, measure each stage, stream everywhere, keep replies short, co-locate services, and mask unavoidable waits.
