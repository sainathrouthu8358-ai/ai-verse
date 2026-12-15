---
description: Why the way you phrase a request changes the quality of an AI answer, and how to start writing prompts that work on purpose rather than by luck.
difficulty: beginner
keywords: prompt engineering, prompt, LLM, instructions, chatbot, clarity, iteration
related: prompt-engineering/how-ai-understands-prompts, prompt-engineering/anatomy-of-a-good-prompt, prompt-engineering/zero-shot-prompting, prompt-engineering/common-prompting-mistakes
---

## Introduction

If you have ever typed a question into a chatbot, received a vague answer, rephrased it, and suddenly got something great, you have already done prompt engineering. The model did not become smarter between attempts. You simply gave it better directions.

For a frontend or WordPress developer, a useful comparison is a client brief. "Make the site look modern" produces a very different result from "a one-page landing site, blue and white, with a pricing table and a contact form." Same designer, very different output. Language models behave the same way.

## Simple Definition

> **Prompt engineering** is the practice of writing and refining the input (the *prompt*) you give to an AI model so that it reliably produces the output you want.

A **prompt** is everything you send to the model: your question, instructions, examples and any background information. An **LLM** (large language model) is the kind of AI, such as the one behind many chatbots, that reads text and writes text back.

## Why Is It Important?

- **Quality:** the same model can give a poor or an excellent answer depending only on the prompt.
- **Cost and speed:** a clear prompt avoids retries, and retries cost both time and money in API-based apps.
- **Reliability:** an app cannot rely on "it usually works". Production features need predictable output.
- **No training needed:** prompting changes behavior instantly, while [fine-tuning](/topics/advanced-ai/fine-tuning-ai-models) a model takes data, time and expertise.

For an aspiring AI application developer, prompts are the main "code" you write when working with a model. They deserve the same care as any other part of your app.

## How Does It Work?

A model does not understand your intent by magic. It predicts a useful continuation of the text you gave it. The more clearly your text points to the answer you want, the more likely the prediction lands there. (The next article, [How AI Understands Prompts](/topics/prompt-engineering/how-ai-understands-prompts), explains what happens inside.)

Prompt engineering is therefore a loop, not a one-time act:

```mermaid
%% title: The prompt engineering loop
flowchart TD
    A(["Write a first prompt"]):::client --> B["Run it on real examples"]:::ai
    B --> C["Look at where the output is wrong"]:::human
    C --> D["Adjust the prompt"]:::service
    D -- "Run again" --> B
```

### Before and after

| Version | Prompt | Likely result |
|---|---|---|
| Vague | "Write a product description." | Generic text of random length and tone |
| Better | "Write a 50-word product description for a stainless steel water bottle. Friendly tone, mention it keeps drinks cold for 24 hours, end with a call to action." | Focused, usable copy on the first try |

Nothing technical changed. The second prompt simply states the task, the facts, the length, the tone and the ending.

## Real-World Examples

- **E-commerce:** generating consistent product descriptions from a spreadsheet of specs.
- **Customer support chatbot:** instructing the bot to answer only from your return policy and to be polite but brief.
- **WordPress:** drafting meta descriptions for hundreds of posts in the same style.
- **Business software:** summarizing a long meeting transcript into decisions and action items.

## Practical Applications

Prompt engineering appears anywhere you use a model: chat assistants, content tools, data extraction, classification of emails or tickets, code helpers and AI agents. Whether you are chatting manually or calling an API, the same principles apply. The skills build in layers: basics such as [clear structure](/topics/prompt-engineering/anatomy-of-a-good-prompt), then techniques such as [examples](/topics/prompt-engineering/few-shot-prompting), then application-level design such as [system prompts](/topics/prompt-engineering/system-prompts).

## Code Examples

In an app, a prompt is just a string sent from your server. A minimal call looks like this:

```ts
import Anthropic from "@anthropic-ai/sdk";

// The SDK reads the API key from the ANTHROPIC_API_KEY environment variable.
// Run this on your server, never in browser code, or your key would be exposed.
const client = new Anthropic();

const response = await client.messages.create({
  model: "claude-haiku-5-5",
  max_tokens: 200,
  messages: [
    {
      role: "user",
      content:
        "Write a 50-word description of a stainless steel water bottle. Friendly tone. Mention it keeps drinks cold for 24 hours.",
    },
  ],
});

console.log(response.content[0].type === "text" ? response.content[0].text : "");
```

Step by step: you create a client, send one user message containing your prompt, limit the reply with `max_tokens`, and read the text from the response. Improving the feature mostly means improving that one string.

## Related Terminology

- **Prompt:** the full input sent to a model.
- **Completion / response:** the model's output.
- **Instruction:** the part of a prompt that says what to do.
- **Context:** background information supplied with the instruction.
- **Iteration:** testing and revising a prompt repeatedly.

## Common Mistakes / Limitations

- **Being vague** and hoping the model guesses your intent.
- **Testing on one example only.** A prompt that works once may fail on the next input.
- **Treating prompts as magic spells.** Clever wording tricks matter less than clear requirements.
- **Believing a good prompt guarantees truth.** Models can still state false things; see [AI Hallucinations](/topics/generative-ai/ai-hallucinations).
- **Ignoring that models differ.** A prompt tuned for one model may need small changes for another.

## Related Topics

[How AI Understands Prompts](/topics/prompt-engineering/how-ai-understands-prompts), [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt), [Zero-Shot Prompting](/topics/prompt-engineering/zero-shot-prompting), [Common Prompting Mistakes](/topics/prompt-engineering/common-prompting-mistakes).

## Summary

- Prompt engineering is writing and refining model input to get reliable output.
- Clear task, facts, length and tone beat vague requests.
- It is an iterative loop: write, test on real cases, adjust.
- In applications, prompts are a core piece of your code, and the API key stays on the server.
