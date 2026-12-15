---
description: Voice cloning recreates a specific person's voice from audio samples. Learn how it works and the consent, fraud, legal and ethical issues that come with it.
difficulty: intermediate
keywords: voice cloning, deepfake, consent, fraud, synthetic voice, voice conversion, watermark, ethics
related: voice-ai/speech-synthesis, voice-ai/text-to-speech, voice-ai/speaker-identification, voice-ai/how-voice-ai-works
---

## Introduction

Every voice has a character: pitch, accent, rhythm and tone. **Voice cloning** is the technique of making a computer speak in the voice of a particular person. It is impressive and useful, and it is also one of the clearest examples of AI that needs rules and responsibility.

## Simple Definition

> **Voice cloning** is creating a synthetic voice that closely imitates a specific real person's voice, using recordings of that person.

## Why Is It Important?

**Legitimate benefits:**

- People who lose their voice to illness (for example throat surgery or motor neurone disease) can keep speaking in something like their own voice.
- Creators can narrate content, or dub it into other languages, in a consistent voice.
- Companies can license a voice actor's voice for products, with permission and payment.
- Games and film can generate extra lines without recalling the actor.

**Serious risks:** scams, impersonation, fake news and harassment. Understanding both sides is essential for anyone building voice products.

## How Does It Work?

```flow
title: Two common approaches
Voice samples -> Extract speaker features -> Condition a TTS model -> New speech in that voice
Your speech -> Voice conversion model -> Same words in target voice
```

1. **Collect samples.** From a few seconds to several hours of clean speech.
2. **Capture the voice's identity.** A model turns the samples into a numeric summary of the voice, sometimes called a **speaker embedding**.
3. **Generate.** Either:
   - **Text-to-speech cloning:** a TTS model reads any text using that voice identity ([text-to-speech](/topics/voice-ai/text-to-speech)).
   - **Voice conversion:** a person speaks, and the model changes the sound of the voice while keeping the words and timing.

| Type | Samples needed | Quality |
|---|---|---|
| **Zero-shot / instant** | Seconds | Good resemblance, less consistent |
| **Fine-tuned / professional** | Minutes to hours | Higher fidelity and expressiveness |

## Real-World Examples

- **Accessibility:** a patient banks recordings before surgery and later uses a synthetic voice for communication.
- **Dubbing:** a presenter's English video is released in Spanish in a similar-sounding voice, with their agreement.
- **Branded voice:** a company contracts an actor, records them in a studio, and licenses a synthetic version.
- **Fraud (harmful):** a caller imitates a relative or executive's voice to demand an urgent money transfer.

## Practical Applications

- Narration and audiobooks, with signed consent from the speaker.
- Personalised assistants and accessibility tools.
- Localization of training or marketing content.

## Consent, Fraud and Legal Considerations

Treat these as design requirements, not afterthoughts.

- **Explicit consent.** Only clone your own voice or a voice whose owner has clearly agreed, ideally in writing and recorded, covering purpose, duration and compensation. Verify that the person submitting samples really is the speaker.
- **Fraud and impersonation.** Cloned voices are used in scam calls and to trick voice-based security. Do not use voice alone to authorize money or account changes; add other verification. Families and teams can agree a code word.
- **Law varies.** Many places treat voice as part of a person's identity or likeness ("right of publicity"), protect privacy and biometric data, and are introducing rules on deepfakes and synthetic media disclosure. Rules differ by country and change quickly, so check current law and take legal advice for commercial work.
- **Deceased and public figures.** Using a voice of someone who has died, or of a public figure, raises extra legal and moral issues. Estates and platform policies may forbid it.
- **Transparency.** Label synthetic audio clearly. Some providers add inaudible **watermarks** so generated speech can be detected, though detection is not foolproof.
- **Data protection.** Voice samples can identify a person, so store them securely, limit retention and let people withdraw consent and delete their data.
- **Livelihoods.** Voice actors worry about unpaid replacement. Fair contracts and compensation matter.

```mermaid
%% title: Consent-gated voice cloning workflow
flowchart TD
    A(["Request to clone a voice"]):::client --> Q{"Owner clearly consented<br/>and verified as speaker?"}:::human
    Q -- "No" --> X(["Do not clone"]):::fail
    Q -- "Yes" --> S["Collect voice samples"]:::service
    S --> M["Model captures voice identity<br/>speaker embedding"]:::ai
    M --> G["Generate speech<br/>TTS cloning or voice conversion"]:::ai
    G --> W["Label as synthetic<br/>optional watermark"]:::service
    W --> D[("Samples stored securely,<br/>deletable on request")]:::store
```


## Related Terminology

- **Deepfake:** realistic fake media made with AI.
- **Speaker embedding:** numeric fingerprint of a voice.
- **Voice conversion:** changing one voice into another while keeping the content.
- **Zero-shot cloning:** cloning from a very short sample.
- **Watermarking:** hidden signal marking audio as AI-generated.
- **Liveness / anti-spoofing:** methods to detect fake or replayed voices.

## Common Mistakes and Limitations

- **Cloning without permission** because the audio is "publicly available" online.
- **Using voice as the only password.** Voice biometrics can be spoofed; see [Speaker Identification](/topics/voice-ai/speaker-identification).
- **Assuming clones are perfect.** Emotion, singing, rare words and long passages can expose artifacts.
- **No disclosure.** Listeners may feel deceived if they were not told.
- **Weak upload checks.** Platforms that let anyone upload any voice invite abuse.

## Related Topics

- [Speech Synthesis](/topics/voice-ai/speech-synthesis)
- [Text-to-Speech (TTS)](/topics/voice-ai/text-to-speech)
- [Speaker Identification](/topics/voice-ai/speaker-identification)
- [AI Safety and Security](/topics/advanced-ai/ai-safety-and-security)

## Summary

Voice cloning can restore voices, localize content and personalize products, but it can equally enable scams and impersonation. Build it with explicit consent, strong verification, clear disclosure, secure storage and attention to local law. If you cannot show that the speaker agreed, do not clone the voice.
