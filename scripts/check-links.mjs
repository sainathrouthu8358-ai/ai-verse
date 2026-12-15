// Verifies every internal link and `related:` ref in src/content resolves to a curriculum topic.
// Usage: node scripts/check-links.mjs
import fs from "node:fs";

const slugify = (t) => t.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const src = fs.readFileSync("src/data/curriculum.ts", "utf8");
const valid = new Set();
let cat = null;
for (const line of src.split("\n")) {
  const c = line.match(/^\s*cat\("([^"]+)"/);
  if (c) { cat = c[1]; continue; }
  const r = line.match(/^\s*\["((?:[^"\\]|\\.)+)",\s*"[bia]",\s*"(?:[^"\\]|\\.)*"(?:,\s*"([^"]+)")?\]/);
  if (r && cat) valid.add(`${cat}/${r[2] ?? slugify(r[1].replace(/\\"/g, '"'))}`);
}

let bad = 0, files = 0;
for (const c of fs.readdirSync("src/content")) {
  if (!fs.statSync(`src/content/${c}`).isDirectory()) continue;
  for (const f of fs.readdirSync(`src/content/${c}`)) {
    files++;
    const key = `${c}/${f.replace(/\.md$/, "")}`;
    const text = fs.readFileSync(`src/content/${c}/${f}`, "utf8");
    if (!valid.has(key)) { console.log(`ORPHAN FILE (no topic): ${key}`); bad++; }
    const refs = [...text.matchAll(/\]\(\/topics\/([^)#\s]+)\)/g)].map((m) => m[1]);
    const rel = (text.match(/^related:\s*(.*)$/m)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    for (const r of [...refs, ...rel]) if (!valid.has(r) && !valid.has(r.split("/").slice(0, 2).join("/")) && r.includes("/")) { console.log(`${key}: broken ref ${r}`); bad++; }
  }
}
console.log(`${valid.size} topics, ${files} articles, ${bad} problems`);
process.exit(bad ? 1 : 0);
