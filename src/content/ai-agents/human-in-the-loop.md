---
description: How to put a person in control of an AI agent at the moments that matter, with approval gates, review queues, escalation and clear interfaces.
difficulty: intermediate
keywords: human in the loop, approval, confirmation, escalation, review queue, oversight, interrupt
related: ai-agents/ai-agent-security, ai-agents/task-execution, ai-agents/agent-orchestration, ai-agents/ai-agent-evaluation
---

## Introduction

You would not let a new intern wire money, delete a database or email every customer without someone checking first. Agents deserve the same caution, especially because they can sound completely sure while being wrong. **Human-in-the-loop** (HITL) means designing specific points where a person approves, edits or takes over.

The goal is not to review everything, which would defeat the purpose of automation. It is to put human attention exactly where mistakes are costly.

## Simple Definition

> **Human-in-the-loop** is a design where an agent pauses at chosen points to get approval, correction or input from a person before it continues.

## Why Is It Important?

- Models make confident errors; some actions cannot be undone.
- Many industries and laws require human accountability for decisions about money, health or employment.
- It builds user trust, and the feedback you collect improves the system.

## How Does It Work?

```mermaid
%% title: Approval gate
flowchart TD
    A["Agent proposes an action"]:::ai --> RC{"Risk check (rules in code)"}
    RC -- "Low risk" --> RU["Run automatically"]:::external
    RC -- "High risk" --> PA["Pause: save state, show exact action"]:::service
    PA --> HD{"Human decision"}:::human
    HD -- "Approve" --> RA["Run the action"]:::external
    HD -- "Edit" --> AD["Agent adjusts the action"]:::ai
    HD -- "Reject with reason" --> RJ["Reason fed back to the agent"]:::service
    AD --> RC
    RJ --> NP{"Another path available?"}
    NP -- "Yes" --> A
    NP -- "No" --> SP(["Stop and report"]):::fail
    RU --> LG["Log result"]:::store
    RA --> LG
```

### Where to place a human

| Pattern | Description | Example |
|---|---|---|
| Approval before action | Human confirms before a risky tool runs | Approve a refund over a threshold |
| Review before send | Human edits a draft | Support reply to an angry customer |
| Escalation | Agent hands over when unsure or stuck | Low confidence, repeated failure, user asks for a person |
| Clarification | Agent asks the user for missing information | "Which order do you mean?" |
| Sampling audit | Humans review a random slice after the fact | Weekly check of 50 closed tickets |

### Choosing what needs approval

Rank actions by **reversibility** and **blast radius**. Reading data is low risk. Drafting is low risk. Sending email, spending money, deleting data, changing permissions or publishing are high risk. Rules in code decide this, not the model's own opinion of how risky something is.

### Making approval work technically

The agent must be able to **pause**. The orchestrator saves state, shows the user the exact action with its arguments, and waits, possibly for hours. On approval it resumes and runs the action; on rejection it feeds the reason back so the agent can choose another path.

## Real-World Examples

- **Support agent:** answers FAQs alone, but refunds above a set amount wait for a manager.
- **Coding agent:** edits files freely in a sandbox, but asks before running shell commands that touch the network or deleting files.
- **Research agent:** shows its plan so the user can adjust the direction before an expensive long run.
- **Order-management assistant:** displays "Cancel order 1042 and refund 49.00?" with Confirm and Cancel buttons.

## Practical Applications

Show the real action, not a vague summary: tool name, arguments and affected records. Keep the approval request short. Track approval rates: if humans approve 99% of a step unchanged, consider automating it; if they edit often, improve the agent.

## Code Examples

An approval gate around tool execution. `requestApproval` is a placeholder for your UI or queue; it resolves when a human decides.

```ts
type ToolCall = { name: string; args: Record<string, unknown> };

const NEEDS_APPROVAL = new Set(["issue_refund", "cancel_order", "send_email"]);

async function requestApproval(call: ToolCall): Promise<boolean> {
  // e.g. store a pending item, notify a reviewer, await their click
  return false;
}

async function executeTool(call: ToolCall): Promise<unknown> {
  /* real tool implementation */
  return { ok: true };
}

export async function guardedExecute(call: ToolCall): Promise<string> {
  if (NEEDS_APPROVAL.has(call.name)) {
    const approved = await requestApproval(call);
    if (!approved) {
      // Tell the model, so it can explain or choose another path
      return JSON.stringify({ error: "Action rejected by human reviewer." });
    }
  }
  return JSON.stringify(await executeTool(call));
}
```

Step by step: the allowlist of risky tools lives in code. For those, execution waits on a human decision. A rejection is returned to the model as a normal tool result, so the agent can respond gracefully. Because the check is around the tool and not inside the prompt, the model cannot talk its way past it.

## Related Terminology

- **Approval gate:** a checkpoint that must be passed by a person.
- **Escalation:** handing the task to a human.
- **Reversibility:** how easily an action can be undone.
- **Automation bias:** people trusting machine output without really checking.

## Common Mistakes / Limitations

- **Approval fatigue.** Too many prompts train people to click "Approve" without reading.
- **Vague confirmations** that hide what will really happen.
- **Relying on the prompt** ("always ask before deleting") instead of enforcing it in code.
- **Slow humans.** Waiting stalls the task; design for asynchronous approval.
- A human in the loop is not a guarantee, since reviewers also make mistakes, especially under volume.

## Related Topics

- [AI Agent Security](/topics/ai-agents/ai-agent-security)
- [Task Execution](/topics/ai-agents/task-execution)
- [Agent Orchestration](/topics/ai-agents/agent-orchestration)
- [AI Agent Evaluation](/topics/ai-agents/ai-agent-evaluation)

## Summary

Human-in-the-loop puts approvals, edits and escalation where errors are expensive. Decide by reversibility, enforce gates in code, show people the real action, and measure approvals so you can tune where attention goes.
