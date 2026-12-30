import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useGetRun, getGetRunQueryKey, getListRunsQueryKey, getGetDashboardQueryKey, type RunStep } from "@workspace/api-client-react";
import { ArrowLeft, Check, Copy, Download, RotateCw, Trash2, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill, SampleTag } from "@/components/status";
import { DeleteRunConfirm } from "@/components/delete-run";
import { useNewRun } from "@/components/new-run";
import { ErrorState } from "@/components/states";
import { useToast } from "@/hooks/use-toast";
import { runToMarkdown, downloadText, slug } from "@/lib/relay";
import { cn } from "@/lib/utils";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
    } catch {
      toast({ title: "Clipboard blocked", description: "Your browser denied clipboard access.", variant: "destructive" });
    }
  };
  return { copied, copy };
}

export default function RunDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const run = useGetRun(id, { query: { queryKey: getGetRunQueryKey(id), enabled: !!id, refetchInterval: (q) => (q.state.data?.status === "running" ? 2000 : false) } });
  const [, setLocation] = useLocation();
  const { openNewRun } = useNewRun();
  const qc = useQueryClient();
  const { copied, copy } = useCopy();
  const r = run.data;

  const prevStatus = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (prevStatus.current === "running" && r && r.status !== "running") {
      qc.invalidateQueries({ queryKey: getListRunsQueryKey() });
      qc.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
    }
    prevStatus.current = r?.status;
  }, [r, qc]);

  if (run.isLoading) {
    return <div className="space-y-4"><Skeleton className="h-28 bg-muted" /><Skeleton className="h-64 bg-muted" /><Skeleton className="h-64 bg-muted" /></div>;
  }
  if (run.isError || !r) {
    return (
      <div className="space-y-4">
        <Link href="/runs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Runs</Link>
        <ErrorState title="This run could not be loaded. It may have been deleted." onRetry={() => run.refetch()} />
      </div>
    );
  }

  const done = r.steps.filter((s) => s.status === "completed").length;
  const pct = r.steps.length ? (done / r.steps.length) * 100 : 0;
  const allOutputs = r.steps.filter((s) => s.output).map((s) => `## ${s.index + 1}. ${s.name}\n\n${s.output}`).join("\n\n");
  const rerun = () => openNewRun({ templateId: r.templateId, name: `${r.name} (rerun)`, product: r.product, icp: r.icp, industry: r.industry, context: r.context });

  return (
    <div>
      <Link href="/runs" className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back-runs"><ArrowLeft className="h-4 w-4" /> Runs</Link>

      <header className="rise relative overflow-hidden rounded-lg border border-card-border bg-card">
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={r.status} />
            {r.isSample && <SampleTag />}
            <span className="font-mono text-[11px] text-muted-foreground">{r.templateName} / {r.industry} / {new Date(r.createdAt).toLocaleString()}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-4xl" data-testid="text-run-name">{r.name}</h1>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={!allOutputs} onClick={() => copy("all", allOutputs)} data-testid="button-copy-all">
              {copied === "all" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy all
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadText(`${slug(r.name)}.md`, runToMarkdown(r))} data-testid="button-export">
              <Download className="h-3.5 w-3.5" /> Export markdown
            </Button>
            <Button size="sm" variant={r.status === "failed" ? "default" : "outline"} disabled={r.status === "running"} onClick={rerun} data-testid="button-rerun">
              <RotateCw className="h-3.5 w-3.5" /> Rerun with these inputs
            </Button>
            <DeleteRunConfirm id={r.id} name={r.name} onDeleted={() => setLocation("/runs")}>
              <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive" data-testid="button-delete-run"><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
            </DeleteRunConfirm>
          </div>
        </div>
        <div className="relative h-1 w-full bg-muted">
          <div className="h-full bg-primary transition-[width] duration-700" style={{ width: `${pct}%` }} />
          {r.status === "running" && <div className="sweep absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />}
        </div>
      </header>

      {r.isSample && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-dashed border-[hsl(var(--chart-4))] bg-[hsl(var(--chart-4)/0.08)] px-4 py-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" /> Sample run, included to show output format. Companies and details in it are illustrative, not researched.
        </div>
      )}
      {r.status === "failed" && (
        <div className="mt-4 flex flex-wrap items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm" data-testid="text-run-error">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="flex-1"><span className="font-medium">Run failed.</span> {r.error || "The agent stopped before finishing."}</div>
          <Button size="sm" onClick={rerun}>Rerun</Button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">Execution / {done} of {r.steps.length}</p>
          <ol className="relative space-y-0">
            {r.steps.map((s, i) => (
              <li key={s.index} className="relative flex gap-3 pb-5 last:pb-0">
                {i < r.steps.length - 1 && <span className={cn("absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-px", s.status === "completed" ? "bg-[hsl(var(--chart-2))]" : "bg-border")} />}
                <StepNode status={s.status} n={i + 1} />
                <a href={`#step-${s.index}`} className="pt-0.5 text-sm hover:text-primary">
                  <div className={cn(s.status === "pending" && "text-muted-foreground")}>{s.name}</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{s.status}</div>
                </a>
              </li>
            ))}
          </ol>
          <details className="mt-6 rounded-md border border-border bg-card p-3 text-xs">
            <summary className="cursor-pointer font-mono uppercase tracking-wider text-muted-foreground">Inputs supplied</summary>
            <dl className="mt-3 space-y-3">
              <div><dt className="font-medium">Product</dt><dd className="whitespace-pre-wrap text-muted-foreground">{r.product}</dd></div>
              <div><dt className="font-medium">ICP</dt><dd className="whitespace-pre-wrap text-muted-foreground">{r.icp}</dd></div>
              <div><dt className="font-medium">Context</dt><dd className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-muted-foreground">{r.context || "None supplied"}</dd></div>
            </dl>
          </details>
        </aside>

        <div className="space-y-4">
          {r.steps.map((s) => <StepCard key={s.index} step={s} copied={copied === `s${s.index}`} onCopy={() => copy(`s${s.index}`, s.output)} />)}
          <p className="pt-2 text-center font-mono text-[10.5px] text-muted-foreground">Generated only from the inputs above. No live lookup was performed. Verify facts before any outreach.</p>
        </div>
      </div>
    </div>
  );
}

function StepNode({ status, n }: { status: string; n: number }) {
  return (
    <span className={cn(
      "relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-[10.5px] transition-colors",
      status === "completed" && "border-[hsl(var(--chart-2))] bg-[hsl(var(--chart-2))] text-background",
      status === "running" && "border-primary bg-card text-primary",
      status === "failed" && "border-destructive bg-destructive text-background",
      status === "pending" && "border-border bg-card text-muted-foreground",
    )}>
      {status === "running" && <span className="absolute inset-0 rounded-full border border-primary pulse-dot" />}
      {status === "completed" ? <Check className="h-3 w-3" /> : n}
    </span>
  );
}

function StepCard({ step, copied, onCopy }: { step: RunStep; copied: boolean; onCopy: () => void }) {
  return (
    <section id={`step-${step.index}`} className={cn("scroll-mt-6 rounded-lg border bg-card transition-colors", step.status === "running" ? "border-primary/50" : "border-card-border")} data-testid={`card-step-${step.index}`}>
      <div className="flex items-center gap-3 border-b border-border px-5 py-3">
        <span className="font-mono text-[11px] text-primary">STEP {String(step.index + 1).padStart(2, "0")}</span>
        <h3 className="font-display text-lg font-bold">{step.name}</h3>
        <div className="ml-auto flex items-center gap-2">
          <StatusPill status={step.status} />
          {step.output && (
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onCopy} aria-label="Copy step output" data-testid={`button-copy-step-${step.index}`}>
              {copied ? <Check className="h-3.5 w-3.5 text-[hsl(var(--chart-2))]" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
          )}
        </div>
      </div>
      <div className="px-5 py-4">
        {step.output ? (
          <div className="whitespace-pre-wrap text-[14px] leading-[1.7]" data-testid={`text-step-output-${step.index}`}>{step.output}</div>
        ) : step.status === "running" ? (
          <div className="space-y-2"><Skeleton className="h-3 w-11/12 bg-muted" /><Skeleton className="h-3 w-4/5 bg-muted" /><Skeleton className="h-3 w-2/3 bg-muted" /></div>
        ) : (
          <p className="font-mono text-xs text-muted-foreground">{step.status === "failed" ? "No output produced." : "Waiting for earlier steps."}</p>
        )}
      </div>
    </section>
  );
}
