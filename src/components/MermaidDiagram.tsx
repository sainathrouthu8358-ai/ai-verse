import { useEffect, useId, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";
import { NODE_STYLES, parseDiagram, themeVariables, withClassDefs } from "@/lib/diagramStyle";
import { CodeBlock } from "./CodeBlock";

let mermaidPromise: Promise<typeof import("mermaid")["default"]> | null = null;
const loadMermaid = () => (mermaidPromise ??= import("mermaid").then((m) => m.default));

const SHAPE_LABEL: Record<string, string> = {
  decision: "◇ Decision point",
  terminator: "⬭ Start / end",
  database: "⛁ Database",
};

export function MermaidDiagram({ source }: { source: string }) {
  const dark = useDarkMode();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const parsed = parseDiagram(source);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const counter = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const mermaid = await loadMermaid();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: themeVariables(dark),
          flowchart: { useMaxWidth: false, htmlLabels: true, curve: "basis", nodeSpacing: 32, rankSpacing: 38, padding: 8, wrappingWidth: 190 },
          sequence: { useMaxWidth: false, mirrorActors: false, actorMargin: 40, messageMargin: 28, wrap: true, width: 150 },
          state: { useMaxWidth: false },
        });
        const { svg } = await mermaid.render(`mmd-${uid}-${counter.current++}`, withClassDefs(parsed.code, dark));
        if (live) { setSvg(svg); setError(null); }
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Could not render diagram");
      }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed.code, dark]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !svg) return;
    const check = () => setOverflowing(el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [svg]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (error) {
    return (
      <div className="not-prose space-y-2">
        <p className="text-xs text-muted-foreground">Diagram could not be drawn; showing its source instead.</p>
        <CodeBlock code={parsed.code} language="text" />
      </div>
    );
  }

  const legendItems = parsed.legend.map((k) => ({ key: k, color: (dark ? NODE_STYLES[k].dark : NODE_STYLES[k].light), label: NODE_STYLES[k].label }));

  return (
    <figure className="diagram not-prose my-6 rounded-xl border bg-card p-3 sm:p-4" aria-label={parsed.title ?? "Diagram"}>
      <div className="mb-2 flex items-start justify-between gap-3">
        {parsed.title ? <figcaption className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{parsed.title}</figcaption> : <span />}
        {svg && (
          <button onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Expand diagram">
            <Maximize2 className="h-3.5 w-3.5" /> Expand
          </button>
        )}
      </div>

      {svg ? (
        <div ref={scrollRef} className="diagram-scroll overflow-x-auto" role="img" aria-label={parsed.title ?? "Diagram"} dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="h-40 animate-pulse rounded-lg bg-muted" aria-busy="true" />
      )}

      {overflowing && <p className="mt-2 text-center text-xs text-muted-foreground">Swipe sideways to see the whole diagram, or tap Expand.</p>}

      {(legendItems.length > 0 || parsed.shapes.length > 0) && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3 text-xs text-muted-foreground" aria-label="Legend">
          {legendItems.map((l) => (
            <li key={l.key} className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-[3px] border-[1.5px]" style={{ background: l.color[0], borderColor: l.color[1] }} aria-hidden />
              {l.label}
            </li>
          ))}
          {parsed.shapes.map((s) => <li key={s}>{SHAPE_LABEL[s]}</li>)}
        </ul>
      )}

      {open && (
        <div className="fixed inset-0 z-[65] flex flex-col bg-background/95 p-3 backdrop-blur sm:p-6" role="dialog" aria-modal="true" aria-label={parsed.title ?? "Diagram"}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">{parsed.title ?? "Diagram"}</span>
            <button onClick={() => setOpen(false)} className="rounded-md p-2 hover:bg-muted" aria-label="Close"><X className="h-5 w-5" /></button>
          </div>
          <div className="diagram-expanded flex-1 overflow-auto rounded-xl border bg-card p-4" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
    </figure>
  );
}
