---
description: Automatic Speech Recognition is the technology behind transcription. Understand acoustic features, phonemes, models, evaluation with word error rate and why accents are hard.
difficulty: intermediate
keywords: asr, speech recognition, phoneme, acoustic model, language model, wer, ctc, whisper, transformer
related: voice-ai/speech-to-text, voice-ai/how-voice-ai-works, voice-ai/vad, voice-ai/speaker-diarization
---

## Introduction

[Speech-to-text](/topics/voice-ai/speech-to-text) describes the job. **Automatic Speech Recognition (ASR)** describes the technology that does it. This article looks one level deeper: how a machine decides that a particular wave pattern is the word "cat" and not "cut".

## Simple Definition

> **ASR** is the machine learning technology that maps an audio signal to the sequence of words that was spoken.

## Why Is It Important?

Recognition quality sets the ceiling for everything after it. A language model cannot answer a question it never heard correctly. Understanding ASR helps you pick a model, tune it for your domain and read evaluation numbers sensibly.

## How Does It Work?

### Intuition: sounds, not letters

English spelling is messy, but speech is made of basic sounds called **phonemes**. "Cat" is roughly /k/ /æ/ /t/. Spoken sounds blur together, change with accent and speed, and vary between speakers, so recognition is about probabilities, not exact matches.

### Older approach: three separate parts

1. **Acoustic model:** which sounds are in each tiny slice of audio?
2. **Pronunciation dictionary:** which sound sequences form which words?
3. **Language model:** which word sequences are likely? "Recognize speech" is far more probable than "wreck a nice beach".

### Modern approach: end-to-end neural networks

Today's systems usually train one neural network, often a transformer, directly on audio-and-transcript pairs. The network learns sounds, spelling and language patterns together.

```mermaid
%% title: ASR: older three-part approach vs end-to-end
flowchart LR
    subgraph OLD["OLDER: THREE SEPARATE PARTS"]
        direction TB
        A1["Audio"]:::client --> AM["Acoustic model<br/>which sounds?"]:::ai
        AM --> PD["Pronunciation dictionary<br/>sounds to words"]:::service
        PD --> LM["Language model<br/>likely word sequences"]:::ai
        LM --> T1(["Text"]):::ok
    end
    subgraph NEW["MODERN: ONE NEURAL NETWORK"]
        direction TB
        A2["Audio"]:::client --> NN["End-to-end network<br/>sounds, spelling, language"]:::ai
        NN --> T2(["Text"]):::ok
    end
    OLD ~~~ NEW
```


```flow
title: Modern ASR
Waveform -> Log-mel spectrogram -> Encoder (understands sound) -> Decoder or CTC output -> Text tokens -> Final transcript
```

| Design | Idea | Strength |
|---|---|---|
| **CTC** | Predicts a character or token for every audio frame, then collapses repeats | Fast, good for streaming |
| **Encoder-decoder (attention)** | Encoder summarizes audio, decoder writes text like a language model | Accurate, handles punctuation |
| **Transducer** | Combines both for streaming with low delay | Live use |

Large models trained on huge, varied, multilingual audio often work across many languages and accents with no extra setup. Smaller ones can run on a phone or laptop.

### Measuring quality

**Word Error Rate (WER)** counts substitutions, deletions and insertions compared with a reference, divided by the number of reference words. Lower is better. It is useful but crude: mishearing "no" as "now" counts the same as a harmless "the" error.

## Real-World Examples

- **Call center:** a model fine-tuned or biased toward product names reduces mistakes.
- **Medical dictation:** specialist vocabulary needs a custom language model or word list.
- **Smart TV:** always-on tiny models detect a wake word locally, then a bigger model transcribes the request.

## Practical Applications

- Selecting between a cloud service and an open-source model by running both on a sample of your own recordings.
- Adding custom vocabulary or phrase hints for names and jargon.
- Running a local model when audio must not leave the device.

## Code Examples

Using the open-source `faster-whisper` library locally:

```python
from faster_whisper import WhisperModel  # pip install faster-whisper

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, info = model.transcribe("call.wav", beam_size=5)

print("Detected language:", info.language)
for seg in segments:
    print(f"[{seg.start:.1f}s - {seg.end:.1f}s] {seg.text}")
```

## Related Terminology

- **Phoneme:** a basic unit of sound.
- **Acoustic model / language model:** the sound-matching and word-likelihood parts.
- **Beam search:** keeping several candidate transcripts while decoding.
- **Hotwords / boosting:** nudging recognition toward specific words.
- **Wake word:** a trigger phrase like a device name, detected by a tiny always-on model.
- **Domain adaptation:** tuning for a field such as law or medicine.

## Common Mistakes and Limitations

- **Accent and dialect bias.** Accuracy often differs across accents, ages and languages, mostly because of training data. Test across your real user groups.
- **Noise and far-field speech.** Distance from the microphone, echo and traffic hurt recognition.
- **Overlapping speech.** Two people talking at once is still hard.
- **Code-switching.** Switching languages mid-sentence confuses many systems.
- **Trusting one metric.** A low average WER can hide failures on names, numbers and rare words that matter most.
- **Latency versus accuracy.** Bigger models are more accurate but slower. See [Voice AI Latency](/topics/voice-ai/voice-ai-latency).
- **Privacy.** Transcripts are personal data and can be sensitive; apply consent, retention limits and access controls.

## Related Topics

- [Speech-to-Text (STT)](/topics/voice-ai/speech-to-text)
- [Voice Activity Detection (VAD)](/topics/voice-ai/vad)
- [Speaker Diarization](/topics/voice-ai/speaker-diarization)
- [How Voice AI Works](/topics/voice-ai/how-voice-ai-works)

## Summary

ASR maps audio to words by learning the relationship between sound patterns and language. Modern end-to-end neural models have replaced the old multi-part systems, and they are measured by word error rate. Accents, noise and domain vocabulary remain the main challenges, so always evaluate on audio that looks like your real use case.
