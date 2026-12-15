---
description: How to keep a person in charge of important AI actions using approval gates, risk tiers and audit logs, with a flow diagram and a small code sketch.
difficulty: intermediate
keywords: human in the loop, approval gate, risk tiers, audit log, human oversight, agent safety, confirmation, escalation
related: ai-agents/human-in-the-loop, ai-agents/ai-agent-security, ai-agents/tool-calling, ai-automation/ai-workflows, ai-automation/ai-in-healthcare
---

## Introduction

AI can draft an email, but should it send it? AI can propose a refund, but should it issue it? A **human approval workflow** answers by letting the AI do the cheap, reversible parts on its own and pausing for a person before anything important or irreversible happens.

## Simple Definition

> A **human approval workflow** pauses an AI-driven process at defined points so a person can review, edit, approve or reject the proposed action before it runs.

## Why Is It Important?

- **Models make mistakes.** Some are small; some cost money or trust.
- **Accountability.** A named person approving an action is clearer than "the AI did it".
- **Safety against manipulation.** Text from emails or web pages can trick an agent ([prompt injection](/topics/prompt-engineering/prompt-injection-and-security)). An approval gate limits the damage.
- **Trust building.** Teams adopt automation faster when they can see and veto it.

## How Does It Work?

### 1. Classify actions by risk tier

| Tier | Examples | Policy |
|---|---|---|
| Low | Read data, summarize, draft text | Run automatically |
| Medium | Send a templated email, update a CRM field | Auto-run with sampling review, or approve in batches |
| High | Refund money, delete data, publish publicly, contact a customer with new commitments | Approve each action |
| Blocked | Anything outside policy | Never allowed |

### 2. Put gates in the flow

```mermaid
%% title: Approval gate by risk tier
flowchart TD
    R(["Request"]):::client --> A["AI proposes action with reasons"]:::ai
    A --> K{"Risk check"}
    K -- "Blocked: outside policy" --> BL(["Never allowed"]):::fail
    K -- "Low risk" --> X["Execute"]:::service
    K -- "High risk" --> N["Pause and notify reviewer"]:::service
    N --> H{"Reviewer decision"}:::human
    H -- "Approve" --> X
    H -- "Edit, then approve" --> X
    H -- "Reject" --> RR["Record reason"]:::service
    X --> L[("Audit log")]:::store
    RR --> L
```

### 3. Show the reviewer what matters

A reviewer should see the exact action (not a vague summary), the evidence the AI used, and a clear Approve / Edit / Reject choice. If reviewing is painful, people will click approve without reading.

### 4. Keep an audit log

Record who or what proposed the action, the inputs, who approved, when, and what happened. This helps with debugging, compliance and learning where the AI is wrong.

## Real-World Examples

- **Support copilot:** drafts replies; an agent edits and sends. Refunds above a limit need a supervisor.
- **Content pipeline:** AI drafts posts; an editor approves before publishing.
- **Finance agent:** reads invoices automatically, but payments over a threshold need two approvals.

## Code Examples

A server-side sketch. The key idea: the AI only creates a *proposal*; execution happens only after approval.

```python
from datetime import datetime, timezone

RISK = {"summarize": "low", "send_email": "medium", "issue_refund": "high"}
pending, audit = {}, []

def log(event, **data):
    audit.append({"time": datetime.now(timezone.utc).isoformat(), "event": event, **data})

def propose(action, args, reason):
    tier = RISK.get(action, "blocked")      # unknown action = blocked
    if tier == "blocked":
        log("blocked", action=action); return "blocked"
    if tier == "low":
        return execute(action, args, approved_by="auto")
    pid = len(pending) + 1
    pending[pid] = {"action": action, "args": args, "reason": reason}
    log("awaiting_approval", id=pid, action=action, args=args)
    return f"pending:{pid}"

def decide(pid, reviewer, approve):
    item = pending.pop(pid)
    if not approve:
        log("rejected", id=pid, by=reviewer); return "rejected"
    return execute(item["action"], item["args"], approved_by=reviewer)

def execute(action, args, approved_by):
    log("executed", action=action, args=args, by=approved_by)
    return "done"   # call the real system here
```

Notice that the permission check lives in your code, not in the prompt. A model can be talked out of an instruction; it cannot bypass code that never runs the action.

## Common Mistakes / Limitations

- **Approval fatigue.** Too many prompts train people to click through. Reserve gates for what matters and batch the rest.
- **Rubber-stamping.** Show diffs and evidence, and spot-check approvals.
- **Gating in the prompt only.** "Ask before deleting" is a hope, not a control.
- **Stale approvals.** If data changes between approval and execution, re-check.
- **No audit trail.** You cannot learn from or defend what you did not record.
- **Never relaxing.** As measured accuracy proves high for a low-risk action, you can move it to a lower tier.

## Related Terminology

- **Human in the loop:** a person takes part in each decision.
- **Human on the loop:** a person monitors and can intervene.
- **Escalation:** passing a case to a more senior person.
- **Idempotency:** running the same action twice has the same effect, which prevents double refunds.

## Related Topics

- [Human in the Loop](/topics/ai-agents/human-in-the-loop)
- [AI Agent Security](/topics/ai-agents/ai-agent-security)
- [Tool Calling](/topics/ai-agents/tool-calling)

## Summary

Let AI handle low-risk work freely and pause for a person on high-risk actions. Classify actions into tiers, enforce gates in code, show reviewers clear evidence, and log everything. That gives you the speed of automation with a human still in charge.
