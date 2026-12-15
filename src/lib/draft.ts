import type { Topic } from "@/types";

/** Outline shown for topics whose full article has not been written yet. */
export function draftBody(t: Topic): string {
  return `## Introduction
${t.summary}

## Simple Definition
A plain-English definition of **${t.title}**, with no jargon.

## Why Is It Important?
Why a developer building AI applications needs to understand ${t.title}.

## How Does It Work?
A step-by-step walkthrough of how ${t.title} works under the hood.

## Architecture or Diagram
A diagram showing where ${t.title} fits in a larger system.

## Real-World Examples
How ${t.title} appears in actual websites, apps, chatbots and business software.

## Practical Applications
When and where developers reach for ${t.title}.

## Code Examples
Working, step-by-step code where it genuinely helps.

## Related Terminology
Definitions of the technical words that come with ${t.title}.

## Related Topics
Links to neighbouring articles in the library.

## Summary
A short recap of the key ideas.
`;
}
