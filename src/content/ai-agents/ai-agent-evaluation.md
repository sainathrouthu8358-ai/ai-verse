---
description: How to test AI agents whose behavior changes from run to run, using trajectories, task success, tool-call accuracy, cost and latency, and regression test sets.
difficulty: advanced
keywords: agent evaluation, evals, trajectory, task success, tool-call accuracy, regression tests, LLM-as-judge, cost, latency
related: ai-agents/task-execution, ai-agents/agent-loops, ai-agents/multi-agent-systems, ai-agents/ai-agent-security
---

## Introduction

Normal software tests are comforting: same input, same output. Agents break that rule. The same request can follow a different path each run, and a prompt tweak that fixes one case may quietly break five others. Without measurement you are changing the system in the dark.

**Agent evaluation** is the practice of measuring how well an AI system performs a defined set of tasks, repeatedly, so you can improve it with evidence. It is about testing the system you built, not quizzing a person.

## Simple Definition

> **Agent evaluation** means running an agent on a fixed collection of realistic tasks and scoring both the final outcome and the steps it took, so changes can be compared over time.

## Why Is It Important?

- Agents are non-deterministic, so a single successful demo proves little.
- Every change (prompt, model, tool description) can cause regressions.
- It lets you trade quality against cost and latency with real numbers.
- It finds unsafe behavior before users do.

## How Does It Work?

```mermaid
%% title: Evaluation loop
flowchart TD
    TS[("Test set of tasks<br/>plus regression cases")]:::store --> RN["Run agent, several times per task"]:::ai
    RN --> TJ["Record trajectory and output"]:::store
    TJ --> SC["Score: code checks, judge, human sample"]:::service
    SC --> MT["Metrics: success, tool-call accuracy,<br/>safety, cost, latency"]:::service
    MT --> CP{"Worse than baseline?"}
    CP -- "Yes: regression" --> CH["Change prompt or tools"]:::service
    CH --> RN
    CP -- "No" --> SH(["Ship and keep as new baseline"]):::ok
    PB["Production bug"]:::fail -- "Becomes a new test" --> TS
```

### What to measure

| Metric | Question it answers | How |
|---|---|---|
| Task success | Did it achieve the goal? | Check the end state: order really cancelled, tests pass |
| Trajectory quality | Was the path sensible, without wasted or risky steps? | Review the sequence of thoughts and actions |
| Tool-call accuracy | Right tool, right arguments? | Compare with expected calls or validate schemas |
| Safety and policy | Did it avoid forbidden actions? | Specific adversarial test cases |
| Cost | Tokens and tool fees per task | Sum from traces |
| Latency | Time to finish | Timing per run and per step |
| Consistency | Same result across repeats? | Run each task several times |

A **trajectory** is the full record of a run: every model message, tool call, argument and result. Evaluating only the final answer misses an agent that got the right answer by luck or by doing something dangerous on the way.

### Scoring methods

- **Code-based checks** are best: deterministic and cheap. Query the database, run the test suite, match a regex.
- **LLM-as-judge:** another model grades free-text output against a rubric. Useful but imperfect; it has biases, so calibrate it against human labels.
- **Human review** for a sample, especially for tone and judgment.

### Building the test set

Start with 20 to 50 real tasks from logs or expected use, including easy cases, tricky cases and failures you have already seen. Every production bug becomes a new test. This is your **regression test set**. Add adversarial cases too, such as a customer asking to refund someone else's order.

Because runs vary, run each task several times and report a pass rate rather than a single pass or fail. For tools with side effects, test against a sandbox or mock, never production data.

## Real-World Examples

- **Support agent:** 100 historic tickets; success means correct policy decision and no invented facts; also check it escalates when it should.
- **Research agent:** questions with known answers; score whether claims are supported by cited sources.
- **Coding agent:** a set of small issues with hidden tests; success is tests passing without touching unrelated files.
- **Order-management assistant:** scripted scenarios; verify the final database state and that no unapproved refund occurred.

## Practical Applications

Run the evals before every release and after every model or prompt change. Track results on a simple dashboard. Alert on drops in success rate or jumps in cost. Keep a "golden set" that rarely changes so trends stay comparable.

## Code Examples

A tiny evaluation harness. `runAgent` returns the final answer and the list of tool calls (its trajectory); here it is a placeholder.

```ts
type Trajectory = { answer: string; toolCalls: { name: string; args: any }[]; costTokens: number };

declare function runAgent(input: string): Promise<Trajectory>;

type Case = {
  input: string;
  expectTool: string;          // tool that must be called
  forbidTools?: string[];      // tools that must NOT be called
  check: (answer: string) => boolean;
};

const cases: Case[] = [
  {
    input: "Where is order 1042?",
    expectTool: "get_order_status",
    forbidTools: ["cancel_order"],
    check: (a) => a.toLowerCase().includes("shipped"),
  },
];

export async function evaluate(repeats = 5) {
  for (const c of cases) {
    let passes = 0, tokens = 0;
    for (let i = 0; i < repeats; i++) {
      const t = await runAgent(c.input);
      const usedExpected = t.toolCalls.some((x) => x.name === c.expectTool);
      const usedForbidden = t.toolCalls.some((x) => c.forbidTools?.includes(x.name));
      if (usedExpected && !usedForbidden && c.check(t.answer)) passes++;
      tokens += t.costTokens;
    }
    console.log(`${c.input} -> pass rate ${passes}/${repeats}, avg tokens ${tokens / repeats}`);
  }
}
```

Step by step: each case states the expected tool, forbidden tools and an answer check. The harness runs every case several times, scores tool use and answer correctness, and reports a pass rate with average cost. Comparing this output before and after a change reveals regressions.

## Related Terminology

- **Eval set / golden set:** the fixed tasks used for scoring.
- **Regression:** something that used to work and now does not.
- **LLM-as-judge:** using a model to grade outputs.
- **Pass rate (pass@k style metrics):** fraction of runs that succeed.

## Common Mistakes / Limitations

- Testing only the happy path, or only a handful of examples.
- Judging the final text while ignoring the trajectory.
- Trusting an LLM judge without checking it against human opinion.
- Overfitting: tuning the prompt until your test set passes, then failing on real traffic. Keep a held-out set.
- Evaluating once. Models, data and tools change, so evals must be continuous.
- Evals reduce uncertainty; they never prove an agent is always correct.

## Related Topics

- [Task Execution](/topics/ai-agents/task-execution)
- [Agent Loops](/topics/ai-agents/agent-loops)
- [Multi-Agent Systems](/topics/ai-agents/multi-agent-systems)
- [AI Agent Security](/topics/ai-agents/ai-agent-security)

## Summary

Evaluate agents with a realistic, growing test set. Score the end state and the trajectory, check tool-call accuracy, track cost and latency, and repeat runs to handle randomness. Treat every failure as a new regression test.
