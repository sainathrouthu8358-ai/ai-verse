// Flags flowchart decision nodes ({...}) that have fewer than two outgoing edges, which usually means a missing branch.
import fs from "node:fs";
let issues = 0, diagrams = 0;
for (const c of fs.readdirSync("src/content")) {
  if (!fs.statSync(`src/content/${c}`).isDirectory()) continue;
  for (const f of fs.readdirSync(`src/content/${c}`).filter((x) => x.endsWith(".md"))) {
    const text = fs.readFileSync(`src/content/${c}/${f}`, "utf8");
    let n = 0;
    for (const m of text.matchAll(/```mermaid\n([\s\S]*?)```/g)) {
      n++; const code = m[1];
      if (!/^\s*(?:%%.*\n\s*)*(flowchart|graph)/i.test(code)) continue;
      diagrams++;
      const decisions = new Set([...code.matchAll(/\b([A-Za-z][\w]*)\s*\{(?!\{)/g)].map((x) => x[1]));
      for (const id of decisions) {
        const out = [...code.matchAll(new RegExp(`(?:^|\\n|;|\\s)${id}(?:\\s*[\\[\\(\\{][^\\n]*?[\\]\\)\\}])?(?::::\\w+)?\\s*(?:-->|-\\.->|==>|---|-\\.-|--\\s*"[^"]*"\\s*-->|-\\.\\s*"[^"]*"\\s*\\.->)`, "g"))].length;
        if (out < 2) { console.log(`${c}/${f} #${n}: decision "${id}" has ${out} outgoing edge(s)`); issues++; }
      }
    }
  }
}
console.log(`${diagrams} flowcharts scanned, ${issues} suspicious decisions`);
