---
description: Voice Activity Detection (VAD) is how a voice app knows when someone is actually speaking versus when there is only silence or background noise.
difficulty: intermediate
keywords: VAD, voice activity detection, silence detection, speech detection, endpointing, noise, energy threshold, microphone
related: voice-ai/speech-to-text, voice-ai/turn-taking, voice-ai/barge-in, voice-ai/real-time-voice-ai, voice-ai/voice-ai-latency
---

## Introduction

A microphone never stops sending audio. Most of that audio is silence, keyboard clicks, fans, or a TV in the next room. If your voice app sent every second of it to a speech-to-text service, you would pay for useless audio and get garbage transcripts. **Voice Activity Detection (VAD)** is the small, fast component that answers one question over and over: "Is a person talking right now?"

Think of a bouncer at a door who only lets people in when they are actually carrying a ticket. VAD lets speech through and keeps everything else out.

## Simple Definition

> **VAD** is a lightweight detector that labels short slices of audio (typically 10 to 30 milliseconds) as either *speech* or *not speech*.

## Why Is It Important?

- **Cost and bandwidth.** You only stream or transcribe audio that contains speech.
- **Accuracy.** Speech recognition invents words when fed noise. Filtering first reduces these "hallucinated" transcripts.
- **Turn-taking.** The moment speech stops is the signal that the user may be finished. See [Turn-Taking](/topics/voice-ai/turn-taking).
- **Interruptions.** The moment speech starts while the AI is talking triggers [Barge-In](/topics/voice-ai/barge-in).
- **Battery and CPU.** In mobile apps, VAD lets the heavy models sleep until needed.

## How Does It Work?

```flow
title: VAD in a voice pipeline
Microphone -> Audio frames (20 ms each) -> VAD -> speech / not speech
speech -> Smoothing (hangover) -> Send to speech-to-text
not speech -> Drop or keep as silence
```

### Approach 1: energy threshold

The simplest VAD measures how loud each frame is. If the loudness is above a threshold, call it speech. This works in a quiet room and fails in a noisy one, because a loud fan is "above the threshold" too.

### Approach 2: classic signal-processing models

Older libraries look at the shape of the sound spectrum (speech has typical frequency patterns), not only volume. They are tiny and fast but still struggle with music and noisy places.

### Approach 3: neural VAD

Modern VADs are small neural networks trained on many hours of speech and noise. They output a probability (0.0 to 1.0) that a frame is speech. They run in real time on a CPU, even in the browser or on a phone, and handle noise far better than a plain threshold.

### Smoothing: hangover and minimum duration

Raw frame decisions flicker. People pause between words, and a cough is not a sentence. So VADs add rules:

| Setting | Meaning | Why |
|---|---|---|
| Start threshold | Probability needed to begin speech | Avoid reacting to clicks |
| Minimum speech time | Speech must last this long (for example a couple hundred ms) | Ignore coughs |
| Hangover / silence time | Keep "speech" on for a bit after sound drops | Do not cut off at a natural pause |
| Padding | Keep a little audio before the start | Do not clip the first syllable |

```mermaid
%% title: VAD smoothing as a state machine
stateDiagram-v2
    [*] --> Silence
    Silence --> Speech: "probability above start threshold,<br/>lasts minimum speech time"
    Speech --> Hangover: "sound drops"
    Hangover --> Speech: "speech resumes (natural pause)"
    Hangover --> Silence: "silence time elapsed,<br/>send speech to STT"
    class Silence neutral
    class Speech ok
    class Hangover service
```


## Real-World Examples

- **Phone agent:** audio is only forwarded to the transcriber while the caller talks, and the end of speech starts the AI's reply.
- **Drive-through ordering:** VAD must ignore engine noise and cars while catching a customer's quiet "and a large coffee".
- **Push-to-talk alternative:** a smart speaker uses VAD after the wake word to know when you have finished your request.
- **Meeting recorder:** skips long silences to save transcription cost.

## Practical Applications

Use VAD whenever audio comes from an open microphone: voice assistants, call centers, dictation, and in-app voice buttons. It usually runs on the client (browser or phone) so silence never crosses the network, or on your server right before the speech-to-text step.

## Code Examples

A deliberately simple energy-threshold VAD in Python, to build intuition. Real products should use a trained neural VAD.

```python
import numpy as np

SAMPLE_RATE = 16000
FRAME_MS = 20
FRAME_SIZE = SAMPLE_RATE * FRAME_MS // 1000   # 320 samples
THRESHOLD = 0.02        # tune per environment
HANGOVER_FRAMES = 15    # 15 * 20 ms = 300 ms of tolerated silence

def frame_energy(frame: np.ndarray) -> float:
    # RMS: the "average loudness" of the frame (samples in -1.0..1.0)
    return float(np.sqrt(np.mean(frame ** 2)))

def detect_speech(audio: np.ndarray):
    in_speech, silent_frames = False, 0
    for i in range(0, len(audio) - FRAME_SIZE, FRAME_SIZE):
        loud = frame_energy(audio[i:i + FRAME_SIZE]) > THRESHOLD
        if loud:
            silent_frames = 0
            if not in_speech:
                in_speech = True
                yield ("speech_start", i / SAMPLE_RATE)
        elif in_speech:
            silent_frames += 1
            if silent_frames > HANGOVER_FRAMES:
                in_speech = False
                yield ("speech_end", i / SAMPLE_RATE)
```

Notice the `HANGOVER_FRAMES` counter: it is the difference between cutting a person off mid-sentence and waiting politely.

## Related Terminology

- **Frame:** a tiny slice of audio analysed at once.
- **RMS energy:** a measure of loudness.
- **Endpointing:** deciding the user's utterance has ended; VAD is one input to it.
- **False positive / false negative:** treating noise as speech, or missing real speech.
- **Wake word:** a phrase like "Hey assistant" that starts listening; a different, related detector.

## Common Mistakes / Limitations

- Using a fixed volume threshold and then wondering why it fails in a car or cafe.
- Setting the silence timeout too short, which cuts people off, or too long, which makes the AI feel slow.
- Forgetting padding, so the first word is clipped.
- Treating VAD as understanding: it detects *sound that looks like speech*, not whether the person has finished their thought. A TV in the background can still trigger it.
- Not testing with real accents, children, whispering, and noisy places.

## Related Topics

- [Speech-to-Text (STT)](/topics/voice-ai/speech-to-text)
- [Turn-Taking](/topics/voice-ai/turn-taking)
- [Barge-In](/topics/voice-ai/barge-in)
- [Real-Time Voice AI](/topics/voice-ai/real-time-voice-ai)

## Summary

VAD is the gatekeeper of every voice app: it marks which audio frames contain speech. Simple versions compare loudness to a threshold; modern ones use small neural networks, plus smoothing rules like hangover and padding. Its start and end events drive transcription, turn-taking, and interruptions, so tuning it well makes a voice app feel natural.
