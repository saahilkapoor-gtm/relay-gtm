import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutGrid, Bot, History, Plug, Plus, Lock, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNewRun } from "@/components/new-run";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/runs", label: "Runs", icon: History },
  { href: "/connections", label: "Connections", icon: Plug },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <rect width="32" height="32" rx="7" fill="hsl(var(--primary))" />
      <path d="M8 22 L14 10 L18 18 L24 10" stroke="hsl(38 50% 97%)" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="10" r="2" fill="hsl(38 50% 97%)" />
    </svg>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { openNewRun } = useNewRun();
  const [mobile, setMobile] = useState(false);
  const active = (h: string) => (h === "/" ? location === "/" : location.startsWith(h));

  const nav = (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onClick={() => setMobile(false)}
          data-testid={`link-nav-${n.label.toLowerCase()}`}
          className={cn(
            "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
            active(n.href)
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
          )}
        >
          <span className={cn("absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r bg-primary transition-transform origin-left", active(n.href) ? "scale-x-100" : "scale-x-0")} />
          <n.icon className="h-4 w-4" />
          {n.label}
        </Link>
      ))}
    </nav>
  );

  const side = (
    <div className="flex h-full flex-col gap-6 bg-sidebar p-4">
      <Link href="/" className="flex items-center gap-2.5 px-1 pt-1" data-testid="link-home">
        <Mark />
        <div>
          <div className="font-display text-lg font-bold leading-none text-sidebar-accent-foreground">Relay</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-sidebar-foreground/50">GTM agent desk</div>
        </div>
      </Link>
      <Button onClick={() => { setMobile(false); openNewRun(); }} className="w-full justify-start gap-2" data-testid="button-new-run-global">
        <Plus className="h-4 w-4" /> New run
        <kbd className="ml-auto rounded bg-primary-foreground/15 px-1.5 font-mono text-[10px]">N</kbd>
      </Button>
      {nav}
      <div className="mt-auto rounded-md border border-sidebar-border bg-sidebar-accent/50 p-3 text-[11.5px] leading-relaxed text-sidebar-foreground/70" data-testid="text-workspace-note">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sidebar-accent-foreground">
          <Lock className="h-3 w-3" /> Demo workspace
        </div>
        Private to this browser session. No accounts, no sign-in, nothing is sent to prospects.
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh]">
      <aside className="sticky top-0 hidden h-[100dvh] w-60 shrink-0 md:block">{side}</aside>
      {mobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setMobile(false)} />
          <div className="absolute inset-y-0 left-0 w-64 rise">{side}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:hidden">
          <Button size="icon" variant="ghost" onClick={() => setMobile((m) => !m)} data-testid="button-menu">
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <span className="font-display text-lg font-bold">Relay</span>
          <Button size="sm" className="ml-auto" onClick={() => openNewRun()} data-testid="button-new-run-mobile"><Plus className="h-4 w-4" /> Run</Button>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow: string; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rise mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="font-display text-3xl font-bold leading-[1.05] md:text-[2.6rem]">{title}</h1>
        {children && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
