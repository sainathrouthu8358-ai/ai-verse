import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types";

const styles: Record<Difficulty, string> = {
  beginner: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/20",
  intermediate: "bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20",
  advanced: "bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-rose-500/20",
};

export const difficultyLabel: Record<Difficulty, string> = {
  beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced",
};

export function DifficultyBadge({ level, className }: { level: Difficulty; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset whitespace-nowrap", styles[level], className)}>
      {difficultyLabel[level]}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">{children}</kbd>
  );
}

export function IconButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", className)}
    />
  );
}

export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const valid = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!valid.length) return <>{text}</>;
  const re = new RegExp(`(${valid.join("|")})`, "ig");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded bg-primary/20 px-0.5 text-inherit">{part}</mark> : part,
      )}
    </>
  );
}
