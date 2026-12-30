import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Plus } from "lucide-react";
import { useNewRun } from "@/components/new-run";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/agents", label: "Agents" },
  { href: "/runs", label: "Runs" },
  { href: "/connections", label: "Connections" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { openNewRun } = useNewRun();
  const active = (h: string) => (h === "/" ? location === "/" : location.startsWith(h));

  return (
    <div className="min-h-[100dvh]">
      <header className="bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 md:px-8">
          <Link href="/" className="py-4 font-display text-3xl leading-none" data-testid="link-home">
            relay<span className="text-sidebar-primary">/</span>
          </Link>
          <nav className="order-last flex w-full gap-6 overflow-x-auto md:order-none md:w-auto">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.label.toLowerCase()}`}
                className={cn(
                  "whitespace-nowrap border-b-4 py-4 text-sm font-medium",
                  active(n.href) ? "border-sidebar-primary" : "border-transparent opacity-75 hover:opacity-100",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={() => openNewRun()}
            className="ml-auto flex items-center gap-2 bg-sidebar-primary px-4 py-2 text-sm font-bold text-sidebar-primary-foreground hover:brightness-95"
            data-testid="button-new-run-global"
          >
            <Plus className="h-4 w-4" /> New run
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-12">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 md:px-8">
        <p className="border-t-2 border-foreground pt-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground" data-testid="text-workspace-note">
          Demo workspace. Private to this browser session. No sign-in, nothing is sent to prospects.
        </p>
      </footer>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow: string; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rise mb-8 flex flex-col gap-4 border-b-2 border-foreground pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="font-display text-3xl font-bold leading-[1.05] md:text-[2.6rem]">{title}</h1>
        {children && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
