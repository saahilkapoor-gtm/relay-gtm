import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListTemplates, useUpdateTemplate, getListTemplatesQueryKey, type AgentTemplate } from "@workspace/api-client-react";
import { Search, Play, FileCode2, Bot, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PageHeader } from "@/components/layout";
import { useNewRun } from "@/components/new-run";
import { ErrorState, EmptyState, RowsSkeleton } from "@/components/states";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function Chips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      {["All", ...options].map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          data-testid={`chip-${label.toLowerCase()}-${o}`}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs transition-all active:scale-95",
            value === o ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/40",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export default function Agents() {
  const tpls = useListTemplates();
  const { openNewRun } = useNewRun();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [ind, setInd] = useState("All");
  const [inspect, setInspect] = useState<AgentTemplate | null>(null);

  const list = tpls.data ?? [];
  const cats = useMemo(() => [...new Set(list.map((t) => t.category))].sort(), [list]);
  const inds = useMemo(() => [...new Set(list.map((t) => t.industry))].sort(), [list]);
  const filtered = list.filter((t) => {
    const s = q.toLowerCase();
    return (cat === "All" || t.category === cat) && (ind === "All" || t.industry === ind) &&
      (!s || `${t.name} ${t.description} ${t.prompt}`.toLowerCase().includes(s));
  });

  return (
    <>
      <PageHeader eyebrow="Agent library" title="Playbooks you can read, rewrite, and rerun.">
        Each agent is a plain prompt plus a five-step plan. Open one to inspect exactly what the model is told, and change it. Edits persist for every future run.
      </PageHeader>

      <div className="rise mb-5 space-y-3 rounded-lg border border-card-border bg-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search names, descriptions, prompt text" className="pl-9" data-testid="input-search" />
        </div>
        <Chips label="Category" options={cats} value={cat} onChange={setCat} />
        <Chips label="Industry" options={inds} value={ind} onChange={setInd} />
      </div>

      {tpls.isLoading ? <RowsSkeleton n={6} h="h-40" /> : tpls.isError ? <ErrorState onRetry={() => tpls.refetch()} /> : !filtered.length ? (
        <EmptyState icon={<Bot className="h-5 w-5" />} title="No playbooks match" body="Loosen a filter or clear the search." action={<Button size="sm" variant="outline" onClick={() => { setQ(""); setCat("All"); setInd("All"); }} data-testid="button-clear-filters">Clear filters</Button>} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((t, i) => (
            <article key={t.id} className="rise group flex flex-col rounded-lg border border-card-border bg-card p-5 transition-all hover:border-foreground/30" style={{ animationDelay: `${i * 30}ms` }} data-testid={`card-template-${t.id}`}>
              <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                <span>{t.category}</span><span className="opacity-40">/</span><span>{t.industry}</span>
                {t.featured && <span className="ml-auto text-primary">Featured</span>}
              </div>
              <h3 className="mt-2 font-display text-xl font-bold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              <ol className="mt-4 grid gap-1 border-l-2 border-border pl-3 text-[12.5px]">
                {t.steps.map((s, j) => <li key={j}><span className="mr-2 font-mono text-muted-foreground">{j + 1}</span>{s}</li>)}
              </ol>
              <div className="mt-5 flex gap-2 pt-1">
                <Button size="sm" onClick={() => openNewRun({ templateId: t.id, industry: t.industry })} data-testid={`button-run-${t.id}`}><Play className="h-3.5 w-3.5" /> Run</Button>
                <Button size="sm" variant="outline" onClick={() => setInspect(t)} data-testid={`button-inspect-${t.id}`}><FileCode2 className="h-3.5 w-3.5" /> Inspect prompt</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <PromptSheet template={inspect} onClose={() => setInspect(null)} />
    </>
  );
}

function PromptSheet({ template, onClose }: { template: AgentTemplate | null; onClose: () => void }) {
  return (
    <Sheet open={!!template} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto bg-card sm:max-w-xl">
        {template && <PromptEditor key={template.id} template={template} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

function PromptEditor({ template, onClose }: { template: AgentTemplate; onClose: () => void }) {
  const [value, setValue] = useState(template.prompt);
  const update = useUpdateTemplate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const dirty = value !== template.prompt;
  const valid = value.trim().length >= 10 && value.length <= 8000;

  const save = () =>
    update.mutate(
      { id: template.id, data: { prompt: value } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListTemplatesQueryKey() });
          toast({ title: "Prompt saved", description: "Future runs of this playbook use the new prompt." });
          onClose();
        },
        onError: () => toast({ title: "Save failed", variant: "destructive" }),
      },
    );

  return (
    <>
      <SheetHeader>
        <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-primary">Prompt inspection</p>
        <SheetTitle className="font-display text-2xl">{template.name}</SheetTitle>
        <SheetDescription>This is the exact instruction text sent with your inputs. The model only sees what you supply.</SheetDescription>
      </SheetHeader>
      <div className="mt-5 space-y-2">
        <Textarea value={value} onChange={(e) => setValue(e.target.value)} rows={18} className="font-mono text-[12.5px] leading-relaxed" data-testid="input-prompt" />
        <div className="flex justify-between font-mono text-[10.5px] text-muted-foreground">
          <span>{dirty ? "Unsaved changes" : "Saved"}</span>
          <span className={cn(!valid && "text-destructive")}>{value.length.toLocaleString()} / 8,000</span>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" disabled={!dirty} onClick={() => setValue(template.prompt)} data-testid="button-revert-prompt">Revert</Button>
        <Button disabled={!dirty || !valid || update.isPending} onClick={save} data-testid="button-save-prompt">
          {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save prompt
        </Button>
      </div>
    </>
  );
}
