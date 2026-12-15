// Renders every ```mermaid block in src/content in headless Chrome and reports syntax errors
// and diagrams that are too wide to stay readable.
// Usage: node scripts/check-diagrams.mjs [category-slug ...]      (no args = everything)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const cats = process.argv.slice(2);
const blocks = [];
for (const c of fs.readdirSync("src/content")) {
  if (!fs.statSync(`src/content/${c}`).isDirectory() || (cats.length && !cats.includes(c))) continue;
  for (const f of fs.readdirSync(`src/content/${c}`).filter((f) => f.endsWith(".md"))) {
    const text = fs.readFileSync(`src/content/${c}/${f}`, "utf8");
    let i = 0;
    for (const m of text.matchAll(/```mermaid\n([\s\S]*?)```/g)) blocks.push({ file: `${c}/${f}`, n: ++i, code: m[1].replace(/^\s*%%\s*title:.*$/m, "") });
  }
}
if (!blocks.length) { console.log("0 mermaid diagrams found"); process.exit(0); }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "diagcheck-"));
const mermaidUrl = pathToFileURL(path.join(root, "node_modules/mermaid/dist/mermaid.esm.min.mjs")).href;
const html = `<!doctype html><meta charset=utf-8><body><div id=stage style="width:1200px"></div><pre id=out>RUNNING</pre>
<script type=module>
import mermaid from ${JSON.stringify(mermaidUrl)};
mermaid.initialize({ startOnLoad:false, securityLevel:"strict", theme:"base", themeVariables:{ fontFamily:'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', fontSize:"14px" }, flowchart:{useMaxWidth:false,htmlLabels:true,curve:"basis",nodeSpacing:32,rankSpacing:38,padding:8,wrappingWidth:190}, sequence:{useMaxWidth:false,mirrorActors:false,actorMargin:40,messageMargin:28,wrap:true,width:150}, state:{useMaxWidth:false} });
const blocks = ${JSON.stringify(blocks)};
const res = [];
for (let i = 0; i < blocks.length; i++) {
  const b = blocks[i];
  try {
    const { svg } = await mermaid.render("d" + i, b.code);
    const w = Number((svg.match(/viewBox="[\\d.\\-]+ [\\d.\\-]+ ([\\d.]+)/) || [])[1] || 0);
    res.push({ file: b.file, n: b.n, ok: true, width: Math.round(w) });
  } catch (e) {
    res.push({ file: b.file, n: b.n, ok: false, error: String(e && e.message || e).split("\\n").slice(0, 4).join(" | ") });
  }
}
document.getElementById("out").textContent = "RESULT:" + JSON.stringify(res) + ":END";
</script>`;
const page = path.join(dir, "check.html");
fs.writeFileSync(page, html);
import { spawn } from "node:child_process";
const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn("google-chrome", [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files",
  `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(dir, "profile")}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const t = list.find((x) => x.type === "page");
      if (t) return t.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error("Chrome did not start");
}
let raw = null;
try {
  const ws = new WebSocket(await connect());
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.navigate", { url: pathToFileURL(page).href });
  for (let i = 0; i < 480 && raw === null; i++) {
    await sleep(250);
    const r = await send("Runtime.evaluate", { expression: "document.getElementById('out') && document.getElementById('out').textContent", returnByValue: true });
    const v = r.result?.result?.value;
    if (typeof v === "string" && v.startsWith("RESULT:")) raw = v;
  }
  ws.close();
} finally {
  chrome.kill();
  fs.rmSync(dir, { recursive: true, force: true });
}
if (!raw) { console.log("Could not run diagram check (no result from Chrome)."); process.exit(2); }
const res = JSON.parse(raw.slice(7, -4));
let bad = 0;
for (const r of res) {
  if (!r.ok) { bad++; console.log(`ERROR ${r.file} #${r.n}: ${r.error}`); }
  else if (r.width > 820) console.log(`WIDE  ${r.file} #${r.n}: ${r.width}px natural width (aim for <= 800; use TD layout / fewer nodes per rank)`);
}
console.log(`${res.length} diagrams checked, ${bad} errors`);
process.exit(bad ? 1 : 0);
