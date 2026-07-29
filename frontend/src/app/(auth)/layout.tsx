import Link from "next/link";
import { CheckCircle2, KanbanSquare, ShieldCheck, Users2 } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";

const highlights = [
  {
    icon: KanbanSquare,
    title: "Board, not busywork",
    description: "Drag tasks across To Do, In Progress, and Done in seconds.",
  },
  {
    icon: Users2,
    title: "Built for teams",
    description: "Assign owners, add members, and see who's carrying what.",
  },
  {
    icon: ShieldCheck,
    title: "Access that makes sense",
    description: "Admins manage membership; members see only their projects.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar px-10 py-10 text-sidebar-foreground lg:flex xl:px-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, color-mix(in oklab, var(--sidebar-primary) 22%, transparent), transparent 45%), radial-gradient(circle at 85% 85%, color-mix(in oklab, var(--sidebar-primary) 16%, transparent), transparent 50%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(color-mix(in_oklab,var(--sidebar-border)_60%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_oklab,var(--sidebar-border)_60%,transparent)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_80%_60%_at_20%_20%,black,transparent)]"
        />

        <Link href="/" className="relative z-10 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <KanbanSquare className="size-5" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            TaskFlow
          </span>
        </Link>

        <div className="relative z-10 max-w-md space-y-8">
          <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight text-balance">
            One board for every project your team ships.
          </h1>
          <div className="space-y-5">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-primary">
                  <item.icon className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-sidebar-foreground">
                    {item.title}
                  </p>
                  <p className="text-sm text-sidebar-foreground/60">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-sidebar-foreground/50">
          <CheckCircle2 className="size-3.5" />
          <span>Seeded with demo Admin &amp; Member accounts</span>
        </div>
      </div>

      <div className="relative flex flex-col px-6 py-8 sm:px-12 sm:py-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Link
            href="/"
            className="flex items-center gap-2 lg:hidden"
            aria-label="TaskFlow home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <KanbanSquare className="size-4" strokeWidth={2.5} />
            </span>
            <span className="text-base font-semibold tracking-tight">
              TaskFlow
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
