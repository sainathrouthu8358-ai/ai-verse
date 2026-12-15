---
description: Speaker diarization answers "who spoke when?" in a recording with several people. Learn how it works, how it differs from speaker identification, and how it is used in meeting transcripts and call analytics.
difficulty: intermediate
keywords: diarization, speaker diarization, who spoke when, multi-speaker, transcription, speaker embeddings, clustering, meeting notes, call center
related: voice-ai/speaker-identification, voice-ai/speech-to-text, voice-ai/vad, voice-ai/asr
---

## Introduction

Imagine receiving a plain transcript of a one-hour meeting: one long block of text with no indication of who said what. It is almost useless. You cannot tell which decisions the manager made, what the customer complained about, or who agreed to do which task.

**Speaker diarization** fixes this. It splits a recording into segments and labels each one by speaker, producing a transcript like "Speaker 1: …, Speaker 2: …". The name comes from "diary": a record of who spoke when.

## Simple Definition

> **Speaker diarization** is the process of partitioning an audio recording into time segments and assigning each segment to a speaker, without necessarily knowing who those speakers are.

The key point is that diarization labels speakers as **anonymous** (Speaker A, Speaker B). It tells you *that* two different people spoke and *when*, not their names. Putting a name to a voice is a separate task called [speaker identification](/topics/voice-ai/speaker-identification).

| | Diarization | Speaker identification |
|---|---|---|
| Question answered | Who spoke when? | Who is this person? |
| Needs known voice samples? | No | Yes (enrolled voices) |
| Output | Anonymous labels per segment | A real identity |
| Typical use | Meeting and call transcripts | Voice login, security |

```mermaid
%% title: Diarization vs speaker identification
flowchart LR
    subgraph DIA["DIARIZATION: who spoke when?"]
        direction TB
        D1(["Recording"]):::client --> D2["Embedding per segment"]:::ai
        D2 --> D3["Cluster similar embeddings"]:::service
        D3 --> D4(["Anonymous labels<br/>Speaker 1, Speaker 2"]):::ok
    end
    subgraph SID["IDENTIFICATION: who is this?"]
        direction TB
        I1(["Audio"]):::client --> I2["Embedding"]:::ai
        I2 --> I3["Compare with enrolled voices"]:::service
        I3 --> I4(["A real identity"]):::ok
    end
    DIA ~~~ SID
```


## Why Is It Important?

Speech-to-text alone gives you words, but most real conversations involve several people. Diarization makes the text usable:

- **Meeting notes** can attribute action items to the right person.
- **Call-center analytics** can separate the agent's words from the customer's, so you can measure talk time or sentiment per side.
- **Interviews and podcasts** become readable with clear turns.
- **Summaries from an LLM** become far more accurate when the model knows who said what.

## How Does It Work?

Most diarization systems follow the same pipeline:

```flow
title: A typical diarization pipeline
Audio -> Voice activity detection -> Split into short segments -> Speaker embedding per segment -> Cluster similar embeddings -> Speaker labels with timestamps
```

1. **Voice activity detection (VAD).** First remove silence and noise, keeping only the parts where someone is speaking. See [Voice Activity Detection](/topics/voice-ai/vad).
2. **Segmentation.** Cut the speech into short windows (often a second or two) or at points where the voice seems to change.
3. **Speaker embeddings.** A neural network turns each segment into a list of numbers (an [embedding](/topics/embeddings/introduction-to-embeddings)) that captures the *characteristics of the voice*: pitch, timbre, speaking style. Segments from the same person land close together.
4. **Clustering.** An algorithm such as agglomerative or spectral [clustering](/topics/machine-learning/clustering) groups similar embeddings. Each cluster becomes one speaker. The number of speakers is either given or estimated.
5. **Resegmentation and output.** Boundaries are refined and the result is a list like `0:00–0:07 Speaker 1`, `0:07–0:15 Speaker 2`.

Some newer systems use **end-to-end neural diarization**, a single model that outputs speaker labels directly and handles overlapping speech better than the classic pipeline.

### Combining with transcription

Transcription and diarization usually run as two outputs that are merged by timestamp: the speech-to-text model produces words with times, the diarizer produces speaker segments, and each word is assigned to whichever speaker segment contains it.

## Real-World Examples

- **Video-call tools** that generate "who said what" meeting transcripts and summaries.
- **Contact centers** that automatically separate agent and caller to check scripts, compliance and sentiment.
- **Medical dictation** distinguishing clinician from patient.
- **Journalism and research** tools that transcribe interviews with labeled speakers.

## Practical Applications

If you are building a transcription feature, decide early whether you need speaker labels. Many cloud speech services and open-source toolkits offer diarization as an option on top of transcription. For two-party phone calls, a simpler trick often works better: record each side on a **separate audio channel**, so no diarization is needed.

## Code Examples

A common open-source option is the `pyannote.audio` library. This sketch shows the general shape; model names, access requirements and versions change, so check the library's current documentation before using it.

```python
from pyannote.audio import Pipeline

# Load a pretrained diarization pipeline (requires accepting the model's terms
# and providing a Hugging Face access token; see the library docs).
pipeline = Pipeline.from_pretrained(
    "pyannote/speaker-diarization-3.1",
    use_auth_token="YOUR_HF_TOKEN",  # keep tokens in environment variables
)

# Run it on an audio file. Optionally hint at the number of speakers.
diarization = pipeline("meeting.wav", num_speakers=3)

# Each turn has a start time, an end time and an anonymous speaker label.
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:6.1f}s - {turn.end:6.1f}s  {speaker}")
```

Step by step: the pipeline loads the VAD, embedding and clustering components together, you pass an audio file, and it returns time ranges labeled `SPEAKER_00`, `SPEAKER_01` and so on. To get a labeled transcript you would then align these ranges with word timestamps from your speech-to-text model.

## Related Terminology

- **Speaker turn** — a continuous stretch where one person speaks.
- **Speaker embedding** — a numeric fingerprint of a voice segment (often called a d-vector or x-vector).
- **Overlapping speech** — two people talking at once; the hardest case for diarization.
- **Diarization Error Rate (DER)** — the standard accuracy metric: the share of time that is missed, falsely detected or attributed to the wrong speaker.
- **Enrollment** — registering a known voice, needed for identification but not diarization.

## Common Mistakes and Limitations

- **Expecting names.** Diarization only gives anonymous labels; you must map them to people yourself (for example from the meeting's participant list).
- **Overlapping speech and crosstalk** cause errors, especially in noisy rooms.
- **Wrong speaker count.** Too few clusters merge people; too many split one person into two.
- **Short utterances** ("yes", "mm-hmm") carry too little voice information to cluster reliably.
- **Privacy.** Voice data is personal data; tell people when recordings are analysed and follow the consent rules that apply to you.

## Related Topics

[Speaker Identification](/topics/voice-ai/speaker-identification), [Speech-to-Text (STT)](/topics/voice-ai/speech-to-text), [Voice Activity Detection (VAD)](/topics/voice-ai/vad), [Automatic Speech Recognition (ASR)](/topics/voice-ai/asr).

## Summary

- Diarization answers **who spoke when**, labeling speakers anonymously.
- The classic pipeline: VAD → segmentation → speaker embeddings → clustering.
- It is merged with speech-to-text by timestamp to produce labeled transcripts.
- Overlapping speech, short utterances and an unknown number of speakers are the main difficulties.
- Separate audio channels, when available, can avoid the problem entirely.
