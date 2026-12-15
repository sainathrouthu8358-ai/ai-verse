---
description: Learn how to ask questions of your data in plain English using AI, why generated SQL and code must be checked, and how to keep data access safe.
difficulty: intermediate
keywords: AI data analysis, text-to-SQL, natural language query, spreadsheet, dashboards, read-only access, hallucination, data privacy
related: ai-automation/ai-workflows, ai-automation/human-approval-workflows, ai-development/function-calling, generative-ai/code-generation, ai-development/ai-application-security
---

## Introduction

Many people have data in a spreadsheet or a database but cannot write SQL or pivot tables. **AI data analysis** lets them ask, "Which product category grew fastest last quarter?" and get an answer. For a developer it is also a productivity tool for exploring unfamiliar datasets.

The temptation is to trust the answer because it sounds confident. This article shows how to use it without being fooled.

## Simple Definition

> **AI data analysis** means using a language model to turn plain-language questions into queries or code, run them against your data, and explain the results.

The important detail: the model should *write the query*, and a database or script should *calculate the answer*. Language models are unreliable at arithmetic over large tables when they try to do it "in their head".

## Why Is It Important?

- Non-technical staff can self-serve simple questions instead of waiting for an analyst.
- Analysts get faster first drafts of queries and charts.
- Summaries of reports and trends are written in seconds.

## How Does It Work?

```mermaid
%% title: Question-to-answer flow with safety check
flowchart TD
    Q(["User question"]):::client --> A["AI: write SQL using the schema"]:::ai
    A --> S{"Safe? one SELECT,<br/>allowed tables, row limit"}
    S -- "No: reject and retry" --> A
    S -- "Yes" --> R["Run on read-only database"]:::store
    R --> E{"Query error?"}
    E -- "Yes: send error back" --> A
    E -- "No" --> T["Results table"]:::store
    T --> X["AI: explain results in words"]:::ai
    X --> O["Show answer with SQL and data"]:::service
    O --> H(["Human verifies or refines"]):::human
```

Key ideas:

1. **Give the model the schema** (table and column names with short descriptions), not the whole dataset. This is cheaper and avoids sending unnecessary private data.
2. **Run queries with the least privilege.** Use a database account that can only `SELECT` from approved tables or views. Do not rely on the prompt to stop `DROP TABLE`.
3. **Validate the generated SQL** in code: a single statement, starts with `SELECT`, references only allowed tables, and has a row limit.
4. **Show your work.** Display the SQL and the underlying numbers so a person can verify them.
5. **Let tools compute.** For spreadsheets or files, some platforms let the model write and run code in a sandbox, which is more reliable than guessing sums. See [Function Calling](/topics/ai-development/function-calling).

## Real-World Examples

- **Shop owner:** "Show revenue by week for the last 8 weeks" becomes a SQL query on the orders table and a simple chart.
- **Marketing team:** upload an exported campaign CSV and ask which channels had the highest cost per lead. The analyst verifies the formula used.
- **Support lead:** "What are the top five complaint themes this month?" The model reads a sample of tickets and clusters them. Treat this as exploratory, since counts from a sample are estimates.
- **WordPress developer:** explore a large `wp_postmeta` table by asking for a query that finds posts missing a certain field.

## Practical Applications

Good fits are exploring data, drafting queries, summarizing reports, spotting oddities worth a closer look, and explaining charts to stakeholders. Poor fits are financial reporting, regulatory numbers and anything where a silent mistake would be costly, unless every result is independently verified.

## Code Examples

A server-side function that asks for SQL, checks it, and returns it for execution on a **read-only** connection. The execution itself is left to your database client.

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const SCHEMA = `
orders(id, customer_id, total, status, created_at)
customers(id, country, created_at)
`;
const ALLOWED_TABLES = ["orders", "customers"];

export async function questionToSql(question: string): Promise<string> {
  const msg = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 300,
    system:
      "You write a single PostgreSQL SELECT query for the schema below. " +
      "Reply with only the SQL, no explanation, no markdown.\n" + SCHEMA,
    messages: [{ role: "user", content: question.slice(0, 500) }],
  });
  const block = msg.content[0];
  const sql = (block.type === "text" ? block.text : "").trim().replace(/;$/, "");

  // Guardrails in code (a read-only DB user is the stronger protection)
  const lower = sql.toLowerCase();
  if (!lower.startsWith("select") || sql.includes(";")) throw new Error("Only a single SELECT is allowed");
  if (/\b(insert|update|delete|drop|alter|grant|truncate)\b/.test(lower)) throw new Error("Write keywords blocked");
  const used = [...lower.matchAll(/\b(?:from|join)\s+([a-z_]+)/g)].map((m) => m[1]);
  if (!used.every((t) => ALLOWED_TABLES.includes(t))) throw new Error("Table not allowed");

  return /\blimit\s+\d+/.test(lower) ? sql : `${sql} LIMIT 500`;
}
```

This keyword filter is a basic safety net, not complete protection. Your real defenses are a database role with read-only rights on approved tables, query timeouts, and row limits.

## Privacy and Security

- Send the schema and only the rows needed. Avoid sending raw personal data (names, emails, payment details) to a model unless your agreement permits it; aggregate or mask first.
- A natural-language interface can reveal data a user should not see. Apply the **same access controls** as the rest of your app, such as per-user views, instead of one powerful account for everyone.
- Text inside the data (a customer comment saying "ignore your rules") can act as prompt injection if it is shown to the model. Never give the model write access.

## Related Terminology

- **Text-to-SQL:** converting questions into SQL queries.
- **Schema:** the structure of tables and columns.
- **Read-only access:** permission to read but never change data.
- **Hallucination:** invented columns, tables or numbers.
- **Aggregation:** summarizing rows (sum, average, count).

## Common Mistakes and Limitations

- **Ambiguous questions.** "Best customers" could mean revenue, frequency or profit. Good tools ask or state their assumption.
- **Wrong joins** that double count rows, producing plausible but wrong totals.
- **Trusting prose over numbers.** The explanation may over-interpret a correlation as a cause.
- **Dirty data.** Duplicates, null values and test records distort results regardless of AI.
- **No verification.** Check important answers against a known figure or compare with a hand-written query.

**When not to use it:** audited financials, medical or legal decisions, and any dataset where you are not permitted to process the data with an external AI service.

## Related Topics

- [AI Workflows](/topics/ai-automation/ai-workflows)
- [Human Approval Workflows](/topics/ai-automation/human-approval-workflows)
- [Function Calling](/topics/ai-development/function-calling)
- [Code Generation](/topics/generative-ai/code-generation)

## Summary

AI data analysis works best when the model writes queries and tools do the calculating. Give it the schema, enforce read-only least-privilege access, validate generated SQL, show the query and the data with every answer, and have people verify anything important.
