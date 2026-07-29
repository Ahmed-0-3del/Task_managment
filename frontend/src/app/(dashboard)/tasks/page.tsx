"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ListChecks } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import type { Project, Task, TaskStatus } from "@/types";
import { apiListProjects, apiListTasks, apiUpdateTask } from "@/lib/mock-db";
import { AppTopbar } from "@/components/app-topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/dashboard/state-views";
import { PriorityBadge, StatusBadge } from "@/components/dashboard/badges";
import { formatDate, isOverdue } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TaskWithProject = Task & { project: Project };

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export default function MyTasksPage() {
  const { user } = useAuth();

  const [items, setItems] = React.useState<TaskWithProject[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [statusFilter, setStatusFilter] = React.useState<TaskStatus | "all">("all");

  const [loadedFor, setLoadedFor] = React.useState({ userId: user?.id, reloadKey });
  if (loadedFor.userId !== user?.id || loadedFor.reloadKey !== reloadKey) {
    setLoadedFor({ userId: user?.id, reloadKey });
    setError(null);
    setItems(null);
  }

  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const projects = await apiListProjects(user!.id);
        if (cancelled) return;
        const perProject = await Promise.all(
          projects.map(async (project) => {
            const tasks = await apiListTasks(project.id, { assigneeId: user!.id });
            return tasks.map((t) => ({ ...t, project }));
          })
        );
        if (cancelled) return;
        setItems(perProject.flat().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
      } catch {
        if (!cancelled) setError("We couldn't load your tasks.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

  async function handleStatusChange(task: TaskWithProject, status: TaskStatus) {
    const previous = items;
    setItems((prev) =>
      prev?.map((t) => (t.id === task.id ? { ...t, status } : t)) ?? prev
    );
    try {
      await apiUpdateTask(task.id, { status });
    } catch {
      setItems(previous ?? null);
      toast.error("Couldn't update the task status.");
    }
  }

  const filtered = items?.filter((t) => statusFilter === "all" || t.status === statusFilter);

  return (
    <>
      <AppTopbar title="My Tasks" />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Every task assigned to you, across every project.
          </p>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : !filtered ? (
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="Nothing assigned to you"
            description="When someone assigns you a task, it'll show up here."
          />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {filtered.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status);
              return (
                <li
                  key={task.id}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/projects/${task.project.id}`}
                      className="truncate text-sm font-medium hover:text-primary"
                    >
                      {task.title}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      <span
                        className="mr-1 inline-block size-1.5 rounded-full align-middle"
                        style={{ backgroundColor: task.project.color }}
                      />
                      {task.project.name} ·{" "}
                      <span className={cn(overdue && "font-medium text-destructive")}>
                        {formatDate(task.dueDate)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={task.priority} />
                    <Select
                      value={task.status}
                      onValueChange={(v) => handleStatusChange(task, v as TaskStatus)}
                    >
                      <SelectTrigger size="sm" className="w-[130px]">
                        <StatusBadge status={task.status} />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
