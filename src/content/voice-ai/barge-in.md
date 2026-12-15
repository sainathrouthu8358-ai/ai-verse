---
description: Barge-in lets users interrupt a voice AI mid-sentence. Learn how to detect interruptions, stop playback instantly, and avoid the AI hearing its own voice with echo cancellation.
difficulty: intermediate
keywords: barge-in, interruption, echo cancellation, AEC, full duplex, cancel TTS, flush audio, double talk, self-hearing
related: voice-ai/vad, voice-ai/turn-taking, voice-ai/voice-agent-architecture, voice-ai/real-time-voice-ai, voice-ai/text-to-speech
---

## Introduction

Nobody wants to wait through a 30-second robotic speech to say "No, I meant Tuesday." In human conversation you can interrupt, and the other person stops. **Barge-in** gives voice AI the same ability. It sounds easy ("just stop talking") but it involves audio queues, cancelled requests, and a classic problem: the AI hearing its own voice.

## Simple Definition

> **Barge-in** means the user can speak while the AI is speaking, and the AI stops, listens, and responds to the new input.

## Why Is It Important?

- **Natural feel.** Users interrupt to correct, skip, or answer early.
- **Efficiency.** Callers on phone menus hate listening to full options.
- **Trust.** An AI that talks over you for ten seconds feels like a bad IVR phone tree.

## How Does It Work?

```mermaid
%% title: Barge-in sequence
%%{init: {"sequence": {"actorMargin": 20, "width": 130}}}%%
sequenceDiagram
    autonumber
    participant U as User
    participant O as Orchestrator<br/>(AEC + VAD)
    participant T as TTS + queue
    participant L as LLM
    T-->>U: AI speaking
    U->>O: starts talking
    Note over O: real speech detected, echo removed
    O->>T: stop TTS, flush queue
    O->>L: cancel request
    Note over O: trim history to what was spoken
    O->>U: listen to user
```

### Step 1: detect real user speech while the AI is talking

Run [VAD](/topics/voice-ai/vad) on the microphone even during playback. The difficulty is that the microphone also picks up the AI's own voice coming from the speaker.

### Step 2: echo cancellation (AEC)

**Acoustic Echo Cancellation** subtracts the known outgoing audio from the microphone signal, so what remains is the user's voice. Without it, the AI "hears" itself, thinks the user interrupted, and stops, or worse, answers itself in an endless loop.

- Browsers provide AEC for microphone capture (an option on `getUserMedia`, usually on by default), and WebRTC includes it.
- Phones and headsets often handle it at the device level.
- Server-side systems receiving raw phone audio need their own AEC, or rely on the telephony provider's.
- Headphones avoid the problem entirely, but you cannot assume them.

### Step 3: stop quickly

Stopping has several parts, and missing any makes the AI feel deaf:

1. Stop sending new TTS audio and cancel synthesis in progress.
2. **Flush the output queue**: audio already buffered on your server, in the network, and in the client player. If you skip this, the AI keeps talking for another second or two.
3. Cancel the in-flight LLM generation to save cost and avoid stale replies.

### Step 4: keep the conversation consistent

The LLM's history may contain text the user never heard. Truncate the assistant message to what was actually spoken (track playback progress or estimate from timestamps), so the AI does not claim "as I said, the total is 40" when it was cut off before that.

### Avoiding false interruptions

A cough, "mm-hm", or noise should not stop the AI. Techniques: require a minimum speech duration (for example 200-400 ms), require several recognized words, ignore short backchannels, or have the AI pause (duck volume) first and only abandon its sentence if real words follow.

## Real-World Examples

- **Phone support agent:** the caller says "agent" mid-menu and the greeting stops immediately.
- **Appointment booking:** the AI lists three time slots; the user says "the second one" after hearing it, and the list stops.
- **Drive-through:** a customer corrects an order item while the system is still reading back.
- **In-app assistant on a laptop speaker:** needs strong AEC, or it interrupts itself.

## Practical Applications

Enable barge-in for any open-ended or long-answer agent. For legally required statements (such as a recording disclosure or terms), you may deliberately disable barge-in for those sentences only.

## Code Examples

Client-side playback with the Web Audio API, showing why you need a clearable queue:

```js
const ctx = new AudioContext();
let playing = [];            // scheduled audio sources
let nextTime = 0;

function enqueue(audioBuffer) {
  const src = ctx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(ctx.destination);
  nextTime = Math.max(nextTime, ctx.currentTime);
  src.start(nextTime);
  nextTime += audioBuffer.duration;
  playing.push(src);
  src.onended = () => (playing = playing.filter((s) => s !== src));
}

function interrupt() {
  playing.forEach((s) => { try { s.stop(); } catch {} });
  playing = [];
  nextTime = 0;
  socket.send(JSON.stringify({ type: "interrupt" })); // tell the server too
}
```

The server's `interrupt` handler then cancels TTS and the LLM request, as in [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture).

## Related Terminology

- **AEC:** acoustic echo cancellation.
- **Double talk:** both sides speaking at the same time.
- **Ducking:** lowering the AI's volume when the user may be speaking.
- **Flush:** discarding buffered audio.
- **Full duplex:** simultaneous listening and speaking.

## Common Mistakes / Limitations

- No echo cancellation, causing self-interruption loops.
- Stopping TTS but not flushing buffered audio.
- Forgetting to cancel the LLM call, so a stale answer arrives later.
- History still contains unspoken text.
- Interrupting on any noise.
- AEC is imperfect on loud speakerphones; expect some failures.

## Related Topics

- [Voice Activity Detection (VAD)](/topics/voice-ai/vad)
- [Turn-Taking](/topics/voice-ai/turn-taking)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)

## Summary

Barge-in lets users interrupt. It needs VAD running during playback, echo cancellation so the AI does not hear itself, immediate cancellation of speech synthesis, buffered audio, and the LLM request, plus trimming the history to what was really said. Filter out coughs and backchannels so the AI is responsive but not jumpy.
