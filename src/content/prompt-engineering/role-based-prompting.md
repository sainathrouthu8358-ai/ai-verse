---
description: Assign a persona or area of expertise to steer a model's tone, vocabulary and depth - and learn what a role can and cannot do.
difficulty: beginner
keywords: role prompting, persona, expertise, tone, audience, system prompt, assistant
related: prompt-engineering/anatomy-of-a-good-prompt, prompt-engineering/system-prompts, prompt-engineering/few-shot-prompting, prompt-engineering/common-prompting-mistakes
---

## Introduction

Ask a doctor, a teacher and a salesperson to explain the same medicine and you will get three different explanations. Each has a different goal, vocabulary and level of detail. You can get a similar effect from a language model by telling it who it should be. That is role-based prompting.

## Simple Definition

> **Role-based prompting** means telling the model to act as a particular persona or expert, such as "a friendly support agent" or "a senior WordPress developer", so its answers match that perspective.

It is one of the five building blocks in [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt).

## Why Is It Important?

A role is a compact way to set several things at once:

- **Tone:** formal, playful, calm, concise.
- **Vocabulary and depth:** beginner-friendly or expert-level.
- **Focus:** what to pay attention to, such as security in a code review.
- **Audience awareness:** who the answer is for.

Without a role, the model defaults to a generic helpful-assistant voice that suits nobody in particular.

## How Does It Work?

During training the model saw text written by and for many kinds of people. A role statement makes certain styles and kinds of content more likely to be continued. It changes how the model *writes*; it does not install new knowledge.

### Same question, different roles

Question: "What is caching?"

| Role | Likely style of answer |
|---|---|
| No role | Balanced general definition |
| "You are a patient teacher explaining to a 12-year-old." | Simple analogy, such as keeping snacks in your desk instead of walking to the kitchen |
| "You are a senior backend engineer writing for peers." | Terms like TTL, invalidation and cache hit ratio, plus trade-offs |
| "You are a WordPress performance consultant." | Page caching plugins, object caching, CDN advice |

```flow
title: How a role shapes output
Role statement -> Shifts tone, vocabulary and focus -> Task and context -> Answer in the chosen voice
```

## Real-World Examples

**Before:**

```text
Review this PHP snippet.
```

**After:**

```text
You are a senior WordPress developer doing a security-focused code review.
Review the PHP snippet below. List problems such as missing sanitization,
missing nonce checks and unescaped output, each with a one-line fix.
```

The second prompt yields a targeted review instead of a vague "looks fine" summary. Notice that the role comes with a clear task. A role alone is not enough.

Other examples: a "friendly onboarding guide" for a SaaS app, a "neutral interviewer" for a mock interview tool, or a "concise technical writer" for release notes.

## Practical Applications

- **Chatbots:** the assistant's persona, such as the brand's support voice, is usually defined once in the [system prompt](/topics/prompt-engineering/system-prompts).
- **Education apps:** "explain as a tutor, ask a check question at the end".
- **Content tools:** match different roles to different audiences, such as a beginner newsletter versus a developer changelog.
- **Review and critique:** ask for the viewpoint of an editor, a QA tester or a skeptical customer to find weaknesses.

## Code Examples

The role is naturally placed in the `system` field:

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // key is read from the environment; run on the server

export async function reviewSnippet(code: string) {
  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 500,
    system:
      "You are a senior WordPress developer doing a security-focused code review. " +
      "List each problem with a one-line fix. If you find none, say so.",
    messages: [{ role: "user", content: `Review this code:\n\n${code}` }],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}
```

Step by step: the persona and the job go in `system`, so they apply to the whole conversation. The user message carries only the data. Swapping the system text swaps the reviewer, without touching any other code.

## Related Terminology

- **Persona:** the character or voice the model adopts.
- **System prompt:** standing instructions where roles are usually set.
- **Tone:** the emotional style of the writing.
- **Audience:** who the output is written for.

## Common Mistakes / Limitations

- **Thinking a role grants real expertise.** "You are a world-class lawyer" changes style; it does not make legal advice reliable. Verify important content.
- **Over-the-top roles** ("the greatest genius ever") that add nothing.
- **Role without a task or constraints**, leaving behavior vague.
- **Conflicting roles**, such as "be extremely brief" and "explain in great depth".
- **Using roles for facts you should supply.** If the answer depends on your policy, put the policy in the prompt as context.
- **Persona drift** in long chats, where the model gradually loosens the voice. Restating the role in standing instructions helps.

## Related Topics

[Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt), [System Prompts](/topics/prompt-engineering/system-prompts), [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting), [Common Prompting Mistakes](/topics/prompt-engineering/common-prompting-mistakes).

## Summary

- A role steers tone, vocabulary, depth and focus.
- It changes style, not true knowledge, so verify critical answers.
- Pair the role with a clear task and the context the model needs.
- In apps, set the role once in the system prompt.
