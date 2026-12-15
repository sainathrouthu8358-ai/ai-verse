---
description: Prompt templates are reusable prompts with placeholders that your code fills in, making AI features consistent, testable and maintainable.
difficulty: intermediate
keywords: prompt template, variables, placeholders, reusable prompts, versioning, production prompts
related: prompt-engineering/system-prompts, prompt-engineering/context-engineering, prompt-engineering/prompt-optimization, prompt-engineering/prompt-injection-and-security
---

## Introduction

When you chat with an AI by hand, you type a fresh prompt each time. An application cannot work that way. A "summarize this product review" button must send the same carefully written prompt for every review, changing only the review text.

A **prompt template** is that reusable prompt with blanks left for the changing parts. If you have built WordPress themes, think of a template file: fixed HTML structure, with `the_title()` and `the_content()` filling in the dynamic bits.

## Simple Definition

> A **prompt template** is a prompt written once with named placeholders (variables) that are replaced with real values at runtime.

## Why Is It Important?

- **Consistency:** every user gets the same quality of instructions.
- **Maintainability:** fix the wording in one place and every request improves.
- **Testability:** you can run the same template on 50 sample inputs and compare results.
- **Safety:** a template separates your trusted instructions from untrusted user input.
- **Collaboration:** non-developers can review and improve prompt text in one file.

## How Does It Work?

```mermaid
%% title: From template to request
flowchart TD
    T["Template with placeholders<br/>role, rules, format"]:::store --> R["Render: fill in variables"]:::service
    V["Variables<br/>product, tone, review text"]:::client --> R
    R --> Q{"Any variable missing?"}
    Q -- "Yes" --> X(["Error: fail loudly"]):::fail
    Q -- "No" --> P["Final prompt<br/>data fenced off"]:::neutral
    P --> M["Model"]:::ai
    M --> O(["Response"]):::ok
```

### Before and after

**Before (copy-paste, hard-coded):**

```
Write a friendly description for a leather wallet, 50 words, for our
online store.
```

Every new product means someone edits the sentence by hand, and each person words it differently.

**After (template):**

```
You write product descriptions for {{store_name}}.
Tone: {{tone}}.
Length: about {{word_count}} words.

Product name: {{product_name}}
Key features: {{features}}

Write the description. Do not invent features that are not listed.
```

Now 10,000 products can reuse this with different values, and a single edit to the template changes all of them.

### What belongs in a template

| Part | Changes per request? | Example |
|---|---|---|
| Role and rules | No | "You write product descriptions" |
| Output format | No | "Return plain text, no headings" |
| Examples | Rarely | Two sample descriptions |
| Variables | Yes | `{{product_name}}`, `{{features}}` |
| User or document text | Yes | The review being summarized |

Fixed text goes in the [system prompt](/topics/prompt-engineering/system-prompts) or the top of the message; variable data is clearly fenced off, for example inside tags, so the model knows which part is data.

## Real-World Examples

- **E-commerce:** one description template, thousands of products.
- **Support:** a reply template with `{{customer_name}}`, `{{order_status}}` and `{{policy_excerpt}}`.
- **Email tools:** a "reply in the same tone" template taking the incoming email as a variable.
- **Internal reporting:** a weekly-summary template filled with numbers from your database.

## Practical Applications

Keep templates in files or a database (not scattered through code), give each a name and a version, test them against a fixed set of sample inputs, and log which version produced each response. When you improve one, see [Prompt Optimization](/topics/prompt-engineering/prompt-optimization).

## Code Examples

A tiny template engine in TypeScript. No libraries needed.

```ts
const templates = {
  productDescription: `You write product descriptions for {{store}}.
Tone: {{tone}}. About {{words}} words.

<product>
{{name}}: {{features}}
</product>

Use only the features listed above.`,
};

function render(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in vars)) throw new Error(`Missing variable: ${key}`);
    return String(vars[key]);
  });
}

const prompt = render(templates.productDescription, {
  store: "LeatherCo",
  tone: "warm and simple",
  words: 50,
  name: "Slim Wallet",
  features: "full-grain leather, 6 card slots, RFID blocking",
});
```

Step by step: the regex finds each `{{name}}`, looks it up in the values object, and throws a clear error if one is missing. This is better than silently sending a prompt that still contains a literal `{{tone}}`. Then you pass `prompt` to your model call on the server.

## Related Terminology

- **Variable / placeholder:** the named blank, such as `{{tone}}`.
- **Prompt registry:** a central store of named, versioned templates.
- **Few-shot block:** example inputs and outputs stored inside a template.
- **Rendering:** filling in a template to produce the final prompt.

## Common Mistakes / Limitations

- **Pasting untrusted text straight into instructions.** A user's message can contain instructions of its own. Fence it as data and read [Prompt Injection and Security](/topics/prompt-engineering/prompt-injection-and-security).
- **Missing variables** left unrendered.
- **Giant all-purpose templates.** Smaller, task-specific ones perform better.
- **No versioning.** When quality drops, you cannot tell which edit caused it.
- **Forgetting length.** Variables like a long document can push you past the token limit; see [Context Engineering](/topics/prompt-engineering/context-engineering).

## Related Topics

- [System Prompts](/topics/prompt-engineering/system-prompts)
- [Few-Shot Prompting](/topics/prompt-engineering/few-shot-prompting)
- [Prompt Chaining](/topics/prompt-engineering/prompt-chaining)
- [Prompt Optimization](/topics/prompt-engineering/prompt-optimization)

## Summary

A prompt template is a reusable prompt with placeholders. It turns prompting from one-off typing into software: written once, tested, versioned and filled in by code. Keep trusted instructions separate from variable data, and fail loudly when a variable is missing.
