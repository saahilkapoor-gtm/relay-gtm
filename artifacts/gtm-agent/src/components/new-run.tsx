import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateRun,
  useListTemplates,
  getListRunsQueryKey,
  getGetDashboardQueryKey,
  type RunInput,
} from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";

type Prefill = Partial<RunInput>;
const Ctx = createContext<{ openNewRun: (p?: Prefill) => void }>({ openNewRun: () => {} });
export const useNewRun = () => useContext(Ctx);

const schema = z.object({
  templateId: z.string().min(1, "Choose a playbook"),
  name: z.string().trim().min(1, "Name the run").max(120),
  product: z.string().trim().min(10, "At least 10 characters").max(5000),
  icp: z.string().trim().min(10, "At least 10 characters").max(5000),
  industry: z.string().trim().min(1, "Required").max(100),
  context: z.string().max(12000).optional(),
});
type Values = z.infer<typeof schema>;
const empty: Values = { templateId: "", name: "", product: "", icp: "", industry: "", context: "" };

export function NewRunProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState<Prefill>({});
  const openNewRun = useCallback((p?: Prefill) => {
    setPrefill(p ?? {});
    setOpen(true);
  }, []);
  return (
    <Ctx.Provider value={{ openNewRun }}>
      {children}
      <NewRunDialog open={open} onOpenChange={setOpen} prefill={prefill} />
    </Ctx.Provider>
  );
}

function NewRunDialog({ open, onOpenChange, prefill }: { open: boolean; onOpenChange: (o: boolean) => void; prefill: Prefill }) {
  const { data: templates } = useListTemplates();
  const create = useCreateRun();
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: empty });

  useEffect(() => {
    if (open) form.reset({ ...empty, ...prefill, context: prefill.context ?? "" });
  }, [open, prefill, form]);

  const templateId = form.watch("templateId");
  const tpl = templates?.find((t) => t.id === templateId);
  const ctxLen = (form.watch("context") ?? "").length;

  const onSubmit = (v: Values) => {
    const data: RunInput = { ...v, context: v.context?.trim() ? v.context : undefined };
    create.mutate(
      { data },
      {
        onSuccess: (run) => {
          qc.invalidateQueries({ queryKey: getListRunsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
          onOpenChange(false);
          setLocation(`/runs/${run.id}`);
        },
        onError: (e) => toast({ title: "Run could not start", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" }),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto border-card-border bg-card p-0">
        <div className="border-b border-border bg-[hsl(var(--sidebar))] px-6 py-5 text-[hsl(var(--sidebar-foreground))]">
          <DialogHeader>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-primary">New relay</p>
            <DialogTitle className="font-display text-2xl text-[hsl(var(--sidebar-accent-foreground))]">Brief the agent</DialogTitle>
            <DialogDescription className="text-[hsl(var(--sidebar-foreground)/0.7)]">
              The agent reasons only over what you put here. Nothing is sent, scraped, or looked up live.
            </DialogDescription>
          </DialogHeader>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField control={form.control} name="templateId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Playbook</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-testid="select-template"><SelectValue placeholder="Choose a playbook" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {templates?.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Run name</FormLabel>
                  <FormControl><Input data-testid="input-name" placeholder="Q3 mid-market carriers outbound" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            {tpl && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-border bg-muted/50 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                <span className="mr-1 uppercase tracking-wider">Steps</span>
                {tpl.steps.map((s, i) => (
                  <span key={i} className="rounded-sm bg-card px-1.5 py-0.5 text-foreground">{i + 1}. {s}</span>
                ))}
              </div>
            )}
            <FormField control={form.control} name="industry" render={({ field }) => (
              <FormItem>
                <FormLabel>Industry</FormLabel>
                <FormControl><Input data-testid="input-industry" placeholder="Commercial insurance, B2B SaaS, logistics..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="product" render={({ field }) => (
              <FormItem>
                <FormLabel>Product</FormLabel>
                <FormControl><Textarea data-testid="input-product" rows={3} placeholder="What you sell, who it helps, and the outcome it produces." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="icp" render={({ field }) => (
              <FormItem>
                <FormLabel>Ideal customer profile</FormLabel>
                <FormControl><Textarea data-testid="input-icp" rows={3} placeholder="Company size, buyer roles, triggers, disqualifiers." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="context" render={({ field }) => (
              <FormItem>
                <div className="flex items-baseline justify-between">
                  <FormLabel>Prospect or context data <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{ctxLen.toLocaleString()} / 12,000</span>
                </div>
                <FormControl><Textarea data-testid="input-context" rows={5} className="font-mono text-xs" placeholder="Paste account lists, call notes, CRM exports, job posts..." {...field} /></FormControl>
                <FormDescription className="flex items-center gap-1.5 text-xs"><ShieldCheck className="h-3.5 w-3.5" /> Stays in this demo workspace. No live prospect lookup is performed.</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} data-testid="button-cancel-run">Cancel</Button>
              <Button type="submit" disabled={create.isPending} data-testid="button-start-run" className="group">
                {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Start run
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
