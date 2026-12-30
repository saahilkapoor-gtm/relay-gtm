import { Link } from "wouter";
import { useGetDashboard, useListRuns, useListTemplates } from "@workspace/api-client-react";
import { ArrowUpRight, Plus, History, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout";
import { useNewRun } from "@/components/new-run";
import { RunRow } from "@/components/run-row";
import { ErrorState, EmptyState, RowsSkeleton } from "@/components/states";

export default function Overview() {
  const dash = useGetDashboard();
  const runs = useListRuns();
  const tpls = useListTemplates();
  const { openNewRun } = useNewRun();
  const d = dash.data;

  const stats = d
    ? [
        { k: "Runs saved", v: d.totalRuns, note: "in this browser workspace" },
        { k: "Completed", v: d.completedRuns, note: "all five steps finished" },
        { k: "Running now", v: d.runningRuns, note: "polling live", live: d.runningRuns > 0 },
        { k: "Steps generated", v: d.generatedSteps, note: "readable deliverables" },
        { k: "Playbooks", v: d.templateCount, note: "editable prompts" },
        { k: "Tools connected", v: d.connectedTools, note: "none wired yet", href: "/connections" },
      ]
    : [];

  const featured = (tpls.data ?? []).filter((t) => t.featured).slice(0, 4);
  const playbooks = featured.length ? featured : (tpls.data ?? []).slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={<>Hand off the research.<br /><span className="text-primary">Keep the judgment.</span></>}
        actions={<Button onClick={() => openNewRun()} data-testid="button-new-run-hero"><Plus className="h-4 w-4" /> New run</Button>}
      >
        Relay runs prompt playbooks against the product, ICP, and prospect data you supply, step by visible step. Every number below is a real count from this workspace.
      </PageHeader>

      {dash.isError ? (
        <ErrorState title="Workspace totals unavailable" onRetry={() => dash.refetch()} />
      ) : (
        <div className="rise grid grid-cols-2 overflow-hidden rounded-lg border border-card-border bg-card md:grid-cols-6" style={{ animationDelay: "60ms" }}>
          {dash.isLoading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="border-border p-4 [&:not(:last-child)]:border-r"><Skeleton className="h-16 bg-muted" /></div>)
            : stats.map((s, i) => {
                const inner = (
                  <>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{s.k}</div>
                    <div className="mt-2 flex items-center gap-2 font-display text-4xl font-bold tabular-nums" data-testid={`stat-${i}`}>
                      {s.v}
                      {s.live && <span className="h-2 w-2 rounded-full bg-primary pulse-dot" />}
                    </div>
                    <div className="mt-1 text-[11.5px] text-muted-foreground">{s.note}</div>
                  </>
                );
                const cls = "block border-b border-r border-border p-4 transition-colors md:border-b-0 [&:nth-child(6)]:border-r-0";
                return s.href ? (
                  <Link key={s.k} href={s.href} className={`${cls} hover:bg-muted/50`}>{inner}</Link>
                ) : (
                  <div key={s.k} className={cls}>{inner}</div>
                );
              })}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section className="rise" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold">Recent runs</h2>
            <Link href="/runs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary" data-testid="link-all-runs">All runs <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>
          {runs.isLoading ? <RowsSkeleton /> : runs.isError ? <ErrorState onRetry={() => runs.refetch()} /> : !runs.data?.length ? (
            <EmptyState icon={<History className="h-5 w-5" />} title="No runs yet" body="Pick a playbook, brief the agent, and watch each step resolve." action={<Button size="sm" onClick={() => openNewRun()}>Start first run</Button>} />
          ) : (
            <div className="overflow-hidden rounded-lg border border-card-border bg-card">
              {runs.data.slice(0, 6).map((r) => <RunRow key={r.id} run={r} />)}
            </div>
          )}
        </section>

        <section className="rise" style={{ animationDelay: "180ms" }}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold">Discover playbooks</h2>
            <Link href="/agents" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary" data-testid="link-all-agents">Library <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>
          {tpls.isLoading ? <RowsSkeleton n={4} h="h-24" /> : tpls.isError ? <ErrorState onRetry={() => tpls.refetch()} /> : (
            <div className="space-y-2">
              {playbooks.map((t, i) => (
                <div key={t.id} className="group relative overflow-hidden rounded-lg border border-card-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_6px_20px_-12px_hsl(var(--primary)/0.5)]" data-testid={`card-playbook-${t.id}`}>
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-[11px] text-primary">0{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{t.name}</div>
                      <p className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">{t.description}</p>
                      <div className="mt-2 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">{t.category} / {t.industry}</div>
                    </div>
                    <Button size="sm" variant="outline" className="opacity-80 group-hover:opacity-100" onClick={() => openNewRun({ templateId: t.id, industry: t.industry })} data-testid={`button-use-${t.id}`}>
                      <Sparkles className="h-3.5 w-3.5" /> Use
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
