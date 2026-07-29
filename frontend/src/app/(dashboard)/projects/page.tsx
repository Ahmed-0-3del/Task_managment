"use client";

import * as React from "react";
import { FolderPlus, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { useUsers } from "@/context/users-context";
import type { Project, Task } from "@/types";
import {
  ApiError,
  apiCreateProject,
  apiDeleteProject,
  apiListProjects,
  apiListTasks,
  apiUpdateProject,
} from "@/lib/mock-db";
import { AppTopbar } from "@/components/app-topbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/dashboard/state-views";
import { ProjectCard } from "@/components/dashboard/project-card";
import { ProjectFormDialog } from "@/components/dashboard/project-form-dialog";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";

export default function ProjectsPage() {
  const { user } = useAuth();
  const { getUser } = useUsers();

  const [projects, setProjects] = React.useState<Project[] | null>(null);
  const [tasksByProject, setTasksByProject] = React.useState<Record<string, Task[]>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [loadedFor, setLoadedFor] = React.useState({ userId: user?.id, reloadKey });
  if (loadedFor.userId !== user?.id || loadedFor.reloadKey !== reloadKey) {
    setLoadedFor({ userId: user?.id, reloadKey });
    setError(null);
    setProjects(null);
  }

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = React.useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const list = await apiListProjects(user!.id);
        if (cancelled) return;
        setProjects(list);
        const entries = await Promise.all(
          list.map(async (p) => [p.id, await apiListTasks(p.id)] as const)
        );
        if (cancelled) return;
        setTasksByProject(Object.fromEntries(entries));
      } catch {
        if (!cancelled) setError("We couldn't load your projects.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

  function openCreate() {
    setEditingProject(null);
    setFormOpen(true);
  }

  function openEdit(project: Project) {
    setEditingProject(project);
    setFormOpen(true);
  }

  async function handleSubmit(values: { name: string; description: string; color: string }) {
    if (!user) return;
    if (editingProject) {
      const updated = await apiUpdateProject(editingProject.id, values);
      setProjects((prev) =>
        prev ? prev.map((p) => (p.id === updated.id ? updated : p)) : prev
      );
      toast.success("Project updated");
    } else {
      const created = await apiCreateProject({ ...values, ownerId: user.id });
      setProjects((prev) => (prev ? [created, ...prev] : [created]));
      setTasksByProject((prev) => ({ ...prev, [created.id]: [] }));
      toast.success("Project created");
    }
  }

  async function handleDelete() {
    if (!deletingProject) return;
    setIsDeleting(true);
    try {
      await apiDeleteProject(deletingProject.id);
      setProjects((prev) => prev?.filter((p) => p.id !== deletingProject.id) ?? prev);
      toast.success("Project deleted");
      setDeletingProject(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't delete project.");
    } finally {
      setIsDeleting(false);
    }
  }

  const isLoading = !projects;

  return (
    <>
      <AppTopbar title="Projects" />
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Loading…" : `${projects.length} project${projects.length === 1 ? "" : "s"}`}
          </p>
          <Button onClick={openCreate}>
            <PlusCircle /> New project
          </Button>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[190px] rounded-xl" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderPlus}
            title="No projects yet"
            description="Create your first project to start organizing tasks with your team."
            action={
              <Button size="sm" onClick={openCreate}>
                <PlusCircle /> New project
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const members = project.memberIds
                .map((id) => getUser(id))
                .filter((u): u is NonNullable<typeof u> => !!u);
              const tasks = tasksByProject[project.id] ?? [];
              const canManage = user?.role === "admin" || project.ownerId === user?.id;
              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  members={members}
                  taskCounts={{
                    total: tasks.length,
                    done: tasks.filter((t) => t.status === "done").length,
                  }}
                  canManage={!!canManage}
                  onEdit={() => openEdit(project)}
                  onDelete={() => setDeletingProject(project)}
                />
              );
            })}
          </div>
        )}
      </div>

      <ProjectFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deletingProject}
        onOpenChange={(open) => !open && setDeletingProject(null)}
        title="Delete this project?"
        description={`"${deletingProject?.name}" and all of its tasks will be permanently deleted. This can't be undone.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
