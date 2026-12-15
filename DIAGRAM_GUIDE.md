# Diagram guide (for article authors)

Diagrams are written as fenced **```mermaid** blocks directly inside the article, next to the text they explain.
The site renders them with one shared visual style (light and dark), an automatic legend, and an "Expand" button.
A broken diagram falls back to showing its source, so always run the validator.

```bash
node scripts/check-diagrams.mjs <category-slug>     # renders every diagram in Chrome; reports errors and too-wide diagrams
node scripts/check-links.mjs
```

## Reference diagrams (read these first, copy their style)
- Loop with decisions, retries, human approval: `src/content/ai-agents/agent-loops.md` (two diagrams: overview + detail)
- Two-phase pipeline, side by side: `src/content/rag/rag-architecture.md`
- System architecture with subgraphs: `src/content/ai-development/ai-application-architecture.md`

## Block format
```
```mermaid
%% title: Short descriptive title (required, first line)
flowchart TD
    A(["Start"]):::client --> B["Step"]:::service
```
```
Only the `%% title:` line is special; everything else is standard Mermaid.

## Colour classes (append `:::name` to a node; the legend is generated automatically)
| Class | Meaning | Use for |
|---|---|---|
| `client` | User / client | users, browsers, apps, start points |
| `service` | Your backend / app logic | your code, APIs, pipeline steps |
| `ai` | AI model | LLMs, embedding models, classifiers, neural networks |
| `store` | Data store | databases, vector DBs, files, caches, memory |
| `external` | External service / API | third-party APIs, tools, hardware |
| `human` | Human / approval | people in the loop |
| `ok` | Success / end | successful end states |
| `fail` | Failure / stop | errors, stop conditions |
| `neutral` | Step / process | generic steps when nothing else fits (also the default) |

Decisions use diamonds `{"Question?"}`; start/end use stadiums `(["Text"])`; databases use cylinders `[("Text")]`.
Classes can go on any shape: `H{"Human approves?"}:::human`. Classes only work in `flowchart`/`graph`/`stateDiagram`.
For `sequenceDiagram` no classes are needed (colours come from the theme); use `participant X as Label`.

## Which diagram for which concept
| Concept | Use |
|---|---|
| Process with decisions, loops, retries | `flowchart TD` with diamonds and labelled edges |
| Components and how they talk (architecture) | `flowchart` with `subgraph` groups, labelled edges |
| Interaction over time (client ↔ server ↔ API, protocol exchanges, streaming, auth handshakes) | `sequenceDiagram` (use `autonumber`, `loop`, `alt/else`, `Note over`) |
| Lifecycle / states (training stages, conversation states) | `stateDiagram-v2` |
| Multi-stage pipeline with two phases | two `subgraph`s inside `flowchart LR` with `direction TB` each (see RAG diagram) |
| Layers / data flow through a network | `flowchart LR` with subgraphs per layer, or TD |
| Simple linear sequence of 2-5 steps | keep the existing ```flow block (no need to convert) |

## Rules
1. **Accuracy first.** A diagram must match what the article text and code actually do. If the article says "retry up to 3 times", the diagram says so. Never invent steps, components or numbers.
2. **Place it where it belongs:** directly under the paragraph/heading it illustrates, usually in "How Does It Work?" or "Architecture"; add a one-line lead-in sentence if the diagram would otherwise appear without context.
3. **Preserve existing content.** Do not delete or rewrite explanations. You may replace a ```flow block *only* if it depicts a loop, branch or multi-stage process that the new diagram shows better; keep the surrounding text. Never remove a diagram that is fine.
4. **Not every article needs one.** Skip purely conceptual/ethical/historical articles. Add diagrams where they genuinely make a process, structure or interaction easier to learn. Quality over quantity: 1 to 3 per article at most.
5. **Keep them small enough to read.** Target natural width <= 800px (the validator warns above 820): prefer `TD`, at most 3 nodes side by side, about 6 to 14 nodes. If a diagram is bigger, split it into an overview plus a detail diagram. Node text: short (2 to 8 words), use `<br/>` for a second line.
6. **Syntax safety.** Always wrap labels in double quotes: `A["Text (with parens)"]`, edge labels `-- "Yes" -->`. Do not use the bare word `end` as a node id; avoid `&`, `#`, unmatched quotes; use plain "and". Node ids: letters/digits only.
7. **Label every edge that is a decision outcome or carries data** ("Yes", "No: retry", "HTTPS request", "embedding vector").
8. **Consistent colours** from the table above; do not invent colours with `style`/`classDef`.
9. After editing, run the validator for your category and fix every ERROR and every WIDE warning.
