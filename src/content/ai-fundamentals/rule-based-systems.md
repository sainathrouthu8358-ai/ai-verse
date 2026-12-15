---
description: Learn how rule-based and expert systems use if-then logic, where they still beat machine learning, and where they break down.
difficulty: beginner
keywords: rule-based system, expert system, if-then rules, knowledge base, inference engine, symbolic AI
related: ai-fundamentals/traditional-programming-vs-ai, ai-fundamentals/history-and-evolution-of-ai, ai-fundamentals/how-ai-systems-work, machine-learning/decision-trees
---

## Introduction

Before machine learning dominated, most AI was built from hand-written rules. These **rule-based systems** are still everywhere: tax software, form validation, chatbot menus and business approval workflows. They are not trendy, but they are reliable, and knowing them helps you decide when you do not need machine learning at all.

## Simple Definition

> A **rule-based system** makes decisions by applying a set of human-written **IF condition THEN action** rules to the available facts.

A famous special case is the **expert system**: a rule-based program that captures the knowledge of a human specialist, such as a doctor or an engineer, to give advice in that field.

## Why Is It Important?

- **Predictable:** the same input always gives the same output.
- **Explainable:** you can point to the exact rule that fired.
- **No training data needed:** you only need domain knowledge.
- **Required in regulated areas:** finance, insurance and healthcare often need decisions that can be audited.

## How Does It Work?

A classic rule-based system has three parts:

1. **Knowledge base** - the collection of IF-THEN rules and known facts.
2. **Inference engine** - the part that decides which rules apply and in what order.
3. **User interface / input** - where facts come in and conclusions go out.

```mermaid
%% title: How an expert system reasons
flowchart TD
    F(["Facts enter"]):::client --> I["Inference engine matches rules in the knowledge base"]:::service
    I --> Q{"A rule applies?"}
    Q -- "Yes: rule fires" --> N["New fact or action"]:::service
    N --> K{"Conclusion reached?"}
    K -- "No" --> I
    K -- "Yes" --> O(["Conclusion output"]):::ok
    Q -- "No" --> X(["No conclusion"]):::fail
```

There are two main reasoning styles:

- **Forward chaining:** start from known facts and apply rules to reach conclusions.
- **Backward chaining:** start from a goal and work back to see which facts would prove it.

### Tiny example: a loan pre-check

```
IF income < 20000 THEN reject
IF credit_score >= 700 AND income >= 20000 THEN approve
IF credit_score < 700 AND income >= 20000 THEN send to manual review
```

You can read it, test it and explain it to an auditor.

## Real-World Examples

- **MYCIN (1970s):** a research expert system that suggested antibiotics for blood infections using several hundred rules; it showed the idea but was never used in clinics.
- **Tax and payroll software:** thousands of legal rules turned into code.
- **Chatbot decision trees:** "Press 1 for billing."
- **Email filters:** "If sender is in my contacts, move to Inbox."
- **WordPress plugins:** conditional logic in forms and WooCommerce shipping or discount rules.

## Practical Applications

Rule-based approaches win when:

| Situation | Why rules fit |
|---|---|
| Legal or policy logic | Must be exact and auditable |
| Few, well-understood conditions | Simple to write and test |
| No training data | Nothing to learn from |
| Safety checks | Guarantees matter more than flexibility |

They struggle when rules multiply (hundreds become hard to manage), when language or images are involved, and when the world changes often. In practice, many products are **hybrid**: AI handles fuzzy interpretation and rules enforce hard limits, such as a chatbot that reads a refund request with AI but applies refund policy with code.

## Code Examples

A minimal rule engine in TypeScript:

```ts
type Facts = { age: number; isMember: boolean };

// Each rule has a condition and a result.
const rules = [
  { when: (f: Facts) => f.isMember && f.age >= 60, then: "30% discount" },
  { when: (f: Facts) => f.isMember,                then: "10% discount" },
  { when: (f: Facts) => true,                      then: "No discount" },
];

// Return the first rule whose condition matches.
function decide(facts: Facts): string {
  return rules.find(r => r.when(facts))!.then;
}

console.log(decide({ age: 65, isMember: true })); // "30% discount"
```

Step by step: rules are ordered from most to least specific; `find` returns the first match; the last rule is a default. No data or training is involved.

## Related Terminology

- **Symbolic AI** - AI that manipulates explicit symbols and rules (also "good old-fashioned AI").
- **Knowledge base** - stored facts and rules.
- **Inference engine** - software that applies rules to facts.
- **Knowledge engineer** - person who turns expert knowledge into rules.
- **Brittleness** - failing badly on inputs the rules did not foresee.

## Common Mistakes/Limitations

- **The knowledge bottleneck:** getting experts to explain everything they know is slow.
- **Rule explosion:** rules interact and conflict as they grow.
- **Brittle:** an unexpected case falls through the cracks.
- **No learning:** the system never improves unless people edit it.
- Do not dismiss rules as "old": simple rules are often the best engineering choice.

## Related Topics

Compare with [Traditional Programming vs AI](/topics/ai-fundamentals/traditional-programming-vs-ai) and see the era in [History and Evolution of AI](/topics/ai-fundamentals/history-and-evolution-of-ai). A learned cousin of rules is [Decision Trees](/topics/machine-learning/decision-trees).

## Summary

- Rule-based systems decide using human-written IF-THEN rules.
- They are predictable, explainable and need no data.
- They become hard to maintain at scale and cannot handle fuzzy inputs.
- Hybrid designs combining rules and machine learning are very common.
