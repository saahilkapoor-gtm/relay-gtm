import { Link } from "wouter";
import type { AgentRun } from "@workspace/api-client-react";
import { StatusPill, SampleTag } from "@/components/status";
import { relTime } from "@/lib/relay";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function StepTicks({ run }: { run: AgentRun }) {
  return (
    <div className="flex gap-0.5">
      {run.steps.map((s) => (
        <span
          key={s.index}
          title={`${s.index + 1}. ${s.name}: ${s.status}`}
          className={cn(
            "h-3 w-1.5 rounded-[1px]",
            s.status === "completed" && "bg-[hsl(var(--chart-2))]",
            s.status === "running" && "bg-primary pulse-dot",
            s.status === "failed" && "bg-destructive",
            s.status === "pending" && "bg-border",
          )}
        />
      ))}
    </div>
  );
}

export function RunRow({ run, trailing }: { run: AgentRun; trailing?: ReactNode }) {
  const done = run.steps.filter((s) => s.status === "completed").length;
  return (
    <div className="group flex items-center gap-3 border-b border-border px-4 py-3 last:border-0 transition-colors hover:bg-muted/40" data-testid={`row-run-${run.id}`}>
      <Link href={`/runs/${run.id}`} className="flex min-w-0 flex-1 items-center gap-4" data-testid={`link-run-${run.id}`}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium group-hover:text-primary transition-colors">{run.name}</span>
            {run.isSample && <SampleTag />}
          </div>
          <div className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
            {run.templateName} <span className="opacity-50">/</span> {run.industry} <span className="opacity-50">/</span> {relTime(run.createdAt)}
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <StepTicks run={run} />
          <span className="w-8 font-mono text-[11px] text-muted-foreground">{done}/{run.steps.length}</span>
        </div>
        <StatusPill status={run.status} />
      </Link>
      {trailing}
    </div>
  );
}
