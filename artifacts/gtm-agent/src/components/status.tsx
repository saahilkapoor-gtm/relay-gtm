import { cn } from "@/lib/utils";

const MAP: Record<string, { label: string; cls: string; dot: string }> = {
  running: { label: "Running", cls: "bg-primary/10 text-primary border-primary/30", dot: "bg-primary" },
  completed: { label: "Completed", cls: "bg-accent text-accent-foreground border-accent-foreground/20", dot: "bg-[hsl(var(--chart-2))]" },
  failed: { label: "Failed", cls: "bg-destructive/10 text-destructive border-destructive/30", dot: "bg-destructive" },
  pending: { label: "Queued", cls: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground/50" },
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const m = MAP[status] ?? MAP.pending;
  return (
    <span
      data-testid={`status-${status}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider",
        m.cls,
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status === "running" && <span className={cn("absolute inset-0 rounded-full pulse-dot", m.dot)} />}
        <span className={cn("relative h-1.5 w-1.5 rounded-full", m.dot)} />
      </span>
      {m.label}
    </span>
  );
}

export function SampleTag() {
  return (
    <span className="inline-flex items-center rounded-sm border border-dashed border-[hsl(var(--chart-4))] bg-[hsl(var(--chart-4)/0.12)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[hsl(32_70%_30%)]">
      Sample
    </span>
  );
}
