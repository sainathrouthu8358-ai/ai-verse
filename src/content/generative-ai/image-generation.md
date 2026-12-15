---
description: See how AI turns a text description into a picture, where it helps websites and shops, and how to request an image from an API on your server.
difficulty: beginner
keywords: image generation, text-to-image, diffusion, prompt, inpainting, upscaling, alt text, API
related: generative-ai/diffusion-models, generative-ai/how-generative-ai-works, generative-ai/multimodal-ai, generative-ai/video-generation
---

## Introduction

Not long ago, a custom illustration meant hiring a designer or searching stock sites. Today you can type a sentence and get a picture back in seconds. Image generation is now built into design tools, photo editors, ad platforms and website builders.

## Simple Definition

> **Image generation** is the use of AI to create new pictures from input such as a **text prompt**, another image, or both.

The most common form is **text-to-image**: you describe a scene and the model paints it.

## Why Is It Important?

- **Speed.** Concepts, banners and social graphics in seconds instead of days.
- **Cost.** Small teams can create visuals they could not afford to commission for every page.
- **Personalization.** Images can be generated or adapted per campaign, product or customer segment.
- **Exploration.** Designers can compare dozens of ideas before settling on one.

## How Does It Work?

Most modern image generators use **diffusion models**. During training the model takes real pictures, adds random noise step by step until only static remains, and learns to reverse the process. At generation time it starts from pure noise and removes it gradually.

```mermaid
%% title: Text-to-image with diffusion
flowchart TD
    A(["Text prompt"]):::client --> B["Text encoder<br/>words to numbers"]:::ai
    N["Random noise"]:::neutral --> D
    B -- "meaning as numbers" --> D["Denoise one step<br/>guided by the prompt"]:::ai
    D --> E{"Clear enough?"}
    E -- "No: repeat" --> D
    E -- "Yes" --> F["Decode to normal pixels"]:::service
    F --> G(["Final image"]):::ok
```


1. **Understand the prompt.** A text encoder converts your words into numbers that capture meaning. Training on pictures with captions teaches the model to link words to visuals.
2. **Begin with noise.** The starting point is random, which is why the same prompt can give different pictures.
3. **Denoise repeatedly.** Each step makes the image a little clearer while following the prompt.
4. **Decode.** Many systems work in a compressed internal space for speed, then convert the result to normal pixels.

Older approaches such as GANs also exist; see [Diffusion Models](/topics/generative-ai/diffusion-models) and [GANs and VAEs](/topics/generative-ai/gans-and-vaes).

### Common features

| Feature | What it does |
|---|---|
| Text-to-image | Creates a picture from a description |
| Image-to-image | Restyles or varies an existing picture |
| Inpainting | Replaces a selected area (remove an object, change a background) |
| Upscaling | Increases resolution and adds detail |
| Negative prompt (some tools) | Describes what to avoid |

## Real-World Examples

- **E-commerce:** placing a product in different lifestyle settings, or cleaning up backgrounds.
- **Marketing:** ad variations and social media visuals.
- **Web design:** hero images, illustrations and placeholder art.
- **Publishing:** blog illustrations that match an article.
- **Games and prototypes:** concept art and textures.

## Practical Applications

- Build an "AI banner" button inside a CMS or WordPress admin.
- Generate a draft image, then have a designer polish it.
- Create consistent product mock-ups for catalog pages.
- Pair with text AI to write alt text for the images you generate.

## Code Examples

This Node.js server function requests an image from a provider's image API (shown with the OpenAI SDK; other providers have a similar shape) and saves it. Keep it server-side so the key stays secret.

```javascript
// npm install openai
import OpenAI from "openai";
import fs from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function makeBanner(promptText) {
  const result = await client.images.generate({
    model: process.env.IMAGE_MODEL,   // image model name from config
    prompt: promptText,
    size: "1024x1024",
  });

  // Many image models return the picture as base64 text.
  const base64 = result.data[0].b64_json;
  await fs.writeFile("banner.png", Buffer.from(base64, "base64"));
  return "banner.png";
}

await makeBanner("Flat illustration of a coffee cup beside a laptop, soft pastel colors, plenty of empty space on the left for text");
```

Step by step:

1. Create the client with a key from an environment variable.
2. Send a **prompt** that names subject, style, colors and layout.
3. Choose a size. Larger sizes cost more and take longer.
4. The API returns the image data; decode it and save it, or upload it to your media library.
5. Check the provider's docs, because parameter names and return formats differ between models.

## Related Terminology

- **Prompt:** the description of the image you want.
- **Seed:** a number that makes the random starting noise repeatable.
- **Diffusion:** the noise-removal method behind most generators.
- **Inpainting / outpainting:** editing inside / extending beyond the image.
- **Resolution:** the pixel dimensions of the output.
- **Watermarking / content credentials:** marks that label AI-generated images.

## Common Mistakes/Limitations

- **Vague prompts.** "A nice office" gives random results; specify subject, style, lighting and composition.
- **Text inside images.** Some models still misspell words or distort logos; add real text in your design tool.
- **Details go wrong.** Hands, small objects and fine patterns may look odd, so always inspect.
- **Brand consistency.** Getting the same character or style across images takes care.
- **Rights and policies.** Check the tool's licence terms, platform rules on AI content, and avoid imitating living artists or real people.
- **Bias.** Models can reproduce stereotypes seen in their training data.

## Related Topics

[Diffusion Models](/topics/generative-ai/diffusion-models), [How Generative AI Works](/topics/generative-ai/how-generative-ai-works), [Multimodal AI](/topics/generative-ai/multimodal-ai), [Video Generation](/topics/generative-ai/video-generation).

## Summary

- Image generation creates pictures from prompts, mostly with diffusion models.
- It starts from noise and cleans it up toward your description.
- Great for drafts, banners and product visuals; review for flaws and rights.
- Call image APIs from your server, and write specific prompts.
