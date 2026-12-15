---
description: How to improve prompts systematically with test cases, measurable criteria and controlled changes instead of guesswork.
difficulty: intermediate
keywords: prompt optimization, evaluation, test set, iteration, regression, metrics, A/B testing
related: prompt-engineering/prompt-templates, prompt-engineering/common-prompting-mistakes, prompt-engineering/few-shot-prompting, prompt-engineering/prompt-chaining
---

## Introduction

Most people improve prompts like this: try something, read one answer, tweak a word, try again. It feels productive, but it has a trap. A change that fixes the example in front of you may quietly break ten others you are not looking at.

**Prompt optimization** replaces guesswork with a small, repeatable process: define what "good" means, test on many examples, change one thing at a time, and keep what measurably helps.

## Simple Definition

> **Prompt optimization** is the systematic process of improving a prompt's quality, reliability, speed or cost by testing changes against a fixed set of examples.

## Why Is It Important?

- Model output varies. One good answer proves very little.
- Production prompts serve thousands of different inputs, including odd ones.
- Prompts get edited over months. Without tests, quality drifts down unnoticed (a **regression**).
- Models get updated or replaced, and you need a fast way to see whether your prompt still works.

## How Does It Work?

```mermaid
%% title: The optimization loop
flowchart TD
    A["Define success"]:::service --> B["Build a test set"]:::store
    B --> C["Measure the current prompt"]:::ai
    C --> D["Change one thing"]:::service
    D --> E["Re-measure"]:::ai
    E --> F{"Better than before?"}
    F -- "Yes: keep the change" --> G{"Good enough?"}
    F -- "No: revert" --> D
    G -- "No: repeat" --> D
    G -- "Yes" --> H(["Ship the prompt"]):::ok
```

### 1. Define success

Write down what a good answer is, in checkable terms. "Sounds nice" is hard to check; these are not:

- Output is valid JSON with all required fields.
- Reply is under 80 words.
- The category matches the correct label.
- It never mentions competitor names.

### 2. Build a test set

Collect 20 to 50 realistic inputs with the answer you expect, or a note about what a good answer must contain. Include the typical cases, plus **edge cases**: empty input, very long input, angry customers, another language, and attempts to make the model misbehave. Real user inputs (with private data removed) are the best source.

### 3. Measure, then change one thing

Run the prompt on every test and score it. Then change a single thing, such as adding an example, tightening a rule or reordering sections, and re-run. If you change three things at once you will not know which one helped.

### Before and after

**Before (v1):**

```
Classify the support ticket.
```

Test result: 14 of 30 correct; labels vary ("Billing", "billing issue", "payments").

**After (v2):**

```
Classify the support ticket as exactly one of: billing, technical, sales, other.
Reply with the label only, lowercase.

Ticket: "I was charged twice" -> billing
Ticket: "The app crashes on login" -> technical
```

Test result: 27 of 30 correct. The three misses show what to fix next (probably a rule for ambiguous tickets). Notice the improvement came from clearer constraints and examples, not magic words.

### Levers to try

| Lever | When it helps |
|---|---|
| Clearer instructions and constraints | Inconsistent or off-topic answers |
| [Few-shot examples](/topics/prompt-engineering/few-shot-prompting) | Wrong labels or style |
| Output format rules | Parsing failures |
| Splitting into a [chain](/topics/prompt-engineering/prompt-chaining) | Complex tasks with many requirements |
| Shorter context | High cost or slow responses |
| A different model | Quality ceiling reached |

## Real-World Examples

- **Support classifier:** accuracy tracked as the label rules are refined.
- **Product descriptions:** a checklist (length, no invented features, brand words used) scored automatically.
- **Chatbot:** a set of 40 tricky questions re-run before every prompt change goes live.

## Practical Applications

Keep prompts in version control, run your test set before each release, and compare versions side by side. For open-ended quality (tone, helpfulness) some teams use a second model as a judge with a written rubric, then spot-check it with human review. Also track **cost** and **latency**, since a prompt that is 2% better but twice as long may not be worth it.

## Code Examples

A minimal test runner. `askModel` stands for your server-side SDK call.

```ts
type Case = { input: string; expected: string };

const cases: Case[] = [
  { input: "I was charged twice", expected: "billing" },
  { input: "App crashes on login", expected: "technical" },
  { input: "Do you offer bulk discounts?", expected: "sales" },
];

async function evaluate(promptTemplate: string) {
  let correct = 0;
  for (const c of cases) {
    const answer = (await askModel(promptTemplate.replace("{{ticket}}", c.input)))
      .trim()
      .toLowerCase();
    if (answer === c.expected) correct++;
    else console.log("MISS:", c.input, "->", answer);
  }
  console.log(`${correct}/${cases.length} correct`);
}
```

Step by step: loop over the test cases, fill the template, compare the normalized answer with the expected label, print the misses so you know what to fix, and print a score you can compare between prompt versions. Because model output can vary, run important tests more than once.

## Related Terminology

- **Evaluation (eval):** a repeatable test of output quality.
- **Regression:** a change that makes previously good behavior worse.
- **Edge case:** an unusual input that tends to break things.
- **LLM-as-judge:** using a model to score another model's output.

## Common Mistakes / Limitations

- **Overfitting:** tuning until your 10 examples pass while real traffic fails. Keep some examples unseen.
- **Judging by one or two outputs.**
- **Changing many things at once.**
- **Optimizing the wrong metric,** such as shorter answers when accuracy matters.
- **Never re-testing** after a model or template change.

Also see [Common Prompting Mistakes](/topics/prompt-engineering/common-prompting-mistakes).

## Related Topics

- [Prompt Templates](/topics/prompt-engineering/prompt-templates)
- [Common Prompting Mistakes](/topics/prompt-engineering/common-prompting-mistakes)
- [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting)
- [Prompt Chaining](/topics/prompt-engineering/prompt-chaining)

## Summary

Treat prompts like code: define success, test on a representative set, change one thing at a time, and keep what the numbers support. A small test set and a habit of re-running it will save you far more time than clever wording.
