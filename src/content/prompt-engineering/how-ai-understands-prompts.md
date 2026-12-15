---
description: What a language model actually receives when you send a prompt - tokens, context and next-token prediction - and what that means for how you write.
difficulty: beginner
keywords: tokens, context window, next token prediction, prompt, LLM, attention, temperature
related: prompt-engineering/introduction-to-prompt-engineering, prompt-engineering/anatomy-of-a-good-prompt, large-language-models/tokens-and-tokenization, large-language-models/context-window
---

## Introduction

When you chat with an AI, it feels like talking to a person who reads your message and thinks about it. The reality is different, and knowing the difference makes you a much better prompt writer. A model does not "understand" in the human sense. It processes your text as numbers and predicts what text should come next.

## Simple Definition

> A large language model reads your prompt as a sequence of small text pieces called **tokens**, and then generates its answer **one token at a time**, each time choosing a likely next piece based on everything so far.

A **token** is a chunk of text: sometimes a whole word, sometimes part of a word, sometimes punctuation. "Unbelievable" might become two or three tokens. See [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization) for details.

## Why Is It Important?

Once you know the model is continuing text rather than reading your mind, several habits make sense:

- Put needed facts **in the prompt**, because the model only knows what it learned in training plus what you send now.
- Be explicit, because the model fills gaps with the most *typical* answer, not your specific one.
- Watch length, because there is a limit to how much text fits.

## How Does It Work?

```mermaid
%% title: From your text to the answer
flowchart TD
    A(["Your prompt text"]):::client --> B["Split into tokens"]:::service
    B --> C["Tokens become numbers"]:::service
    C --> D["Model scores possible next tokens"]:::ai
    D --> E["One token is picked"]:::ai
    E --> F{"Finished?"}
    F -- "No: add token to the text, repeat" --> D
    F -- "Yes" --> G(["Answer"]):::ok
```

1. **Tokenization.** Your text is split into tokens and each is mapped to a number.
2. **Attention.** The model weighs how every token relates to the others. In "The bottle leaked because *it* was cracked", it works out that "it" refers to the bottle. This mechanism is part of the [transformer architecture](/topics/large-language-models/transformer-architecture).
3. **Prediction.** The model produces a probability for each possible next token, picks one, adds it to the text, and repeats. Settings such as [temperature](/topics/large-language-models/temperature-and-top-p) control how adventurous that pick is.

### The context window

The model can only consider a limited amount of text at once, called the [context window](/topics/large-language-models/context-window). It includes your prompt, any earlier conversation, and the answer being generated. Anything outside it is simply invisible to the model.

### No memory between requests

By default, each API request stands alone. A chatbot "remembers" earlier messages only because the application sends the previous conversation again with every new message.

## Real-World Examples

**Ambiguity.** Prompt: "Summarize this." The model must guess length, audience and focus. It picks a statistically typical summary. Prompt: "Summarize this refund policy in three bullet points for a customer." The guess space shrinks.

**Missing facts.** Asking a support bot "What is your return window?" without providing your policy makes it produce a plausible-sounding answer, which may be wrong. Pasting the policy into the prompt turns a guess into a lookup.

**Wording effects.** The model completes patterns. A prompt that begins like a formal legal memo tends to get a formal continuation. A casual tone in your request often pulls casual output.

## Practical Applications

- **Debugging odd answers:** ask what the model could not see (missing context) or what was ambiguous.
- **Controlling cost:** you pay by tokens, so concise prompts and bounded outputs save money.
- **Designing chat features:** decide what history to resend, since you control what the model "remembers".
- **Placing information:** put key instructions clearly and avoid burying them in a huge pile of text.

## Code Examples

A chat application must resend history itself. This shows the idea:

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // key from environment, server-side only

const history: { role: "user" | "assistant"; content: string }[] = [];

async function ask(question: string) {
  history.push({ role: "user", content: question });

  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 300,
    messages: history, // the whole conversation is sent every time
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  history.push({ role: "assistant", content: text });
  return text;
}
```

Step by step: each question is added to `history`, the entire list is sent to the model, and the reply is appended so the next call includes it. Remove the resending and the model would have no idea what was said earlier. In real apps you also trim old messages so the history stays inside the context window.

## Related Terminology

- **Token:** a small piece of text the model reads and writes.
- **Context window:** the maximum text the model can consider at once.
- **Inference:** running a trained model to produce output.
- **Temperature:** a setting controlling randomness in token choice.
- **Embedding:** the numeric representation of text meaning, covered in the Embeddings category.

## Common Mistakes / Limitations

- **Assuming the model knows your private data**, such as your company docs, unless you provide it.
- **Assuming it remembers last week's chat.** It does not, unless your app supplies it.
- **Thinking confident tone means correct.** The model predicts fluent text; it does not check facts by default.
- **Sending huge irrelevant context.** More text is not always better; relevant text is.
- **Expecting identical output every time.** Sampling makes answers vary.

## Related Topics

[Introduction to Prompt Engineering](/topics/prompt-engineering/introduction-to-prompt-engineering), [Anatomy of a Good Prompt](/topics/prompt-engineering/anatomy-of-a-good-prompt), [Context Window](/topics/large-language-models/context-window), [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).

## Summary

- Models read tokens and generate the answer one token at a time.
- They fill gaps with typical guesses, so explicit prompts win.
- Only what is inside the context window is visible, and nothing persists between requests unless you resend it.
- Knowing this explains most "why did it answer that?" puzzles.
