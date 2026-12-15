---
description: Compare GANs and VAEs, two earlier families of generative models, using plain-English analogies and see why diffusion models later took over.
difficulty: advanced
keywords: GAN, VAE, generator, discriminator, autoencoder, latent space, encoder, decoder, mode collapse
related: deep-learning/gan, generative-ai/diffusion-models, generative-ai/how-generative-ai-works, generative-ai/image-generation
---

## Introduction

Before diffusion models and chatbots, two ideas dominated generative AI: **GANs** and **VAEs**. They both learn what a type of data looks like (faces, shoes, handwriting) and then create new examples. They go about it in very different ways, and understanding them makes later models easier to follow.

## Simple Definition

> A **GAN (Generative Adversarial Network)** trains two networks against each other: a generator that makes fakes and a discriminator that tries to spot them. A **VAE (Variational Autoencoder)** compresses data into a small code and learns to rebuild it, then creates new data by decoding new codes.

## Why Is It Important?

- They introduced the idea that machines could **generate** realistic images, not only classify them.
- Their concepts live on: the autoencoder at the heart of a VAE is used inside latent [diffusion models](/topics/generative-ai/diffusion-models).
- GANs are still used where speed matters, such as real-time super-resolution, and VAEs where a smooth, structured latent space is useful.
- They teach key vocabulary: latent space, generator, loss, adversarial training.

## How Does It Work?

### GANs: the forger and the detective

Imagine a forger painting fake banknotes and a detective inspecting them. At first the fakes are awful and the detective catches them all. The forger learns from each rejection and improves. The detective also improves. After many rounds the fakes become very convincing.

```mermaid
%% title: GAN training loop
flowchart TD
    N(["Random noise"]):::client --> G["Generator makes a fake"]:::ai
    G --> D{"Discriminator: real or fake?"}:::ai
    RI[("Real images")]:::store --> D
    D -- "Feedback" --> G
    D -- "Feedback" --> DU["Discriminator improves"]:::ai
    G -. "Repeat many rounds" .-> N
```

The **generator** starts from random numbers and outputs an image. The **discriminator** outputs "real" or "fake". They are trained simultaneously, a setup called **adversarial training**.

### VAEs: compress, then recreate

A VAE has two parts. The **encoder** squeezes an image into a short list of numbers, the **latent code**. The **decoder** expands that code back into an image. Training rewards accurate reconstruction.

The "variational" twist: instead of a single point, the encoder describes a small cloud (a mean and a spread) and training keeps these clouds organized and overlapping. The result is a smooth **latent space**: pick a random point, decode it, and you get a sensible new image. Move gradually between two points and the image morphs smoothly, such as one shoe style turning into another.

```mermaid
%% title: VAE: compress, then recreate
flowchart TD
    I["Image"]:::store --> E["Encoder"]:::ai
    E --> Z["Latent code, a small cloud of numbers"]:::service
    Z --> DE["Decoder"]:::ai
    DE --> O(["Reconstructed image"]):::ok
```

## Comparison

| Aspect | GAN | VAE |
|---|---|---|
| Core idea | Generator vs discriminator | Encode then decode |
| Image sharpness | Usually sharp | Often a bit blurry |
| Training | Unstable, tricky to balance | Stable, simple objective |
| Variety | Risk of **mode collapse** | Good coverage of the data |
| Latent space | Less structured | Smooth, easy to explore |
| Speed at generation | One fast pass | One fast pass |

**Mode collapse** means the generator learns a few outputs that fool the detective and keeps repeating them, so variety is lost.

## Real-World Examples

- **Face and style generation:** GANs became famous for photorealistic synthetic faces.
- **Super-resolution:** sharpening low-resolution product photos.
- **Data augmentation:** producing extra training images for rare cases, such as defects in a factory camera feed.
- **Anomaly detection:** a VAE trained on normal data reconstructs unusual data badly, flagging fraud or faulty items.
- **Recommendation and design:** exploring variations in a latent space, for example fashion item styles.

## Practical Applications

If you build websites and apps, you will rarely train these yourself. You will meet them as:

- Image upscalers or background removal features inside tools.
- Components inside larger models (for instance, the VAE inside many image generators).
- Older research code and tutorials, which are easier to follow when you know the vocabulary.

## Code Examples

Not needed for practical use here; training these models from scratch is a specialist task. For a hands-on example, see the diffusers pipeline in [Diffusion Models](/topics/generative-ai/diffusion-models), which uses a VAE internally.

## Related Terminology

- **Generator / discriminator:** the two competing networks in a GAN.
- **Latent space:** the compressed hidden space where each point corresponds to a possible output.
- **Encoder / decoder:** the compress and expand halves of an autoencoder.
- **Reconstruction loss:** how far the rebuilt image is from the original.
- **Mode collapse:** a GAN repeating a narrow set of outputs.
- **Deepfake:** realistic synthetic media, often made with GAN-style techniques.

## Common Mistakes/Limitations

- **Thinking they are obsolete.** They are less dominant for image quality, but parts of them remain everywhere.
- **GAN instability.** Training can fail if one network overpowers the other.
- **Blurriness in plain VAEs.** The averaging effect softens detail.
- **Misuse.** GAN-style synthetic faces can enable fraud and misinformation; use responsibly and disclose synthetic media.
- **Confusing them with LLMs.** Chat models use transformers, a different design.
- **Evaluating only by eye.** Judging generated quality needs measurable metrics and diverse test samples.

## Related Topics

- [Generative Adversarial Networks (GAN)](/topics/deep-learning/gan)
- [Diffusion Models](/topics/generative-ai/diffusion-models)
- [How Generative AI Works](/topics/generative-ai/how-generative-ai-works)
- [Image Generation](/topics/generative-ai/image-generation)

## Summary

GANs generate through competition: a forger and a detective improve each other, giving sharp results but unstable training. VAEs generate through compression: an encoder and decoder build a smooth latent space, giving stable training but softer images. Diffusion models largely replaced GANs for image quality, yet both ideas, especially the autoencoder, remain building blocks of modern generative AI.
