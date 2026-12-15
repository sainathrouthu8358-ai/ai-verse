---
description: AI governance is how organizations and governments set rules for building and using AI. Learn risk-based regulation, model cards, audits and practical steps, with a reminder to check current law.
difficulty: advanced
keywords: AI governance, regulation, EU AI Act, NIST AI RMF, risk-based, model card, audit, compliance, accountability, documentation
related: advanced-ai/responsible-ai-development, advanced-ai/ai-safety-and-security, ai-fundamentals/ai-ethics-and-responsible-ai, advanced-ai/ai-observability
---

## Introduction

When AI helps decide who gets a loan, which resume is read or what medical information is shown, someone has to answer: who is responsible, what rules apply, and how do we know it is working properly? **AI governance** is the collection of policies, processes and laws that answer those questions. It sounds bureaucratic, but as a developer you will increasingly meet it as checklists, documentation requests and contract clauses.

> **Disclaimer:** this article is a general educational overview, not legal advice. AI regulation changes quickly and differs by country and sector. Always check current law and consult a professional for real compliance decisions.

## Simple Definition

> **AI governance** is the set of rules, roles and processes that guide how AI systems are developed, deployed and monitored so they stay lawful, safe and accountable.

It exists at two levels: **external** (laws and standards from governments and industry bodies) and **internal** (your organization's own policies).

## Why Is It Important?

- **Legal exposure.** Some uses of AI are regulated or restricted.
- **Customer and partner trust.** Buyers increasingly ask how your AI is controlled.
- **Accountability.** Clear owners mean problems get fixed rather than ignored.
- **Consistency.** Teams make similar decisions about similar risks.

## How Does It Work?

### Risk-based regulation

A common pattern in current approaches is to scale obligations to risk. Higher-impact uses face stricter requirements; low-impact uses face few or none.

```mermaid
%% title: Risk-based thinking (simplified, general pattern)
flowchart TD
    S{"How risky is the AI use?"}
    S -- "Minimal: spam filter" --> A["Few obligations"]:::ok
    S -- "Limited: chatbot" --> B["Transparency:<br/>tell users it is AI"]:::service
    S -- "High: hiring, credit, health" --> C["Documentation, testing,<br/>oversight, monitoring"]:::human
    S -- "Unacceptable" --> D["Prohibited uses"]:::fail
    A ~~~ B
    B ~~~ C
```

The **EU AI Act** is a widely discussed example that takes this risk-tier approach, with additional rules for general-purpose models. Details, scope and timelines are specific and have been phased in, so check the current official text. In the United States, the **NIST AI Risk Management Framework** is a voluntary framework that organizes risk work into functions often summarized as govern, map, measure and manage. Other countries and several US states have their own approaches. Do not assume one framework covers you.

### Internal governance building blocks

| Building block | What it is |
|---|---|
| AI inventory | A list of every AI system in use, its purpose and owner |
| Risk assessment | Rating each use by potential harm before launch |
| Policies | Rules on approved tools, data use and prohibited uses |
| Human oversight | Defined points where a person reviews or can override |
| Documentation | Model cards, data descriptions, evaluation results |
| Audits and reviews | Periodic checks, internal or independent |
| Incident process | How failures are reported, investigated and fixed |

```mermaid
%% title: How internal governance building blocks fit together
flowchart TD
    I["AI inventory:<br/>system, purpose, owner"]:::store --> R{"Risk assessment<br/>before launch"}
    R -- "Too risky or outside policy" --> N(["Do not launch"]):::fail
    R -- "Acceptable" --> P["Policies, human oversight points,<br/>documentation: model card, evaluations"]:::service
    P --> L(["In use"]):::ok
    L --> AU["Audits and periodic reviews"]:::human
    L --> IN["Incident process:<br/>report, investigate, fix"]:::human
    AU --> I
    IN --> R
```

### Model cards and documentation

A **model card** is a short document describing a model: its intended use, training data at a high level, evaluation results, known limitations and out-of-scope uses. It is like a nutrition label. Similar "datasheets" describe datasets. When you pick a third-party model, read its card; when you fine-tune one, write one.

### Audits

An **audit** checks whether a system does what you claim and follows your policy: reviewing documentation, test results (see [Model Evaluation and Benchmarks](/topics/advanced-ai/evaluation-and-benchmarks)), logs (see [AI Observability](/topics/advanced-ai/ai-observability)) and access controls. Good logging makes audits far easier.

## Real-World Examples

- A company keeps a register of all AI tools, including employees using public chatbots, and bans pasting customer data into unapproved ones.
- A HR-tech vendor documents testing for biased outcomes before offering a screening feature, since hiring is commonly treated as a higher-risk area.
- A chatbot clearly labels itself as AI and offers a path to a human.

## Practical Applications

For a solo developer or small team:

1. Write down what each AI feature does, what data it touches and who owns it.
2. Decide which features are high-impact (affect money, health, jobs, safety) and add human review there.
3. Keep evaluation results and prompt versions as evidence.
4. Disclose AI use to users.
5. Review your data handling and vendor terms.
6. Re-check applicable regulation periodically.

## Code Examples

Governance is mostly process, but a tiny structured record helps. *Illustrative* inventory entry:

```ts
type AiSystemRecord = {
  name: string;
  owner: string;
  purpose: string;
  riskTier: "minimal" | "limited" | "high"; // your own internal rating
  dataUsed: string[];
  humanReview: boolean;
  lastEvalDate: string; // ISO date
  modelCardUrl?: string;
};
```

Keeping this in version control gives you an audit trail for free.

## Related Terminology

- **Compliance** — meeting legal and policy requirements.
- **Accountability** — clear responsibility for outcomes.
- **Transparency** — being open about when and how AI is used.
- **Human-in-the-loop** — a person reviews or approves decisions.
- **Model card** — standard documentation for a model.
- **Provenance** — where data and models came from.

## Common Mistakes and Limitations

- Treating governance as a one-off document rather than an ongoing process.
- Assuming a vendor's compliance covers your use of their product.
- Ignoring "shadow AI": staff using unapproved tools.
- Copying a framework's terms without applying them to real systems.
- Stating legal conclusions from a general article. Rules vary and evolve.
- Governance without evidence: no logs, no evals, nothing to audit.

## Related Topics

[Responsible AI Development](/topics/advanced-ai/responsible-ai-development), [AI Safety and Security](/topics/advanced-ai/ai-safety-and-security), [AI Ethics and Responsible AI](/topics/ai-fundamentals/ai-ethics-and-responsible-ai), [AI Observability](/topics/advanced-ai/ai-observability).

## Summary

- Governance is the rules, roles and processes that keep AI use lawful, safe and accountable.
- Regulation is commonly risk-based: stricter for high-impact uses. Check current law for your region.
- Practical tools: AI inventory, risk assessments, model cards, human oversight, audits and incident processes.
- Evidence (evals, logs, versions) is what makes governance real.
