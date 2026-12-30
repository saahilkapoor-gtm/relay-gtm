import { useState } from "react";
import { useListConnections, type Connection } from "@workspace/api-client-react";
import { Plug, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/layout";
import { ErrorState, EmptyState, RowsSkeleton } from "@/components/states";

export default function Connections() {
  const conns = useListConnections();
  const [open, setOpen] = useState<Connection | null>(null);
  const groups = (conns.data ?? []).reduce<Record<string, Connection[]>>((acc, c) => {
    (acc[c.category] ??= []).push(c);
    return acc;
  }, {});

  return (
    <>
      <PageHeader eyebrow="Connections" title="Nothing is connected. Here is how to change that.">
        Relay does not pull from or push to any sales tool today. Runs use only what you paste in. Each card below explains how to have Replit Agent wire up that provider.
      </PageHeader>
      {conns.isLoading ? <RowsSkeleton n={6} h="h-24" /> : conns.isError ? <ErrorState onRetry={() => conns.refetch()} /> : !conns.data?.length ? (
        <EmptyState icon={<Plug className="h-5 w-5" />} title="No providers listed" body="The catalog is empty." />
      ) : (
        <div className="space-y-8">
          {Object.entries(groups).map(([cat, items]) => (
            <section key={cat} className="rise">
              <h2 className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">{cat}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((c) => (
                  <div key={c.id} className="flex flex-col rounded-lg border border-card-border bg-card p-4" data-testid={`card-connection-${c.id}`}>
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-md border border-border bg-muted font-display text-sm font-bold">{c.name.slice(0, 2)}</div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{c.name}</div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground" data-testid={`status-connection-${c.id}`}>
                          <span className="h-1.5 w-1.5 rounded-full border border-muted-foreground" /> {c.status}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 flex-1 text-[13px] text-muted-foreground">{c.description}</p>
                    <Button size="sm" variant="outline" className="mt-4 w-full" onClick={() => setOpen(c)} data-testid={`button-setup-${c.id}`}>Setup instructions</Button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <SetupDialog conn={open} onClose={() => setOpen(null)} />
    </>
  );
}

function SetupDialog({ conn, onClose }: { conn: Connection | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const ask = conn ? `Connect ${conn.name} to Relay so GTM runs can use it as a data source.` : "";
  return (
    <Dialog open={!!conn} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-card sm:max-w-lg">
        {conn && (
          <>
            <DialogHeader>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-primary">Not connected</p>
              <DialogTitle className="font-display text-2xl">Set up {conn.name}</DialogTitle>
              <DialogDescription>This workspace cannot connect providers on its own. Setup happens by asking Replit Agent.</DialogDescription>
            </DialogHeader>
            <div className="whitespace-pre-wrap rounded-md border border-border bg-muted/50 p-4 text-sm leading-relaxed" data-testid="text-setup-instructions">{conn.setupInstructions}</div>
            <div>
              <p className="mb-1.5 text-xs text-muted-foreground">Suggested request for Replit Agent</p>
              <div className="flex items-center gap-2 rounded-md border border-dashed border-border p-2 pl-3 font-mono text-xs">
                <span className="flex-1">{ask}</span>
                <Button size="icon" variant="ghost" className="h-7 w-7" data-testid="button-copy-request" onClick={async () => { await navigator.clipboard.writeText(ask).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
