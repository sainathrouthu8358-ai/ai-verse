---
description: A plain-English look at how generative models learn patterns from data and then sample brand-new text, images or audio from them.
difficulty: beginner
keywords: training, parameters, sampling, probability, latent space, tokens, diffusion, transformer
related: generative-ai/introduction-to-generative-ai, generative-ai/text-generation, generative-ai/diffusion-models, machine-learning/how-machine-learning-works
---

## Introduction

Generative AI can feel like magic: you type a sentence and a paragraph or a picture appears. Underneath, it is a statistics machine with a very good memory for patterns. Understanding the two-phase life of a model, **learning** and then **generating**, removes most of the mystery and helps you predict what it will be good or bad at.

## Simple Definition

> A generative model **learns the probability of different kinds of content** from training data, then **samples** (draws) new examples from what it learned.

Think of someone who has read thousands of recipes. Ask for a "lemon pasta" recipe and they will not photocopy one; they will write a new one that feels right because they know what recipes usually contain.

## Why Is It Important?

Knowing the mechanism explains behaviour you will see as a developer:

- Why answers differ each time (sampling involves randomness).
- Why models invent facts (they produce *likely* content, not *looked-up* content).
- Why prompts matter (the prompt sets the starting context the model continues from).
- Why costs and speed depend on output length (generation happens step by step).

## How Does It Work?

```mermaid
%% title: Two phases of a generative model: train, then generate
flowchart TD
    subgraph TR["Phase 1: Training"]
        direction TB
        A["Collect data"]:::store --> B["Practise a task, such as guess the next word"]:::ai
        B --> C["Measure error with a loss function"]:::service
        C --> D["Adjust parameters with gradient descent"]:::service
        D -- "Repeat on more data" --> B
        D --> E[("Saved model")]:::store
    end
    subgraph GE["Phase 2: Generating"]
        direction TB
        F(["Prompt arrives"]):::client --> G["Saved model generates step by step"]:::ai
        G --> H(["Output"]):::ok
    end
    E --> G
```

### Phase 1: Training

1. **Data.** Text from books and websites, or images paired with captions.
2. **A task the model practises.** For a text model: hide the next word and guess it. For an image model: take a clear picture, add noise, and learn to remove it.
3. **Scoring.** After each guess the model compares with the truth and measures its error using a **loss function**.
4. **Adjusting.** A method called **gradient descent** nudges the model's **parameters** (its internal numbers, often billions of them) to reduce the error. This repeats across enormous amounts of data, using many specialized chips (GPUs) for weeks.

No one writes rules such as "adjectives go before nouns." The model discovers such structure itself. This is why it is part of [deep learning](/topics/deep-learning/introduction-to-deep-learning).

### Phase 2: Generating (inference)

- **Text:** the model turns your prompt into **tokens** (word pieces), then calculates a probability for every possible next token. It picks one, adds it to the text, and repeats. This is called **autoregressive** generation.
- **Images:** a **diffusion model** begins with random noise and removes a little at each step, steered by your text description, until a picture emerges.
- **Audio:** models predict audio pieces or produce a sound representation that is then converted to a waveform.

### Sampling and randomness

If the model always picked the single most likely next word, output would be repetitive. Settings such as **temperature** control how adventurous the choice is: low is predictable and focused, high is more varied and creative.

### Representations

Models convert content into lists of numbers that capture meaning (**embeddings**). Similar ideas end up with similar numbers, which is how the model "knows" that "sofa" and "couch" are related.

## Real-World Examples

- A support chatbot reads a customer question and writes a reply token by token.
- An online store tool turns "minimalist wooden desk, warm light" into a product photo.
- A text-to-speech feature in a news app turns an article into spoken audio.
- A code editor predicts the next lines based on the file you have open.

## Practical Applications

Because of this mechanism, you can design better features:

- Give clear, specific prompts with context and examples.
- Lower the temperature for factual or structured tasks; raise it for brainstorming.
- Ground answers in your own data (for example by supplying product details in the prompt) so the model does not rely on memory.
- Limit output length to control cost and response time.

## Related Terminology

- **Parameters / weights:** the learned numbers that make up the model.
- **Training vs inference:** learning from data vs producing output.
- **Token:** a chunk of text; see [Tokens and Tokenization](/topics/large-language-models/tokens-and-tokenization).
- **Temperature:** a setting that controls randomness.
- **Latent space:** the compressed internal "idea space" where models represent content.
- **Transformer:** the neural network design behind most modern text models.

## Common Mistakes/Limitations

- **Thinking the model looks things up.** Unless connected to search or your database, it relies on patterns from training, which has a cutoff date.
- **Assuming it understands like a person.** It is excellent at pattern completion but can fail at simple logic or arithmetic.
- **Expecting identical results.** Randomness means repeated runs differ.
- **Ignoring training bias.** If the data contained stereotypes or errors, outputs can too.
- **Overlooking cost.** Longer prompts and outputs use more compute and money.

## Related Topics

[Introduction to Generative AI](/topics/generative-ai/introduction-to-generative-ai), [Text Generation](/topics/generative-ai/text-generation), [Diffusion Models](/topics/generative-ai/diffusion-models), [How Machine Learning Works](/topics/machine-learning/how-machine-learning-works), [Temperature and Top-P](/topics/large-language-models/temperature-and-top-p).

## Summary

- Models **train** on lots of data to learn patterns, then **generate** by sampling from those patterns.
- Text models predict one token at a time; image models denoise random noise.
- Randomness (temperature) makes outputs varied and creative.
- The model produces plausible content, not verified facts, so grounding and review matter.
