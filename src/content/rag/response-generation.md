---
description: The generation step turns retrieved context into a grounded answer with citations. Learn prompting for grounding, citation formats, refusing to guess, and verifying answers.
difficulty: intermediate
keywords: response generation, grounded answer, citations, hallucination, temperature, abstain, I don't know, attribution
related: rag/context-injection, rag/retrieving-relevant-information, rag/rag-evaluation, generative-ai/ai-hallucinations, ai-development/streaming-responses
---

## Introduction

After retrieval and context injection, the language model finally writes the answer. This is the "G" in RAG. The goal is different from a normal chat: you do not want the model to be creative or to show off what it remembers from training. You want it to act like a careful researcher who **reads the provided pages and reports what they say**, with references.

## Simple Definition

> **Response generation** in RAG is asking the LLM to compose an answer that is based on the supplied sources, cites them, and admits when they are not enough.

## Why Is It Important?

- **Trust.** Users believe answers more, and can verify them, when each claim points to a source.
- **Fewer hallucinations.** A [hallucination](/topics/generative-ai/ai-hallucinations) is a confident but invented statement. Grounding instructions and an explicit "I don't know" path reduce them sharply, though never to zero.
- **Usability.** Good generation turns a pile of chunks into a clear, short, correctly formatted answer.

## How Does It Work?

```flow
title: Grounded generation
Augmented prompt -> LLM reads sources -> Draft answer with [n] citations -> Check / format -> User
```

1. **Instruct for grounding.** Tell the model to use only the sources, and what to say if the answer is missing.
2. **Ask for citations.** Number sources in the prompt and ask the model to mark each claim, e.g. "[1]".
3. **Lower the randomness.** A low `temperature` (the setting that controls how adventurous word choice is) gives steadier, more factual output.
4. **Post-process.** Map citation numbers back to real titles and links, and strip any number that does not exist.
5. **Stream it.** Show the text as it is produced; see [Streaming AI Responses](/topics/ai-development/streaming-responses).

```mermaid
%% title: Grounded answer with citations and streaming
%%{init: {"sequence": {"width": 130, "diagramMarginX": 10, "actorMargin": 30}}}%%
sequenceDiagram
    autonumber
    participant U as User
    participant A as App
    participant V as Vector DB
    participant L as LLM
    U->>A: Question
    A->>V: Embed question, search
    V-->>A: Top-k chunks
    alt No chunk passes threshold
        A-->>U: Not found
    else Chunks found
        A->>L: Sources + question
        loop Streaming
            L-->>A: Text with [n]
            A-->>U: Show text live
        end
        A->>A: Map [n] to links
        A-->>U: Answer + sources
    end
```

### Citation styles

| Style | Example | Notes |
|---|---|---|
| Inline numbers | "Refunds take 5 days [2]." | Easiest to implement and verify |
| Quote plus source | "'within 30 days' (Policy, p. 4)" | Strongest evidence, longer |
| Source list at end | "Sources: Policy, FAQ" | Weak: does not show which claim came from where |

### Handling the "not found" case

Two layers work well together. First, retrieval-side: if no chunk passes a similarity threshold, skip the model and reply "I couldn't find that." Second, prompt-side: instruct the model to answer with a fixed phrase when the sources do not cover the question. Fixed phrases are easy for your code to detect.

### Limits of grounding

Even with sources, a model can misread a table, merge two chunks wrongly, or cite a source that does not say what it claims. Grounded does not mean guaranteed. That is why evaluation matters: see [RAG Evaluation](/topics/rag/rag-evaluation).

## Real-World Examples

- **Banking FAQ bot:** "Not enough information; please contact support" is preferred over a plausible but wrong fee.
- **Research assistant:** answers quote a sentence and cite the paper and page.
- **Internal wiki bot:** the answer ends with links to the three pages it used.

## Practical Applications

Customer support, legal and compliance lookups, onboarding assistants, and technical documentation search all rely on well-grounded generation. In regulated areas, add a human review step or show the source passages beside the answer.

## Code Examples

Generating a cited answer with the Anthropic Python SDK (server side, key from the environment). It uses the prompt builder from [Context Injection](/topics/rag/context-injection).

```python
import re
import anthropic

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

def generate(system: str, user: str, chunks: list[dict]) -> dict:
    msg = client.messages.create(
        model="claude-sonnet-5-5",  # use whichever current model you prefer
        max_tokens=600,
        temperature=0.2,            # low: stay close to the sources
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    answer = msg.content[0].text

    # Map [1], [2] back to real sources; ignore numbers that do not exist
    cited = sorted({int(n) for n in re.findall(r"\[(\d+)\]", answer)})
    sources = [chunks[n - 1]["meta"] for n in cited if 1 <= n <= len(chunks)]
    return {"answer": answer, "sources": sources}
```

Step by step: send the system rules and the sources-plus-question message; read the text of the reply; extract citation numbers with a regular expression; and keep only valid ones, so a made-up `[9]` never reaches the user.

## Related Terminology

- **Grounding / groundedness:** how well an answer is supported by the sources.
- **Attribution:** linking claims to their source.
- **Abstention:** deliberately declining to answer.
- **Temperature:** randomness setting for generation.
- **Faithfulness:** whether the answer contradicts or goes beyond the context.

## Common Mistakes

- Leaving temperature high and wondering why answers drift.
- Not telling the model it may say "I don't know", so it guesses.
- Displaying citations without validating them.
- Letting the model blend its own memory with the sources, giving answers you cannot trace.
- Returning long essays when users wanted two sentences.

## Related Topics

[Context Injection](/topics/rag/context-injection), [Retrieving Relevant Information](/topics/rag/retrieving-relevant-information), [RAG Evaluation](/topics/rag/rag-evaluation), [AI Hallucinations](/topics/generative-ai/ai-hallucinations).

## Summary

- Generation should read the sources and report, not improvise.
- Instruct for grounding, number the sources, and require citations.
- Give the model a clear way to say it does not know, and validate citations in code.
- Grounded is not guaranteed; measure quality with evaluation.
