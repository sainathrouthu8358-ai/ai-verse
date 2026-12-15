import { ArrowDown, ArrowRight } from "lucide-react";

/**
 * Renders a flow diagram from simple text, written in markdown as a ```flow block:
 *   title: How a request flows
 *   User -> Your server -> LLM API -> Response
 * Each line is a row; steps in a row are separated by "->".
 */
export function Diagram({ source }: { source: string }) {
  const lines = source.split("\n").map((l) => l.trim()).filter(Boolean);
  const title = lines.find((l) => l.toLowerCase().startsWith("title:"))?.slice(6).trim();
  const rows = lines.filter((l) => !l.toLowerCase().startsWith("title:")).map((l) => l.split("->").map((s) => s.trim()));

  return (
    <figure className="rounded-xl border bg-muted/50 p-4 sm:p-5" role="group" aria-label={title ?? "Diagram"}>
      {title && <figcaption className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</figcaption>}
      <div className="space-y-3">
        {rows.map((row, r) => (
          <div key={r} className="flex flex-wrap items-center gap-2">
            {row.map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="rounded-lg border bg-card px-3 py-2 text-sm font-medium shadow-card">{step}</span>
                {i < row.length - 1 && (
                  <>
                    <ArrowRight className="hidden h-4 w-4 text-muted-foreground sm:block" aria-hidden />
                    <ArrowDown className="h-4 w-4 text-muted-foreground sm:hidden" aria-hidden />
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}
