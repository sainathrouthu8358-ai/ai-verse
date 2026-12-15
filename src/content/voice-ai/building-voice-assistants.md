---
description: A practical, end-to-end design for building a working voice assistant: choose a pipeline, wire up streaming, add tools, handle interruptions, and test it.
difficulty: intermediate
keywords: build voice assistant, voice agent tutorial, STT LLM TTS, appointment booking, system prompt, tools, WebSocket, deployment, testing
related: voice-ai/voice-agent-architecture, voice-ai/real-time-voice-ai, voice-ai/voice-ai-latency, voice-ai/turn-taking, voice-ai/barge-in, voice-ai/vad
---

## Introduction

You now know the parts: [VAD](/topics/voice-ai/vad), speech-to-text, an LLM, text-to-speech, streaming, turn-taking, and barge-in. This article assembles them into one design, using a running example: **an appointment-booking assistant** for a small clinic that answers a phone number or a "Talk to us" button on a website.

## Simple Definition

> A **voice assistant** is an application that listens to a user's speech, decides what to do with an LLM and tools, and replies in a spoken voice, in real time.

## Why Is It Important?

Voice removes typing and screens: hands-busy users, drivers, older users, and phone callers all benefit. As a web developer you already know most of the pieces (WebSockets, APIs, state); this is how to combine them.

## How Does It Work?

### Step 1: define a narrow job

Start with one task and a small tool list. For the clinic: greet, collect name, find a free slot, book it, confirm, end. Narrow scope makes accuracy and testing manageable.

### Step 2: choose the approach

| Choice | Pick it when |
|---|---|
| Cascaded STT, LLM, TTS | You need control, transcripts, custom voices, compliance |
| [Speech-to-speech](/topics/voice-ai/speech-to-speech-models) | You want the most natural feel and fastest prototype |
| Managed voice-agent platform | You want to ship fast and accept less control |
| Build on open-source frameworks | You want control without writing audio plumbing |

### Step 3: the architecture

```mermaid
%% title: Clinic booking assistant architecture
flowchart TD
    CALLER(["Caller<br/>phone or browser"]):::client <-- "audio" --> TR["Transport"]:::external
    TR <-- "audio frames" --> SRV
    subgraph SRV["YOUR SERVER: orchestrator"]
        direction TB
        VT["VAD + turn detection"]:::service --> STT["STT"]:::ai
        STT -- "transcript" --> LLM["LLM"]:::ai
        LLM -- "reply sentences" --> TTS["TTS"]:::ai
    end
    LLM <-- "check_availability, book_slot" --> CAL[("Clinic calendar API")]:::external
```

### Step 4: write the system prompt for speech

Spoken prompts differ from chat prompts:

- Keep replies to one or two short sentences.
- No bullet points, markdown, emoji, or URLs; they sound terrible when read aloud.
- Spell out how to say numbers, dates, and times naturally.
- Confirm important details by repeating them back.
- State what to do when unsure: ask a clarifying question; offer a human handoff.

### Step 5: add tools safely

Give the LLM functions such as `check_availability(date)` and `book_slot(slot_id, name)`. Validate arguments on your server, never trust model output blindly, require confirmation before irreversible actions, and keep API keys server-side. Say a filler line before slow calls.

### Step 6: stream everything and handle interruptions

Split LLM output into sentences and feed each to TTS right away. Wire barge-in: on user speech during playback, stop TTS, flush audio, cancel the LLM call, and trim history ([Barge-In](/topics/voice-ai/barge-in)). Tune the silence timeout and extend it when expecting numbers ([Turn-Taking](/topics/voice-ai/turn-taking)).

### Step 7: handle failure gracefully

Timeouts, provider errors, and misheard words are normal. Plan fallbacks: "Sorry, I didn't catch that, could you repeat?", a retry on a second provider, and transfer to a human after repeated failures.

```mermaid
%% title: Failure handling and fallbacks
flowchart TD
    A(["Caller turn"]):::client --> Q1{"Speech detected<br/>and understood?"}:::service
    Q1 -- "No: misheard or silent" --> R["Say: Sorry, I didn't catch that,<br/>could you repeat?"]:::service
    R --> Q2{"Repeated failures?"}:::service
    Q1 -- "Yes" --> L["LLM replies or calls a tool"]:::ai
    L --> Q3{"Provider error<br/>or timeout?"}:::service
    Q3 -- "No" --> OK(["Speak reply"]):::ok
    Q3 -- "Yes" --> RT["Retry on a second provider"]:::service
    RT --> Q2
    Q2 -- "No" --> A
    Q2 -- "Yes" --> H(["Transfer to a human"]):::human
```


### Step 8: test with real audio

Record realistic calls: accents, noise, mumbling, interruptions, people changing their mind. Replay them through the pipeline automatically and check results. Track per-stage latency ([Voice AI Latency](/topics/voice-ai/voice-ai-latency)), task success, and how often the agent gets interrupted wrongly.

## Real-World Examples

- **Clinic booking line** (above).
- **Restaurant order taking** with a menu lookup tool and order read-back.
- **In-app help assistant** that navigates the UI based on spoken requests.
- **Field technician helper** answering manual questions hands-free.

## Practical Applications

A sensible build order: (1) text-only prototype with tools working, (2) add push-to-talk voice in a browser, (3) add streaming and sentence-level TTS, (4) add VAD and barge-in, (5) connect telephony, (6) add logging, consent notices, and evaluation.

## Code Examples

A minimal server-side turn handler in Node.js showing the core loop. `llmStream`, `tts`, and tool helpers are placeholders for your chosen providers.

```js
async function handleUserTurn(session, userText) {
  session.history.push({ role: "user", content: userText });
  session.abort = new AbortController();

  let buffer = "";
  for await (const event of llmStream(session.history, tools, session.abort.signal)) {
    if (event.type === "text") {
      buffer += event.text;
      const match = buffer.match(/^(.*?[.!?])\s+(.*)$/s); // sentence boundary
      if (match) {
        tts.speak(match[1]);
        buffer = match[2];
      }
    } else if (event.type === "tool_call") {
      tts.speak("One moment while I check that.");
      const result = await runTool(event.name, event.args); // validate inside
      session.history.push({ role: "tool", name: event.name, content: result });
      return handleUserTurn(session, ""); // let the model continue with the result
    }
  }
  if (buffer.trim()) tts.speak(buffer);
}
```

In production, use your provider's exact tool-call message format and keep history entries consistent with it.

## Related Terminology

- **System prompt:** standing instructions for the LLM.
- **Tool / function calling:** model-triggered code.
- **Handoff:** transferring to a human.
- **IVR:** old-style "press 1" phone menus.
- **Eval set:** recorded test conversations with expected outcomes.

## Common Mistakes / Limitations

- Starting with telephony and every feature at once.
- Chat-style prompts that produce long, formatted answers.
- Letting the model book or cancel without confirmation.
- No human fallback.
- Skipping legal basics: tell callers they are talking to AI, get recording consent where required, and protect personal data.
- Demoing only on a quiet laptop with a headset.

## Related Topics

- [Voice Agent Architecture](/topics/voice-ai/voice-agent-architecture)
- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)
- [Turn-Taking](/topics/voice-ai/turn-taking)
- [Barge-In](/topics/voice-ai/barge-in)

## Summary

Build a voice assistant by narrowing the job, choosing cascaded or speech-to-speech, writing a spoken-style prompt, adding validated tools, streaming sentence by sentence, handling interruptions and failures, and testing with realistic audio. Grow it in small steps: text first, then voice, then phone.
