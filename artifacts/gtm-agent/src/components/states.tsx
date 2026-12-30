import type { ReactNode } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ErrorState({ title = "Could not load this", onRetry }: { title?: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-6" data-testid="state-error">
      <AlertTriangle className="h-5 w-5 text-destructive" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">The workspace API did not respond. It may still be starting.</p>
      </div>
      <Button size="sm" variant="outline" onClick={onRetry} data-testid="button-retry"><RotateCw className="h-3.5 w-3.5" /> Retry</Button>
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-card/60 px-6 py-14 text-center" data-testid="state-empty">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-full border border-border bg-muted text-muted-foreground">{icon}</div>
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function RowsSkeleton({ n = 4, h = "h-16" }: { n?: number; h?: string }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: n }).map((_, i) => <Skeleton key={i} className={`${h} w-full bg-muted`} />)}
    </div>
  );
}
