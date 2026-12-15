/**
 * Shared visual language for every ```mermaid diagram in the library.
 * Authors tag nodes with these classes (`A[Browser]:::client`); the legend is generated
 * automatically from the classes a diagram actually uses.
 */
export interface NodeStyle { label: string; light: [fill: string, stroke: string, text: string]; dark: [string, string, string] }

export const NODE_STYLES: Record<string, NodeStyle> = {
  client:   { label: "User / client",            light: ["#e0f2fe", "#0284c7", "#0c4a6e"], dark: ["#0c2a3d", "#38bdf8", "#e0f2fe"] },
  service:  { label: "Your backend / app logic", light: ["#eef2ff", "#4f46e5", "#312e81"], dark: ["#1e2140", "#818cf8", "#e0e7ff"] },
  ai:       { label: "AI model",                 light: ["#f3e8ff", "#9333ea", "#581c87"], dark: ["#2d1a47", "#c084fc", "#f3e8ff"] },
  store:    { label: "Data store",               light: ["#dcfce7", "#16a34a", "#14532d"], dark: ["#12301f", "#4ade80", "#dcfce7"] },
  external: { label: "External service / API",   light: ["#fef3c7", "#d97706", "#78350f"], dark: ["#38290a", "#fbbf24", "#fef3c7"] },
  human:    { label: "Human / approval",         light: ["#fce7f3", "#db2777", "#831843"], dark: ["#3b1430", "#f472b6", "#fce7f3"] },
  ok:       { label: "Success / end",            light: ["#d1fae5", "#059669", "#064e3b"], dark: ["#0d3326", "#34d399", "#d1fae5"] },
  fail:     { label: "Failure / stop",           light: ["#fee2e2", "#dc2626", "#7f1d1d"], dark: ["#3f1515", "#f87171", "#fee2e2"] },
  neutral:  { label: "Step / process",           light: ["#f4f4f5", "#71717a", "#27272a"], dark: ["#1f2024", "#a1a1aa", "#e4e4e7"] },
};

export function themeVariables(dark: boolean) {
  return {
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontSize: "14px",
    background: "transparent",
    primaryColor: dark ? "#1f2024" : "#f4f4f5",
    primaryTextColor: dark ? "#ececf0" : "#14151a",
    primaryBorderColor: dark ? "#a1a1aa" : "#71717a",
    lineColor: dark ? "#9a9ca8" : "#62646e",
    secondaryColor: dark ? "#16171c" : "#fafafa",
    tertiaryColor: dark ? "#121317" : "#ffffff",
    clusterBkg: dark ? "#14151a" : "#fafafb",
    clusterBorder: dark ? "#3a3b44" : "#cfd1d9",
    edgeLabelBackground: dark ? "#0c0d10" : "#ffffff",
    titleColor: dark ? "#ececf0" : "#14151a",
    noteBkgColor: dark ? "#38290a" : "#fef9c3",
    noteTextColor: dark ? "#fef3c7" : "#713f12",
    noteBorderColor: dark ? "#fbbf24" : "#ca8a04",
    actorBkg: dark ? "#1e2140" : "#eef2ff",
    actorBorder: dark ? "#818cf8" : "#4f46e5",
    actorTextColor: dark ? "#e0e7ff" : "#312e81",
    actorLineColor: dark ? "#6b6d7a" : "#a1a1aa",
    signalColor: dark ? "#c9cad3" : "#3f3f46",
    signalTextColor: dark ? "#ececf0" : "#14151a",
    labelBoxBkgColor: dark ? "#1f2024" : "#f4f4f5",
    labelBoxBorderColor: dark ? "#6b6d7a" : "#a1a1aa",
    labelTextColor: dark ? "#ececf0" : "#14151a",
    loopTextColor: dark ? "#ececf0" : "#14151a",
    activationBkgColor: dark ? "#2a2c36" : "#e4e4e7",
    sequenceNumberColor: dark ? "#0c0d10" : "#ffffff",
  };
}

/** Appends one classDef per known class so authors never write colours. */
export function withClassDefs(code: string, dark: boolean): string {
  const defs = Object.entries(NODE_STYLES)
    .map(([name, s]) => {
      const [fill, stroke, text] = dark ? s.dark : s.light;
      return `classDef ${name} fill:${fill},stroke:${stroke},color:${text},stroke-width:1.5px`;
    })
    .join("\n");
  const isFlow = /^\s*(?:%%.*\n\s*)*(flowchart|graph|stateDiagram)/i.test(code);
  return isFlow ? `${code}\n${defs}\n` : code;
}

export interface ParsedDiagram { code: string; title?: string; legend: string[]; shapes: string[] }

/** Reads `%% title: ...` metadata and works out which legend entries to show. */
export function parseDiagram(source: string): ParsedDiagram {
  const title = source.match(/^\s*%%\s*title:\s*(.+)$/m)?.[1]?.trim();
  const code = source.replace(/^\s*%%\s*title:.*$/m, "").trim();
  const used = new Set<string>();
  for (const m of code.matchAll(/:::\s*([a-z]+)/g)) if (m[1] in NODE_STYLES) used.add(m[1]);
  for (const m of code.matchAll(/^\s*class\s+[\w,\s-]+?\s+([a-z]+)\s*;?\s*$/gm)) if (m[1] in NODE_STYLES) used.add(m[1]);
  const legend = Object.keys(NODE_STYLES).filter((k) => used.has(k));
  const shapes: string[] = [];
  if (/^\s*(flowchart|graph)/i.test(code)) {
    if (/\w\s*\{[^{}]+\}/.test(code)) shapes.push("decision");
    if (/\(\[[^\]]+\]\)/.test(code)) shapes.push("terminator");
    if (/\[\(/.test(code)) shapes.push("database");
  }
  return { code, title, legend, shapes };
}
