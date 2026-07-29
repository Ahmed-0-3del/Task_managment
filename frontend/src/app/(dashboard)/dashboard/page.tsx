"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  FolderKanban,
  ListChecks,
  PlusCircle,
  TimerReset,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useUsers } from "@/context/users-context";
import { apiListProjects, apiListTasks } from "@/lib/mock-db";
import type { Project, Task } from "@/types";
import { formatDate, isOverdue } from "@/lib/format";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge, PriorityBadge } from "@/components/dashboard/badges";
import { AvatarStack } from "@/components/dashboard/avatar-stack";
import { EmptyState, ErrorState } from "@/components/dashboard/state-views";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user } = useAuth();
  const { getUser } = useUsers();

  const [projects, setProjects] = React.useState<Project[] | null>(null);
  const [tasks, setTasks] = React.useState<Task[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  // Clear stale data whenever the user or reload key changes, computed
  // during render rather than as a synchronous setState in the effect.
  const [loadedFor, setLoadedFor] = React.useState({ userId: user?.id, reloadKey });
  if (loadedFor.userId !== user?.id || loadedFor.reloadKey !== reloadKey) {
    setLoadedFor({ userId: user?.id, reloadKey });
    setError(null);
    setProjects(null);
    setTasks(null);
  }

  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const ownProjects = await apiListProjects(user!.id);
        if (cancelled) return;
        setProjects(ownProjects);
        const taskLists = await Promise.all(
          ownProjects.map((p) => apiListTasks(p.id))
        );
        if (cancelled) return;
        setTasks(taskLists.flat());
      } catch {
        if (!cancelled) setError("We couldn't load your workspace summary.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

  if (error) {
    return <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />;
  }

  const isLoading = !projects || !tasks;

  const counts = tasks
    ? {
        total: tasks.length,
        todo: tasks.filter((t) => t.status === "todo").length,
        inProgress: tasks.filter((t) => t.status === "in_progress").length,
        done: tasks.filter((t) => t.status === "done").length,
      }
    : { total: 0, todo: 0, inProgress: 0, done: 0 };

  const recentTasks = tasks
    ? [...tasks]
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 5)
    : [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[104px] rounded-xl" />
          ))
        ) : (
          <>
            <StatCard
              icon={ListChecks}
              label="Total tasks"
              value={counts.total}
              accentClass="bg-primary/10 text-primary"
            />
            <StatCard
              icon={Circle}
              label="To do"
              value={counts.todo}
              accentClass="bg-[color-mix(in_oklab,var(--status-todo)_16%,transparent)] text-[var(--status-todo)]"
            />
            <StatCard
              icon={TimerReset}
              label="In progress"
              value={counts.inProgress}
              accentClass="bg-[color-mix(in_oklab,var(--status-progress)_16%,transparent)] text-[var(--status-progress)]"
            />
            <StatCard
              icon={CheckCircle2}
              label="Done"
              value={counts.done}
              accentClass="bg-[color-mix(in_oklab,var(--status-done)_16%,transparent)] text-[var(--status-done)]"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Recent tasks</h2>
            <Link
              href="/tasks"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ListChecks}
                title="No tasks yet"
                description="Create a project and add your first task to see it here."
                action={
                  <Button asChild size="sm">
                    <Link href="/projects">
                      <PlusCircle /> New project
                    </Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentTasks.map((task) => {
                const assignee = getUser(task.assigneeId);
                const project = projects?.find((p) => p.id === task.projectId);
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <li key={task.id}>
                    <Link
                      href={`/projects/${task.projectId}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-accent/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {task.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {project?.name ?? "Unknown project"} ·{" "}
                          <span className={overdue ? "text-destructive" : undefined}>
                            {formatDate(task.dueDate)}
                          </span>
                        </p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                      {assignee && (
                        <AvatarStack users={[assignee]} max={1} />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Your projects</h2>
            <Link
              href="/projects"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : projects && projects.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={FolderKanban}
                title="No projects yet"
                description="Spin up a project to start assigning tasks to your team."
                action={
                  <Button asChild size="sm">
                    <Link href="/projects">
                      <PlusCircle /> New project
                    </Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {projects!.slice(0, 6).map((project) => {
                const members = project.memberIds
                  .map((id) => getUser(id))
                  .filter((u): u is NonNullable<typeof u> => !!u);
                return (
                  <li key={project.id}>
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-accent/50"
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {project.name}
                      </span>
                      <AvatarStack users={members} max={3} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
