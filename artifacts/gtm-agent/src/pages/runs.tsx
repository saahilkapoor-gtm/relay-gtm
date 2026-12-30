import { useState } from "react";
import { useListRuns } from "@workspace/api-client-react";
import { Plus, Trash2, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout";
import { useNewRun } from "@/components/new-run";
import { RunRow } from "@/components/run-row";
import { DeleteRunConfirm } from "@/components/delete-run";
import { ErrorState, EmptyState, RowsSkeleton } from "@/components/states";
import { cn } from "@/lib/utils";

const FILTERS = ["all", "running", "completed", "failed"] as const;

export default function Runs() {
  const runs = useListRuns();
  const { openNewRun } = useNewRun();
  const [f, setF] = useState<(typeof FILTERS)[number]>("all");
  const list = (runs.data ?? []).filter((r) => f === "all" || r.status === f);

  return (
    <>
      <PageHeader eyebrow="Saved runs" title="Every run, kept on the record." actions={<Button onClick={() => openNewRun()} data-testid="button-new-run-runs"><Plus className="h-4 w-4" /> New run</Button>}>
        Open a run to read, copy, or export its outputs. Samples are marked and exist only to show the format.
      </PageHeader>
      <div className="mb-3 flex gap-1 rounded-md border border-border bg-card p-1 w-fit">
        {FILTERS.map((x) => {
          const n = x === "all" ? runs.data?.length : runs.data?.filter((r) => r.status === x).length;
          return (
            <button key={x} onClick={() => setF(x)} data-testid={`filter-${x}`}
              className={cn("rounded px-3 py-1 text-xs capitalize transition-colors", f === x ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
              {x} <span className="ml-1 font-mono opacity-60">{n ?? 0}</span>
            </button>
          );
        })}
      </div>
      {runs.isLoading ? <RowsSkeleton n={6} /> : runs.isError ? <ErrorState onRetry={() => runs.refetch()} /> : !list.length ? (
        <EmptyState icon={<History className="h-5 w-5" />} title={f === "all" ? "No saved runs" : `No ${f} runs`} body="Runs you start appear here with their live status." action={<Button size="sm" onClick={() => openNewRun()}>New run</Button>} />
      ) : (
        <div className="rise overflow-hidden rounded-lg border border-card-border bg-card">
          {list.map((r) => (
            <RunRow key={r.id} run={r} trailing={
              <DeleteRunConfirm id={r.id} name={r.name}>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" data-testid={`button-delete-${r.id}`} aria-label="Delete run">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </DeleteRunConfirm>
            } />
          ))}
        </div>
      )}
    </>
  );
}
