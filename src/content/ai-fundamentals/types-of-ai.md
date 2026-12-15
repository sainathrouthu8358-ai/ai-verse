---
description: Understand the difference between narrow AI, general AI and superintelligence, what exists today, and what is still only theory.
difficulty: beginner
keywords: ANI, AGI, ASI, narrow AI, general AI, superintelligence, reactive machines, limited memory
related: ai-fundamentals/introduction-to-artificial-intelligence, ai-fundamentals/benefits-and-limitations-of-ai, ai-fundamentals/ai-vs-ml-vs-dl, generative-ai/introduction-to-generative-ai
---

## Introduction

News stories talk about "AI" as if it were one thing, then jump to robots taking over. In reality, AI is usually grouped into three levels of capability: **narrow**, **general** and **super**. Only the first exists today. Knowing the difference keeps your expectations realistic when you build with AI.

## Simple Definition

> - **ANI (Artificial Narrow Intelligence):** AI that is good at one specific task or a limited set of tasks.
> - **AGI (Artificial General Intelligence):** hypothetical AI that can learn and perform any intellectual task a human can.
> - **ASI (Artificial Superintelligence):** hypothetical AI that is far smarter than humans in nearly every area.

## Why Is It Important?

- It helps you ignore hype. A chatbot that writes essays is impressive, but it is still not AGI.
- It sets the right design mindset: today's systems need guardrails, testing and human oversight.
- It lets you follow debates about AI safety and policy, which often concern AGI and ASI.

## How Does It Work?

The three types are a ladder of capability, not three technologies you can switch on.

```mermaid
%% title: The capability ladder: ANI, AGI, ASI
flowchart TD
    A["ANI: Narrow AI<br/>one task or a limited set"]:::ok
    G["AGI: General AI<br/>any human-level intellectual task"]:::neutral
    S["ASI: Superintelligence<br/>beyond human ability"]:::neutral
    A -- "Exists today" --> G
    G -- "Not achieved, timeline debated" --> S
    S -. "Theoretical" .-> T(["Mainly a topic in AI safety discussions"]):::human
```


### ANI: Narrow AI (exists today)

A narrow system is trained or built for a defined purpose. A spam filter cannot play chess, and a chess engine cannot filter spam. Even large language models and image generators are classed as narrow: they are broad within language or images, but they lack the flexible, reliable, self-directed learning that "general" implies. They can be wrong, and they do not truly understand the physical world the way people do.

### AGI: General AI (not achieved)

An AGI could transfer knowledge between very different areas, learn a new skill from a few examples, and reason in situations it has never met, like a capable person. Researchers disagree sharply about what exactly counts as AGI, how close we are, and whether current approaches will lead there. Treat any confident timeline with caution.

### ASI: Superintelligence (theoretical)

ASI is an idea, not a product. It describes a system surpassing the best human minds in science, creativity and social skill. It matters mainly in discussions of long-term AI safety.

### Another way to classify: by how the system behaves

You may also see categories based on function:

| Category | Description | Example |
|---|---|---|
| Reactive machines | Respond to current input only, no memory | Deep Blue chess computer |
| Limited memory | Use past data to decide | Recommendation engines, chatbots, self-driving features |
| Theory of mind | Would understand human emotions and beliefs | Research goal only |
| Self-aware | Would have consciousness | Purely hypothetical |

## Real-World Examples

| Task | Type | Why |
|---|---|---|
| Email spam filter | ANI | One narrow job |
| Voice assistant | ANI | Limited set of skills |
| Language model chatbot | ANI (broad) | Wide skills in language, but not general intelligence |
| A machine that can do any job a person can | AGI | Does not exist |
| An AI that out-thinks all humans | ASI | Theoretical |

## Practical Applications

When designing features, assume you are working with ANI:

- Define a clear task for the model and test it on your own examples.
- Add human review for important decisions.
- Do not expect the model to handle situations far outside what it was built for.
- Choose the smallest, most specific tool that solves the problem.

## Related Terminology

- **Narrow AI / weak AI** - AI limited to specific tasks. "Weak" does not mean useless.
- **General AI / strong AI** - AI with human-level flexibility.
- **Superintelligence** - intelligence greatly exceeding humans.
- **AI alignment** - making sure AI systems pursue goals that match human values.
- **Foundation model** - a large model trained on broad data that can be adapted to many tasks.

## Common Mistakes/Limitations

- **Calling a chatbot "AGI".** Fluent language is not the same as general intelligence.
- **Assuming "narrow" means small or simple.** Narrow systems can be huge and very capable.
- **Believing AGI timelines as facts.** They are predictions, and experts disagree.

## Related Topics

See [Benefits and Limitations of AI](/topics/ai-fundamentals/benefits-and-limitations-of-ai) for what current AI cannot do, and [AI vs Machine Learning vs Deep Learning](/topics/ai-fundamentals/ai-vs-ml-vs-dl) for how the technical terms fit together.

## Summary

- ANI is the only AI that exists today; it excels at specific tasks.
- AGI (human-level, flexible) has not been achieved and its timeline is debated.
- ASI is a theoretical future beyond human ability.
- Even impressive chatbots are narrow systems that need testing and oversight.
