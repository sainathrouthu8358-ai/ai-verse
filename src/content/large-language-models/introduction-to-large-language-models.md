---
description: What a large language model is, why predicting the next word at huge scale produces such flexible behavior, and what it means for developers building apps.
difficulty: beginner
keywords: LLM, large language model, next token prediction, chatbot, generative AI, foundation model
related: large-language-models/how-llms-work, large-language-models/tokens-and-tokenization, large-language-models/parameters-and-model-size, generative-ai/introduction-to-generative-ai
---

## Introduction

If you have used ChatGPT, Claude, Gemini or the "AI assistant" inside a website, you have used a **large language model**, usually shortened to **LLM**. It can answer questions, write emails, explain code, summarize documents and translate languages, all from one piece of software. That versatility is new: older software needed a separate program for every task.

This article explains what an LLM really is, with no math, so the rest of this category makes sense.

## Simple Definition

> A **large language model** is a neural network trained on huge amounts of text to predict the next piece of text. Doing that well enough forces it to learn grammar, facts, reasoning patterns and writing styles.

Think of your phone's keyboard suggesting the next word. An LLM is the same idea scaled up enormously: instead of guessing one word from a few habits, it reads your whole message and guesses the best continuation using patterns learned from billions of pages.

## Why Is It Important?

- **One model, many tasks.** The same model can classify support tickets, draft product descriptions and extract data from invoices. You change the instructions, not the code.
- **Natural language as the interface.** Users and developers can simply describe what they want.
- **Lower barrier for developers.** You do not need to train anything. You call an API and get capable language skills, much like calling a payment API instead of building a bank.

## How Does It Work?

At the simplest level, an LLM repeats one loop:

```mermaid
%% title: The core loop
flowchart TD
    A(["Your text"]):::client --> B["Split into tokens"]:::service
    B --> C["Model scores every possible next token"]:::ai
    C --> D["Pick one token"]:::service
    D --> E["Append it to the text"]:::service
    E --> F{"Done?"}
    F -- "No: repeat" --> C
    F -- "Yes" --> G(["Full answer"]):::ok
```

1. Your text is split into small pieces called **tokens** (see [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization)).
2. The model produces a probability for every possible next token. "The capital of France is" gives "Paris" a very high probability.
3. One token is chosen (how randomly is controlled by settings such as [Temperature and Top-P](/topics/large-language-models/temperature-and-top-p)).
4. That token is added to the text, and the loop runs again.

A full answer is just this loop repeated hundreds of times. The deeper mechanics are in [How LLMs Work](/topics/large-language-models/how-llms-work).

### Why "large"?

"Large" refers to the number of adjustable numbers inside the model, called **parameters**, and to the amount of training text. Billions of parameters trained on enormous text collections let the model capture subtle patterns. See [Parameters and Model Size](/topics/large-language-models/parameters-and-model-size).

### Why does predicting words lead to skills?

To predict the next word in "2 + 2 =", the model benefits from learning arithmetic. To continue a legal contract, it benefits from learning legal phrasing. Prediction is a simple goal, but doing it accurately across all kinds of text rewards learning many skills along the way.

## Real-World Examples

- **Customer support chatbot** that answers from your help center.
- **Writing assistants** in email and document tools.
- **Code assistants** that suggest or explain code in your editor.
- **E-commerce** tools generating product descriptions or summarizing reviews.
- **Business software** extracting fields from contracts or drafting meeting summaries.

## Practical Applications

As a developer you typically use an LLM through an API: you send text (a prompt) and receive text back. Common patterns include chat, summarizing, classifying, extracting structured data, and answering questions over your own documents. The API call must happen on your server so your key stays secret.

## Related Terminology

| Term | Meaning |
|---|---|
| Prompt | The text you send to the model |
| Token | A small piece of text the model reads and writes |
| Parameters | The learned numbers inside the model |
| Context window | How much text the model can consider at once |
| Inference | Running a trained model to get an answer |
| Foundation model | A large general model that can be adapted to many tasks |

## Common Mistakes/Limitations

- **Treating it as a database.** An LLM generates plausible text; it does not look facts up. It can state false things confidently (see [AI Hallucinations](/topics/generative-ai/ai-hallucinations)).
- **Assuming it knows recent events.** Its knowledge stops at its training cutoff unless you give it fresh information.
- **Assuming it understands like a human.** It is powerful at patterns but can fail at simple counting or logic puzzles.
- **Ignoring cost.** You pay by tokens, so long prompts add up.

Check your provider's documentation for current models and limits, as these change often.

## Related Topics

- [How LLMs Work](/topics/large-language-models/how-llms-work)
- [Transformer Architecture](/topics/large-language-models/transformer-architecture)
- [Context Window](/topics/large-language-models/context-window)
- [LLM Training Process](/topics/large-language-models/llm-training-process)

## Summary

An LLM is a neural network trained to predict the next token in text. At large scale, that single goal produces a flexible tool that can write, summarize, translate and reason about text. You use it by sending prompts to an API, paying attention to tokens, context limits and its tendency to sound confident even when wrong.
