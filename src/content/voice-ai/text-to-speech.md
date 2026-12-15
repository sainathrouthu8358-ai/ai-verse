---
description: Text-to-speech turns written text into natural-sounding audio. Learn the pipeline, how to choose a voice, and how to call it from a browser or an API.
difficulty: beginner
keywords: tts, text to speech, speechSynthesis, voice, narration, ssml, audio generation
related: voice-ai/speech-synthesis, voice-ai/speech-to-text, voice-ai/voice-cloning, voice-ai/how-voice-ai-works
---

## Introduction

Text-to-speech (TTS) is the "mouth" of a voice system. You give it a sentence; it gives you audio of a voice reading that sentence. Early TTS sounded like a robot. Modern neural TTS can sound warm, expressive and hard to tell from a human recording.

## Simple Definition

> **Text-to-speech (TTS)** is technology that converts written text into spoken audio.

The deeper technical story of how voices are generated is in [Speech Synthesis](/topics/voice-ai/speech-synthesis).

## Why Is It Important?

- **Accessibility:** screen readers and read-aloud tools help blind and low-vision users, and people with dyslexia.
- **Voice agents:** a bot is only as pleasant as its voice.
- **Content reach:** turn articles into audio, or localize narration into many languages.
- **Eyes-free use:** navigation, alerts and instructions while driving or working.

## How Does It Work?

```flow
title: Neural TTS pipeline
Input text -> Normalize (numbers, dates) -> Pronunciation (phonemes) -> Acoustic model (spectrogram) -> Vocoder (waveform) -> Audio
```

1. **Text normalization.** "Dec 15, 2026" and "$5" become spoken words: "December fifteenth, twenty twenty-six" and "five dollars".
2. **Pronunciation.** Words become phonemes, the basic sounds. Names and acronyms are tricky.
3. **Prosody and acoustics.** A model predicts rhythm, stress and pitch, producing a spectrogram of the target sound.
4. **Vocoder.** A second model turns the spectrogram into an actual audio waveform.

Many newer systems merge these steps into one end-to-end model. Some can **stream**: audio starts playing after the first words are produced, which matters a lot for conversation.

### Ways to control output

| Control | Example |
|---|---|
| Voice | Choose a named voice, accent or gender |
| Speed and pitch | Slower for instructions |
| Pauses and emphasis | Marked up with **SSML** (Speech Synthesis Markup Language), an XML format |
| Style | Cheerful, calm, news reader (on supporting models) |

## Real-World Examples

- A bank's phone bot reads account balances in a calm, clear voice.
- A news site offers "listen to this article".
- A language-learning app pronounces words in several accents.
- A car reads incoming messages aloud.

## Practical Applications

- Narration for tutorials and e-learning.
- Spoken notifications and alerts.
- Voice for chatbots and phone agents.
- Audio versions of blog posts.

## Code Examples

### Browser: Web Speech API

Built into most modern browsers, but voices vary by device and quality is basic.

```js
const utter = new SpeechSynthesisUtterance("Your order has shipped.");
utter.lang = "en-US";
utter.rate = 1; // speed
const voices = speechSynthesis.getVoices();
if (voices.length) utter.voice = voices.find(v => v.lang === "en-US") || voices[0];
speechSynthesis.speak(utter);
```

### Generic cloud API shape

Call from your server so the key stays private, then send the audio to the client.

```bash
curl -X POST "https://api.example-tts.com/v1/speech" \
  -H "Authorization: Bearer $TTS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"text": "Your order has shipped.", "voice": "friendly-1", "format": "mp3"}' \
  --output reply.mp3
```

## Related Terminology

- **Prosody:** rhythm, stress and intonation of speech.
- **Phoneme:** a basic sound unit.
- **Vocoder:** model that converts a spectrogram to audio.
- **SSML:** markup for controlling pauses, emphasis and pronunciation.
- **Time to first audio:** delay before sound starts, a key latency measure.

## Common Mistakes and Limitations

- **Sending long, written-style text.** Spoken replies should be short, with plain sentences. Avoid reading URLs, tables or markdown symbols aloud.
- **Mispronounced names and acronyms.** Add pronunciation hints or spell things out.
- **Ignoring latency.** Waiting for the whole audio file before playing makes bots feel slow; stream if possible.
- **Disclosure.** If users might think they are speaking to a human, say it is an AI voice.
- **Licensing.** Check the terms for commercial use of a voice and for any generated audio.
- **Cloned voices without permission.** See [Voice Cloning](/topics/voice-ai/voice-cloning).

## Related Topics

- [Speech Synthesis](/topics/voice-ai/speech-synthesis)
- [Voice Cloning](/topics/voice-ai/voice-cloning)
- [Speech-to-Text (STT)](/topics/voice-ai/speech-to-text)
- [Voice AI Latency](/topics/voice-ai/voice-ai-latency)

## Summary

TTS converts text into spoken audio through normalization, pronunciation, acoustic modeling and a vocoder. Good results depend on a suitable voice, short spoken-style text, correct pronunciation and low delay. Use browser speech for quick demos, and a server-side cloud or open-source model for production quality.
