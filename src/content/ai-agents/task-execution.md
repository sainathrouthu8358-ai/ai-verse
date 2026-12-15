---
description: How agents carry out multi-step work reliably, covering step ordering, state tracking, retries, idempotency and verification of results.
difficulty: intermediate
keywords: task execution, multi-step, retries, idempotency, state, checkpoints, verification, tool calls
related: ai-agents/agent-loops, ai-agents/planning-and-reasoning, ai-agents/tool-calling, ai-agents/human-in-the-loop
---

## Introduction

Getting a model to say "I will refund the order, then email the customer" is easy. Actually doing both steps, in the right order, without refunding twice if something fails halfway, is the hard part. That is **task execution**: turning an intention into a series of real actions that finish correctly.

Think of it like a deployment script. The idea is simple; the engineering is in handling failures, partial progress and verification.

## Simple Definition

> **Task execution** is how an agent performs a multi-step job: running steps in order, tracking progress, handling errors and checking that the result is actually correct.

## Why Is It Important?

- Each model step has some chance of error, and errors compound over many steps.
- Real actions have side effects: money moves, emails send, files change.
- Users judge an agent by whether the job got done, not by how fluent its text was.

## How Does It Work?

```mermaid
%% title: Execution of one task
flowchart TD
    G(["Goal"]):::client --> PL["Plan steps"]:::ai
    PL --> RS["Run step"]:::external
    RS --> CK{"Step succeeded?"}
    CK -- "Yes" --> MORE{"More steps?"}
    MORE -- "Yes: next step" --> RS
    MORE -- "No" --> VF{"Outcome verified in the real system?"}
    VF -- "Yes" --> RP(["Report to user"]):::ok
    VF -- "No" --> FL
    CK -- "No" --> FL{"Failure handling"}
    FL -- "Transient: retry with backoff" --> RS
    FL -- "Wrong approach: replan" --> PL
    FL -- "Repeated failure: limit reached" --> ST(["Stop and report, or hand to a human"]):::fail
```

### 1. Break the goal into steps

The agent (or your code) lists steps. For "refund order 1042": look up the order, confirm it is refundable, issue the refund, send confirmation. See [Planning and Reasoning](/topics/ai-agents/planning-and-reasoning).

### 2. Track state outside the model

Do not rely on the model to remember which steps finished. Keep a small state object in your code: current step, results so far, attempt counts. This makes a task resumable after a crash, which matters for jobs that run for minutes.

### 3. Handle failures deliberately

| Failure | Typical response |
|---|---|
| Network timeout or rate limit | Retry with exponential backoff |
| Tool returns a validation error | Give the error text to the model so it can fix its arguments |
| Wrong approach | Replan, or hand off to a human |
| Repeated failure | Stop after a limit and report clearly |

### 4. Make actions idempotent

An action is **idempotent** if running it twice has the same effect as running it once. If a refund call times out, did it succeed? If you retry blindly you may refund twice. The standard fix is to send an **idempotency key**, a unique ID per intended action, so the server ignores duplicates. Many payment APIs support this.

```mermaid
%% title: Lifecycle of one step with retries
stateDiagram-v2
    [*] --> Pending
    Pending --> Running: start attempt
    Running --> Verifying: action returned ok
    Running --> Retrying: timeout or rate limit
    Retrying --> Running: wait with backoff, same idempotency key
    Retrying --> Failed: attempts exhausted
    Verifying --> Done: state matches expectation
    Verifying --> Failed: state does not match
    Done --> [*]
    Failed --> [*]: report or hand to a human
```

### 5. Verify the outcome

After acting, check the world, not the model's claim. A coding agent should run the tests. An order assistant should re-read the order and confirm its status is now "refunded". Verification is the single biggest reliability gain.

## Real-World Examples

- **Support agent:** looks up an account, checks policy, applies a credit, verifies the balance changed, then replies.
- **Research agent:** searches, reads sources, drafts, then checks that every claim has a cited source.
- **Coding agent:** edits files, runs the test suite, reads failures, fixes and reruns.
- **Order-management assistant:** cancels an order only after confirming its status allows cancellation.

## Practical Applications

Use explicit state for any workflow longer than two or three steps. Put risky steps behind [human approval](/topics/ai-agents/human-in-the-loop). If the path is fixed, write ordinary code and call the model only for the fuzzy steps; a rigid pipeline is more reliable than a free-roaming agent.

## Code Examples

A step runner with retries, an idempotency key and verification. `callTool` is a placeholder for your own function.

```ts
type Result = { ok: boolean; data?: unknown; error?: string };

async function runStep(
  name: string,
  action: () => Promise<Result>,
  maxAttempts = 3
): Promise<Result> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await action();
    if (result.ok) return result;
    console.warn(`${name} failed (attempt ${attempt}): ${result.error}`);
    await new Promise((r) => setTimeout(r, 2 ** attempt * 500)); // backoff
  }
  return { ok: false, error: `${name} failed after ${maxAttempts} attempts` };
}

async function refundOrder(orderId: string) {
  const key = `refund-${orderId}`; // same key on every retry
  const refund = await runStep("refund", () =>
    callTool("issue_refund", { orderId, idempotencyKey: key })
  );
  if (!refund.ok) return refund;

  // Verify against the system of record, not the model
  const order = await callTool("get_order", { orderId });
  return (order.data as { status: string }).status === "refunded"
    ? { ok: true }
    : { ok: false, error: "Refund not reflected in order status" };
}
```

Step by step: `runStep` retries an action with growing delays and returns a clear failure after three tries. `refundOrder` uses a stable idempotency key so retries cannot double-refund, then re-reads the order to confirm the refund really happened.

## Related Terminology

- **Idempotency key:** a unique ID that makes repeated requests safe.
- **Checkpoint:** saved state allowing a task to resume.
- **Side effect:** any change outside the program, such as sending an email.
- **Backoff:** waiting longer between each retry.

## Common Mistakes / Limitations

- Retrying non-idempotent actions blindly.
- Trusting the model's statement that a step succeeded.
- Having no step or time limit, so a stuck task runs forever.
- Mixing planning state into the prompt only, so a crash loses everything.
- Expecting 100% reliability; long tasks still fail sometimes, so plan for graceful failure and handoff.

## Related Topics

- [Agent Loops](/topics/ai-agents/agent-loops)
- [Planning and Reasoning](/topics/ai-agents/planning-and-reasoning)
- [Tool Calling](/topics/ai-agents/tool-calling)
- [Human-in-the-Loop](/topics/ai-agents/human-in-the-loop)

## Summary

Reliable task execution means tracking state in code, retrying safely, making actions idempotent and verifying outcomes against real systems. The model proposes steps; your engineering makes them dependable.
