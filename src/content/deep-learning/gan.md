---
description: Learn how a generator and a discriminator compete in a GAN to produce realistic images, plus its pitfalls and why diffusion models overtook it.
difficulty: advanced
keywords: GAN, generator, discriminator, adversarial, deepfake, mode collapse, image synthesis, PyTorch
related: generative-ai/gans-and-vaes, generative-ai/diffusion-models, deep-learning/loss-functions, deep-learning/cnn
---

## Introduction

Think of a counterfeiter and a bank inspector. The counterfeiter prints fake banknotes; the inspector tries to spot them. Each time the inspector catches a fake, the counterfeiter learns what gave it away and improves. Each time a fake slips through, the inspector learns to look harder. After many rounds, the fakes become nearly indistinguishable from real notes.

That is a **Generative Adversarial Network (GAN)**, introduced by Ian Goodfellow and colleagues in 2014.

## Simple Definition

> A **GAN** consists of two neural networks trained against each other: a **generator** that creates fake data, and a **discriminator** that tries to tell real data from fake. The competition pushes the generator to produce realistic output.

## Why Is It Important?

Before GANs, generating sharp, realistic images was very hard. GANs produced photo-like faces, enabled style transfer and opened up synthetic data creation. They popularised the idea of generative AI for images, years before today's text-to-image tools. Their key insight was that you do not need a formula for "realistic": you let a second network learn to judge it.

## How Does It Work?

```mermaid
%% title: The GAN adversarial training loop
flowchart TD
    Z(["Random noise"]):::client --> G["Generator"]:::ai
    G --> FK["Fake sample"]:::neutral
    RL[("Real samples<br/>training data")]:::store --> D
    FK --> D["Discriminator<br/>probability input is real"]:::ai
    D --> V{"Real or fake?"}
    V -- "Feedback: reward correct labels" --> UD["Update discriminator"]:::service
    V -- "Feedback: reward fooling it" --> UG["Update generator<br/>(gradients flow through D)"]:::service
    UD --> D
    UG --> G
```

1. **Generator.** Takes random numbers (**noise**, also called the latent vector) and turns them into a sample, such as an image. At first it outputs garbage.
2. **Discriminator.** Receives a mix of real samples and fakes and outputs the probability that its input is real.
3. **Discriminator update.** It is rewarded for labelling real as real (1) and fake as fake (0).
4. **Generator update.** It is rewarded when the discriminator is fooled, with gradients flowing through the discriminator back into the generator ([backpropagation](/topics/deep-learning/backpropagation)).
5. **Repeat** thousands of times, alternating.

Ideally they reach a balance where the discriminator is right only about 50% of the time, meaning it cannot tell the difference.

The noise matters: different random inputs give different outputs, so the generator creates *new* images rather than copying training ones. Sliding smoothly between two noise vectors morphs one face into another.

### Common GAN variants

| Variant | Idea |
|---|---|
| **DCGAN** | Uses convolutional layers ([CNNs](/topics/deep-learning/cnn)) for better images |
| **Conditional GAN** | Takes a label, such as "generate a 7" |
| **CycleGAN** | Translates styles, e.g. horse to zebra, without paired examples |
| **StyleGAN** | Highly realistic, controllable faces |

## Real-World Examples

- Photo-realistic fake faces (for example the "this person does not exist" images).
- Turning sketches into photos, or photos into paintings.
- Super-resolution: sharpening low-quality images.
- Synthetic medical images or tabular data to augment small datasets.
- **Deepfakes**, which raise real ethical and misinformation concerns.

## Practical Applications

Data augmentation, image enhancement and restoration, style transfer, and design prototyping. For new image-generation projects today, **diffusion models** have largely overtaken GANs: they are more stable to train, cover the variety of the data better, and power most modern text-to-image tools. GANs still shine where speed matters, since they generate in a single pass.

## Code Examples

A minimal GAN in PyTorch learning to imitate a simple 1-D distribution (numbers around 4).

```python
import torch
from torch import nn

G = nn.Sequential(nn.Linear(8, 16), nn.ReLU(), nn.Linear(16, 1))   # generator
D = nn.Sequential(nn.Linear(1, 16), nn.ReLU(), nn.Linear(16, 1), nn.Sigmoid())  # discriminator
opt_g = torch.optim.Adam(G.parameters(), lr=0.001)
opt_d = torch.optim.Adam(D.parameters(), lr=0.001)
bce = nn.BCELoss()

for step in range(2000):
    real = torch.randn(64, 1) * 0.5 + 4.0        # real data: mean 4
    fake = G(torch.randn(64, 8))                 # generated data from noise

    # Train discriminator: real -> 1, fake -> 0
    d_loss = bce(D(real), torch.ones(64, 1)) + bce(D(fake.detach()), torch.zeros(64, 1))
    opt_d.zero_grad(); d_loss.backward(); opt_d.step()

    # Train generator: make discriminator say fake -> 1
    g_loss = bce(D(fake), torch.ones(64, 1))
    opt_g.zero_grad(); g_loss.backward(); opt_g.step()

print(G(torch.randn(5, 8)).detach().squeeze())   # values should cluster near 4
```

Step by step: each round creates real and fake batches. The discriminator learns with binary cross-entropy (see [loss functions](/topics/deep-learning/loss-functions)). `fake.detach()` stops its update from touching the generator. Then the generator is trained to make `D` output 1 on its fakes. Results vary run to run, which hints at GAN instability.

## Related Terminology

- **Latent space:** the space of noise vectors the generator maps from.
- **Mode collapse:** the generator produces only a few kinds of output.
- **Adversarial loss:** loss defined by the opponent network's judgement.
- **Fréchet Inception Distance (FID):** a common score for image realism.
- **Deepfake:** realistic fake media, often made with GAN-like methods.

## Common Mistakes and Limitations

- **Unstable training:** if the discriminator gets too strong, the generator receives no useful signal.
- **Mode collapse:** the generator keeps repeating one convincing output.
- Hard to evaluate: there is no single clear loss curve showing progress.
- Needs a lot of data and tuning.
- Misuse risk: deepfakes and fraud; responsible use and disclosure matter.

## Related Topics

- [GANs and VAEs](/topics/generative-ai/gans-and-vaes)
- [Diffusion Models](/topics/generative-ai/diffusion-models)
- [Loss Functions](/topics/deep-learning/loss-functions)
- [Convolutional Neural Networks (CNN)](/topics/deep-learning/cnn)

## Summary

A GAN pits a generator against a discriminator in a forger-versus-detective game until the fakes look real. It was a breakthrough for image synthesis but is hard to train, and diffusion models have mostly replaced it for state-of-the-art image generation. The adversarial idea remains influential across AI.
