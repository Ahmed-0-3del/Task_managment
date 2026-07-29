"use client";

import * as React from "react";
import { Bell, Menu, Search } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarContent } from "@/components/sidebar-content";
import { Button } from "@/components/ui/button";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function AppTopbar({ title }: { title?: string }) {
  const { user } = useAuth();
  const [open, setOpen] = React.useState(false);
  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3.5 backdrop-blur sm:px-6">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 lg:hidden">
            <Menu className="size-4.5" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0">
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="min-w-0 flex-1">
        {title ? (
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {title}
          </h1>
        ) : (
          <h1 className="truncate text-lg font-semibold tracking-tight">
            <span className="text-primary">{greeting()}</span>
            {firstName ? `, ${firstName}` : ""}
          </h1>
        )}
      </div>

      <div className="relative hidden w-full max-w-xs sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search…" className="pl-9" />
      </div>

      <Button variant="outline" size="icon" className="relative shrink-0">
        <Bell className="size-4.5" />
        <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
        <span className="sr-only">Notifications</span>
      </Button>

      <ThemeToggle className="shrink-0" />
    </header>
  );
}
