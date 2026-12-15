---
description: The five building blocks of a strong prompt - role, task, context, constraints and output format - with before and after examples.
difficulty: beginner
keywords: prompt structure, role, task, context, constraints, output format, delimiters
related: prompt-engineering/introduction-to-prompt-engineering, prompt-engineering/role-based-prompting, prompt-engineering/prompt-templates, prompt-engineering/structured-output
---

## Introduction

A good prompt is not longer for the sake of it. It is organized. Just as a good HTML page has a header, content and footer, a good prompt has recognizable parts. Once you know them, you can build a reliable prompt for almost any task, and you can quickly spot what a weak prompt is missing.

## Simple Definition

> The **anatomy of a prompt** is the set of building blocks that, together, remove guesswork for the model: **role, task, context, constraints and output format**.

You do not need all five every time. Simple tasks need two or three. The more important or repeatable the task, the more of them you add.

## Why Is It Important?

When something is left out, the model fills the gap with a default. Defaults are generic. Each block closes one gap:

| Block | Question it answers | If missing |
|---|---|---|
| Role | Who should the model act as? | Neutral, generic voice |
| Task | What exactly should it do? | Wrong or vague output |
| Context | What does it need to know? | Invented or generic details |
| Constraints | What rules or limits apply? | Too long, off-topic, risky content |
| Output format | What shape should the answer have? | Unpredictable structure |

## How Does It Work?

```mermaid
%% title: How the blocks combine into one prompt
flowchart TD
    subgraph INS["Instructions (fixed, reusable)"]
        direction TB
        R["Role"]:::service --> T["Task"]:::service
        T --> C["Context"]:::service
        C --> K["Constraints"]:::service
        K --> F["Output format"]:::service
    end
    D["Input data<br/>inside delimiters"]:::client
    F --> P["Final prompt"]:::neutral
    D -- "kept separate from commands" --> P
    P --> M(["Model"]):::ai
```

1. **Role.** One line on perspective, such as "You are a customer support agent for an online shoe store." See [Role-Based Prompting](/topics/prompt-engineering/role-based-prompting).
2. **Task.** A clear verb and goal: "Write a reply to the customer message below."
3. **Context.** Facts the model cannot know: your policy, product details, audience.
4. **Constraints.** Boundaries: "Under 80 words. Do not promise refunds. Do not mention competitors."
5. **Output format.** The exact shape: "Return a greeting line, two sentences, and a sign-off." For machine-readable output see [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output).

Finally comes the **input data**: the actual customer message, article or spreadsheet row. Separate it from instructions using clear **delimiters**, such as labeled sections or tags, so the model does not confuse data with commands.

## Real-World Examples

**Before:**

```text
Reply to this customer: "My order arrived late and the box was damaged."
```

**After:**

```text
You are a support agent for an online shoe store.

Task: Write a reply to the customer message below.

Context:
- Late deliveries qualify for a 10% discount code: LATE10.
- Damaged items can be exchanged free within 30 days.

Constraints:
- Under 80 words, warm and apologetic tone.
- Do not promise a refund.

Output format: greeting line, short body, sign-off with "Support Team".

Customer message:
"""
My order arrived late and the box was damaged.
"""
```

The second version produces a reply that uses your real policy, respects your limits and is ready to send. The first would likely invent a policy.

## Practical Applications

- **Chatbots:** role, constraints and context live in the standing instructions ([System Prompts](/topics/prompt-engineering/system-prompts)), while the user's message is the input.
- **Content tools:** a WordPress plugin that drafts excerpts fixes the format and constraints and swaps in each post's text.
- **Data tasks:** extraction prompts rely heavily on format and constraints.
- **Reusable prompts:** once the structure is stable, turn variable parts into slots using [Prompt Templates](/topics/prompt-engineering/prompt-templates).

## Code Examples

Assembling the blocks in code keeps prompts readable and reusable:

```ts
function buildReplyPrompt(customerMessage: string): string {
  return [
    "You are a support agent for an online shoe store.",
    "Task: Write a reply to the customer message below.",
    "Context:\n- Late deliveries get code LATE10 (10% off).\n- Damaged items can be exchanged free within 30 days.",
    "Constraints:\n- Under 80 words, warm tone.\n- Do not promise a refund.",
    "Output format: greeting line, short body, sign-off 'Support Team'.",
    `Customer message:\n"""\n${customerMessage}\n"""`,
  ].join("\n\n");
}
```

Step by step: each block is a separate string in an array, joined with blank lines. Only the last block changes per request. Because the instruction parts are constants, you can edit or test them without touching the data. Treat the customer text as untrusted input, since it could contain instructions of its own; see [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security).

## Related Terminology

- **Delimiter:** a marker such as triple quotes or XML-style tags separating parts of a prompt.
- **Constraint:** a rule limiting the output.
- **Output schema:** a precise description of the structure you want back.
- **Input data:** the variable content the instructions act on.

## Common Mistakes / Limitations

- **Stuffing everything together** with no separation between instructions and data.
- **Contradictory constraints**, such as "be extremely detailed" and "under 20 words".
- **Only saying what not to do.** Add what to do instead.
- **Over-engineering** a simple request with all five blocks.
- **Assuming constraints are guarantees.** Models usually follow them but can slip, so validate important output in code.

## Related Topics

[Role-Based Prompting](/topics/prompt-engineering/role-based-prompting), [System Prompts](/topics/prompt-engineering/system-prompts), [Prompt Templates](/topics/prompt-engineering/prompt-templates), [Structured Output and JSON Prompting](/topics/prompt-engineering/structured-output).

## Summary

- Five blocks: role, task, context, constraints, output format.
- Each block removes a guess the model would otherwise make.
- Separate instructions from input data with delimiters.
- Use only as many blocks as the task needs, and validate important output.
