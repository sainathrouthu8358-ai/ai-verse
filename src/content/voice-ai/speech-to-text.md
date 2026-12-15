---
description: Speech-to-text converts spoken audio into written words. Learn how it works, where it is used, and how to call it from a browser, Python or an API.
difficulty: beginner
keywords: stt, speech to text, transcription, whisper, web speech api, dictation, captions
related: voice-ai/asr, voice-ai/how-voice-ai-works, voice-ai/speaker-diarization, voice-ai/vad
---

## Introduction

Speech-to-text (STT) is the "ears" of a voice system. It takes audio of someone speaking and returns the words as text. Once speech is text, you can search it, store it, translate it or hand it to a language model.

## Simple Definition

> **Speech-to-text (STT)** is the task of converting spoken audio into written text.

You will also see it called **transcription**, **dictation** or **speech recognition**. The underlying technology is covered in more depth in [Automatic Speech Recognition (ASR)](/topics/voice-ai/asr).

## Why Is It Important?

- It turns audio into data you can search, summarize and analyze.
- It makes video and calls accessible through captions and transcripts.
- It lets people dictate instead of type.
- It is the first step of nearly every [voice pipeline](/topics/voice-ai/how-voice-ai-works).

## How Does It Work?

```flow
title: Inside speech-to-text
Audio samples -> Clean and resample -> Spectrogram features -> Neural network -> Word pieces -> Text with punctuation
```

1. **Prepare audio.** Convert to the expected format and sample rate, often mono 16,000 Hz.
2. **Extract features.** Turn samples into a spectrogram-like representation.
3. **Predict.** A neural network, usually a transformer, maps the features to text pieces. It has learned from huge amounts of audio paired with transcripts.
4. **Post-process.** Add capitalization, punctuation and numbers formatting.

There are two common modes:

| Mode | How it works | Best for |
|---|---|---|
| **Batch (file)** | Send a whole recording, get a transcript back | Podcasts, meetings, uploads |
| **Streaming** | Send audio chunks continuously, get partial results as you talk | Live captions, voice assistants |

Streaming results often come as **interim** (may change) and **final** (settled) text.

## Real-World Examples

- A support center transcribes every call so managers can search for complaints.
- A journalist records an interview and gets a first draft transcript within minutes.
- A video platform generates captions for people who are deaf or watching on mute.
- A phone bot transcribes the caller so a language model can respond.

## Practical Applications

- Meeting notes and action items.
- Voice search boxes.
- Subtitles and translation.
- Compliance records of customer calls (with consent).
- Voice commands for apps.

## Code Examples

### Browser: Web Speech API (quick demo)

Supported mainly in Chromium-based browsers, and often sends audio to the browser vendor's servers. Treat it as a demo or progressive enhancement, not a guaranteed feature.

```js
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) {
  console.log("Speech recognition not supported here");
} else {
  const rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.onresult = (e) => {
    const text = Array.from(e.results).map(r => r[0].transcript).join("");
    console.log(text);
  };
  rec.start(); // the browser asks the user for microphone permission
}
```

### Python: open-source Whisper

```python
import whisper  # pip install openai-whisper

model = whisper.load_model("base")
result = model.transcribe("meeting.mp3")
print(result["text"])
```

### Generic cloud API shape

Most cloud services follow this pattern. Call them from your **server**, never from browser code, so the API key stays secret.

```bash
curl -X POST "https://api.example-stt.com/v1/transcribe" \
  -H "Authorization: Bearer $STT_API_KEY" \
  -F "audio=@call.wav" \
  -F "language=en"
```

## Related Terminology

- **Transcript:** the text output.
- **Word error rate (WER):** the share of words wrong compared with a correct transcript; lower is better.
- **Timestamps:** times attached to words or segments.
- **Custom vocabulary:** hints for names and jargon.
- **Diarization:** labeling speakers. See [Speaker Diarization](/topics/voice-ai/speaker-diarization).

## Common Mistakes and Limitations

- **Expecting perfection.** Accents, overlapping speakers, background noise, phone-quality audio and specialist terms raise error rates.
- **Not testing with your own audio.** Published benchmarks use clean speech; test with real recordings from your users.
- **Ignoring names and numbers.** Order numbers and brand names are commonly mis-heard. Confirm critical details aloud.
- **Wrong language setting.** Forcing the wrong language ruins results.
- **Privacy.** Recordings may contain personal or health information. Get consent, minimize retention and check where audio is processed.
- **Silence hallucinations.** Some models invent text on silent or noisy segments; use [VAD](/topics/voice-ai/vad) to skip silence.

## Related Topics

- [Automatic Speech Recognition (ASR)](/topics/voice-ai/asr)
- [Voice Activity Detection (VAD)](/topics/voice-ai/vad)
- [Speaker Diarization](/topics/voice-ai/speaker-diarization)
- [Text-to-Speech (TTS)](/topics/voice-ai/text-to-speech)

## Summary

Speech-to-text turns audio into text so software can search, store and reason about what was said. Choose batch mode for recordings and streaming for live use, test with your own audio, keep keys on the server, and always plan for mistakes and privacy.
