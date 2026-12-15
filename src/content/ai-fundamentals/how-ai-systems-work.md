---
description: Follow the data, model, prediction pipeline that sits behind almost every AI product, from collecting data to monitoring in production.
difficulty: beginner
keywords: AI pipeline, data, training, model, inference, deployment, API, monitoring
related: ai-fundamentals/introduction-to-artificial-intelligence, ai-fundamentals/traditional-programming-vs-ai, machine-learning/how-machine-learning-works, machine-learning/training-and-testing-data
---

## Introduction

AI can seem like magic, but nearly every AI product follows the same pipeline: **data goes in, a model learns from it, and the model makes predictions**. Once you see this pipeline, products as different as a spam filter and a chatbot start to look similar.

## Simple Definition

> An **AI system** is a pipeline that turns data into a trained **model** and then uses that model to turn new inputs into useful outputs (predictions), inside an application that people can use.

The model is only one part. Real systems also include data collection, a way to serve the model, and monitoring.

## Why Is It Important?

When an AI feature fails, the cause is usually in the pipeline, not in "the AI" itself: poor data, wrong evaluation, bad input formatting, or no monitoring. Understanding each stage lets you ask the right questions, estimate effort and debug problems.

## How Does It Work?

```mermaid
%% title: The AI system pipeline from data to retraining
flowchart TD
    A(["Collect data"]):::client --> B["Prepare data"]:::service
    B --> C["Train model"]:::ai
    C --> D{"Good enough on unseen data?"}
    D -- "No: improve data or model" --> B
    D -- "Yes" --> E["Deploy behind an API or app"]:::service
    E --> F["Inference: input in, prediction out"]:::ai
    F --> G["Monitor quality"]:::service
    G --> H{"Data drifted or quality dropped?"}
    H -- "No" --> F
    H -- "Yes: retrain" --> B
```

1. **Collect data.** Gather examples: images, text, sensor readings, clicks.
2. **Prepare data.** Clean errors, remove duplicates, convert everything into numbers a model can use, and (for supervised learning) attach correct labels.
3. **Train.** A learning algorithm adjusts the model's internal numbers, called **parameters** or **weights**, so its predictions get closer to the correct answers. This is the compute-heavy step.
4. **Evaluate.** Test the model on data it has never seen to check it works beyond the examples it memorized. Metrics such as accuracy measure quality.
5. **Deploy.** Put the model behind an API or inside an app.
6. **Inference.** A user sends input; the model returns a prediction. This is the step you perform when you call a hosted AI API.
7. **Monitor and retrain.** Real-world data drifts over time, so quality must be tracked and the model updated.

### Two paths for developers

| | Build your own model | Use a hosted model via API |
|---|---|---|
| Steps you own | All stages | Inference and monitoring |
| Data needed | Lots of your own | Usually none, or small amounts |
| Cost | Training compute, expertise | Pay per use |
| Best for | Unique problems, privacy needs | Most app features, prototypes |

Modern large language models add a nuance: a provider **pre-trains** the model on huge amounts of text, then **fine-tunes** it to follow instructions. You then steer it with prompts, or give it your own documents at request time, without training anything yourself.

## Real-World Examples

- **Spam filter:** emails labeled spam are the data; the model learns patterns; each new email is a quick inference.
- **Photo app:** a vision model trained on labeled images recognizes faces and objects on your phone.
- **Streaming service:** viewing history trains recommendation models that rank what to show.
- **Chat assistant:** a language model predicts text one small piece (token) at a time, based on your prompt.

## Practical Applications

For a typical web project, the work is mostly around the model:

- Validating and cleaning user input before sending it to a model.
- Handling slow responses, errors and rate limits.
- Storing results and user feedback to measure quality.
- Keeping secrets such as API keys on the server.

## Code Examples

A minimal inference call from a server, showing where your code sits in the pipeline:

```ts
// Your server receives user input, calls a hosted model, and returns the prediction.
async function classifyReview(text: string): Promise<string> {
  const res = await fetch("https://api.example.com/v1/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({ input: text }),   // prepared input
  });
  if (!res.ok) throw new Error("Model request failed"); // handle errors
  const data = await res.json();
  return data.label;                                    // prediction, e.g. "positive"
}
```

This is a generic placeholder endpoint, not a real service. The shape is what matters: prepare input, send it, check for errors, use the output.

## Related Terminology

- **Parameters / weights** - the numbers a model adjusts during training.
- **Features** - the input values the model uses.
- **Training set / test set** - data used to learn and data held back to evaluate.
- **Inference** - producing a prediction with a trained model.
- **Data drift** - when real-world data changes and the model gets worse.
- **Pipeline** - the chain of steps from data to prediction.

## Common Mistakes/Limitations

- **Skipping evaluation** or testing on the same data used to train.
- **Bad or biased data.** "Garbage in, garbage out."
- **Treating deployment as the finish line.** Models need monitoring.
- **Sending unvalidated input** or trusting outputs blindly.

## Related Topics

Go deeper with [How Machine Learning Works](/topics/machine-learning/how-machine-learning-works), [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data), and the contrast in [Traditional Programming vs AI](/topics/ai-fundamentals/traditional-programming-vs-ai).

## Summary

- AI systems follow a pipeline: collect, prepare, train, evaluate, deploy, infer, monitor.
- The model is one component; data and monitoring matter as much.
- Most developers consume trained models through APIs and own the inference step.
- Quality problems usually trace back to data or evaluation.
