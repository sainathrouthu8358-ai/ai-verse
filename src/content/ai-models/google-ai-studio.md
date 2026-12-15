---
description: Google AI Studio is a free-to-start browser workspace for trying Gemini, testing prompts and getting an API key. Learn what it does and where it stops.
difficulty: beginner
keywords: Google AI Studio, Gemini, prompt playground, API key, prototyping, system instructions, Vertex AI
related: ai-models/google-gemini, ai-models/openai-api, prompt-engineering/introduction-to-prompt-engineering, ai-development/api-keys-and-authentication
---

## Introduction

Before writing any code, you usually want to experiment: try a prompt, change a setting, upload an image and see what happens. Google AI Studio is a web-based workspace for exactly that with Gemini models. It is also where most developers get their first Gemini API key.

## Simple Definition

> **Google AI Studio** is a browser tool from Google where you can chat with Gemini models, test prompts with adjustable settings, and generate an API key and starter code.

It is a **playground**: a place to prototype, not a place to run your production app.

## Why Is It Important?

- **Fast feedback.** You can test an idea in minutes without installing anything.
- **Cheap learning.** Google has typically offered a free tier for experimentation, with limits. Check the current terms.
- **Bridge to code.** Once a prompt works, the tool can show you equivalent code so you can move it into your project.

## How Does It Work?

```mermaid
%% title: From idea to app
flowchart TD
    subgraph S["In Google AI Studio (browser playground)"]
        direction TB
        A(["Sign in with a Google account"]):::client --> B["Pick a Gemini model"]:::ai
        B --> C["Write and test a prompt"]:::neutral
        C --> D["Tune settings"]:::neutral
        D --> C
    end
    D --> E["Copy generated code<br/>or get an API key"]:::neutral
    subgraph P["In your own project"]
        direction TB
        F["Your server<br/>(key stored server-side)"]:::service -- "API call" --> G["Gemini API"]:::external
    end
    E --> F
```

Typical features, which may change as the product evolves:

| Feature | What it is for |
|---|---|
| Prompt and chat workspace | Try instructions and conversations |
| Model picker | Compare different Gemini models on the same prompt |
| System instructions | Set persistent behaviour, such as tone or role |
| Run settings | Adjust values like temperature and output length |
| File and media input | Try images, audio, video or documents |
| Structured output / tools options | Test JSON responses or tool use |
| Get code | Export a snippet in a supported language |
| API key management | Create keys for the Gemini API |

## Real-World Examples

- A WordPress developer pastes a block of product data and tunes a prompt that rewrites it as clean HTML before building a plugin.
- A team compares two Gemini tiers on twenty sample questions to see whether the cheaper one is good enough.
- A designer uploads a screenshot and asks the model to describe accessibility problems, to see if the idea is worth building.

## Practical Applications

Use AI Studio to draft **system instructions**, check how a model handles your real data, estimate token use, and decide on settings. Save the prompts that work as test cases. Then put the final prompt in your backend, calling the Gemini API with a server-side key.

## Code Examples

AI Studio can generate the code for you. The shape is typically like this (check the code it gives you, since SDKs evolve):

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
  model: process.env.GEMINI_MODEL!, // from Google's current docs
  contents: "Rewrite this headline to be shorter: ...",
});
console.log(response.text);
```

## Related Terminology

- **Playground:** an interactive test area for prompts.
- **System instruction:** guidance applied before the user's messages.
- **Temperature:** controls randomness of output.
- **Prototype:** an early version built to test an idea.
- **Vertex AI:** Google Cloud's enterprise route to Gemini, separate from AI Studio.

## Common Mistakes/Limitations

- **Treating it as production hosting.** It is for experimentation. Production apps call the API from your own server.
- **Putting the API key in frontend code** after copying a snippet. Move it to the server.
- **Pasting sensitive data** without reading how your usage tier handles data.
- **Trusting one lucky output.** Test several inputs, since results vary.
- **Hitting free-tier limits** and assuming the app is broken. Rate limits are normal there.
- **Assuming features stay the same.** The interface and available models change often.

## Related Topics

- [Google Gemini](/topics/ai-models/google-gemini)
- [OpenAI API](/topics/ai-models/openai-api)
- [API Keys and Authentication](/topics/ai-development/api-keys-and-authentication)

## Summary

Google AI Studio is a browser playground for Gemini where you test prompts, adjust settings, try multimodal input and obtain an API key plus starter code. It is ideal for prototyping and learning, but production apps should call the Gemini API from a secure backend. Always check Google's documentation for current models, limits and terms.
