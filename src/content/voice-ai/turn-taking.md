---
description: How a voice AI decides when you have finished speaking and it is its turn, using silence timers, endpointing and smarter turn-detection models.
difficulty: intermediate
keywords: turn-taking, endpointing, end of turn, silence timeout, semantic turn detection, pauses, backchannel, conversation flow
related: voice-ai/vad, voice-ai/barge-in, voice-ai/voice-ai-latency, voice-ai/voice-agent-architecture, voice-ai/speech-to-text
---

## Introduction

Human conversations run on invisible rules. We pause, overlap slightly, and somehow know when it is our turn. A voice AI has no such instinct. If it answers too early, it cuts you off mid-thought. If it waits too long, it feels slow and dull. **Turn-taking** is the set of techniques that decide when the user's turn has ended.

## Simple Definition

> **Turn-taking** (also called **endpointing** or end-of-turn detection) is deciding that the user has finished speaking and the AI should respond.

## Why Is It Important?

Consider a phone number: "My number is 555... [pause to remember] ...0142". A simple silence timer would fire at the pause and the AI would respond to half a number. Conversely, "Yes." followed by a 1.5-second wait feels broken. Good turn-taking is the difference between a polite assistant and an irritating one, and it sets a floor on [latency](/topics/voice-ai/voice-ai-latency).

## How Does It Work?

```mermaid
%% title: Deciding the end of a turn
flowchart TD
    A(["Audio frames"]):::client --> V["VAD: speech or silence"]:::service
    V --> Q1{"Silence detected?"}:::service
    Q1 -- "No: still speaking" --> V
    Q1 -- "Yes: timer running" --> P["Read partial transcript"]:::ai
    P --> Q2{"Looks finished?<br/>complete sentence"}:::ai
    Q2 -- "Yes: respond quickly" --> E(["End of turn: send to LLM"]):::ok
    Q2 -- "No: keep waiting" --> Q3{"Timeout reached?"}:::service
    Q3 -- "No" --> V
    Q3 -- "Yes" --> E
```

### Level 1: silence timeout

Use [VAD](/topics/voice-ai/vad): when speech stops for N milliseconds, the turn is over. Simple and predictable. The trade-off:

| Timeout | Effect |
|---|---|
| Short (for example 300 ms) | Snappy, but interrupts people who pause |
| Long (for example 1000 ms) | Rarely interrupts, but feels sluggish |

### Level 2: adaptive timeouts

Choose the wait based on context. After "What time are you open?" a short wait is enough. After "My email is john dot..." wait longer. The agent can also tell the system what it expects: when asking for a phone number or address, extend the timeout.

### Level 3: semantic turn detection

A small model reads the partial transcript (and sometimes the audio's pitch and rhythm) and estimates whether the sentence is *complete*. "I'd like to book a table for" is clearly unfinished, even after silence. "That's all, thanks." is clearly finished, so respond quickly. Combining this with a silence timer gives the best of both.

### Level 4: speculative response

Begin generating the reply once the user *probably* finished, and discard it if they continue. This hides latency at the cost of occasional wasted calls.

### Other conversational signals

- **Backchannels:** short "mm-hm" or "right" sounds that signal listening without taking a turn. A listener who treats these as a new turn will break the flow, in both directions.
- **Filler words:** "um..." usually means the speaker intends to continue.
- **Push-to-talk:** a button defines the turn explicitly; reliable but less natural.

## Real-World Examples

- **Phone appointment agent:** reads out available times, then waits longer because people think before choosing.
- **Drive-through:** customers list items with natural pauses, so the system waits for "that's it" style endings.
- **Voice search in an app:** short single utterances, so a brief timeout works well.

## Practical Applications

Tune turn-taking per use case, even per question. Use longer patience for numbers, names, spelling, and addresses; shorter patience for yes/no. Offer push-to-talk as a fallback in very noisy places.

## Code Examples

A simple adaptive end-of-turn check in JavaScript, combining silence and a crude completeness hint:

```js
function endOfTurnDelayMs(partialTranscript, expecting) {
  const text = partialTranscript.trim().toLowerCase();

  if (expecting === "phone_number" || expecting === "address") return 1500;
  if (/[.?!]$/.test(text)) return 400;          // looks like a finished sentence
  if (/\b(and|but|so|for|to|the|a|my)$/.test(text)) return 1200; // trailing connector
  return 700;                                    // default
}

// In your loop: if silenceMs >= endOfTurnDelayMs(transcript, state.expecting) -> end turn
```

Real systems replace the regular expressions with a trained model, but the structure, a variable delay chosen from context, is the same.

## Related Terminology

- **Endpointing:** detecting the end of an utterance.
- **Utterance:** one continuous chunk of speech.
- **Backchannel:** "uh-huh" listening sounds.
- **Hangover time:** how long VAD keeps saying "speech" after sound stops.
- **False endpoint:** ending the turn too early.

## Common Mistakes / Limitations

- One global timeout for every situation.
- Treating background speech or a TV as the user continuing.
- Ignoring that accents, age, and speech disorders change pauses; people who speak slowly get cut off most.
- Trusting transcript punctuation too much; STT punctuation can be wrong.
- Forgetting a maximum turn length, so a stuck microphone never ends.

## Related Topics

- [Voice Activity Detection (VAD)](/topics/voice-ai/vad)
- [Barge-In](/topics/voice-ai/barge-in)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)
- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)

## Summary

Turn-taking decides when the user is done. Silence timers are simple but crude; adaptive timeouts and semantic turn detection reduce both interruptions and awkward waits. Tune by context, test with real speakers, and remember that every extra millisecond of patience is added latency.
