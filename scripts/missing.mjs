// Lists curriculum topics that have no article file yet.
import fs from "node:fs";
const slugify = (t) => t.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
let cat = null, total = 0; const missing = [];
for (const line of fs.readFileSync("src/data/curriculum.ts", "utf8").split("\n")) {
  const c = line.match(/^\s*cat\("([^"]+)"/); if (c) { cat = c[1]; continue; }
  const r = line.match(/^\s*\["((?:[^"\\]|\\.)+)",\s*"[bia]",\s*"(?:[^"\\]|\\.)*"(?:,\s*"([^"]+)")?\]/);
  if (r && cat) { total++; const k = `${cat}/${r[2] ?? slugify(r[1].replace(/\\"/g, '"'))}`; if (!fs.existsSync(`src/content/${k}.md`)) missing.push(k); }
}
console.log(`${total - missing.length}/${total} written`); missing.forEach((m) => console.log("MISSING", m));
