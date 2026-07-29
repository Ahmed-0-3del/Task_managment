"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  KanbanSquare,
  PlusCircle,
  Settings2,
  Users,
} from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/context/auth-context";
import { useUsers } from "@/context/users-context";
import type { Project, Task, TaskStatus } from "@/types";
import {
  ApiError,
  apiAddMember,
  apiCreateTask,
  apiDeleteProject,
  apiDeleteTask,
  apiGetProject,
  apiListTasks,
  apiRemoveMember,
  apiUpdateProject,
  apiUpdateTask,
  type TaskFilters,
} from "@/lib/mock-db";
import { AppTopbar } from "@/components/app-topbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/dashboard/state-views";
import { AvatarStack } from "@/components/dashboard/avatar-stack";
import { KanbanColumn } from "@/components/dashboard/kanban-column";
import { TaskFiltersBar } from "@/components/dashboard/task-filters-bar";
import { TaskFormDialog, type TaskFormValues } from "@/components/dashboard/task-form-dialog";
import { MembersDialog } from "@/components/dashboard/members-dialog";
import { ProjectFormDialog } from "@/components/dashboard/project-form-dialog";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";

const COLUMNS: TaskStatus[] = ["todo", "in_progress", "done"];
const EMPTY_FILTERS: TaskFilters = {
  status: "all",
  priority: "all",
  assigneeId: "all",
  search: "",
};

export default function ProjectBoardPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { users, getUser } = useUsers();

  const [project, setProject] = React.useState<Project | null>(null);
  const [tasks, setTasks] = React.useState<Task[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [filters, setFilters] = React.useState<TaskFilters>(EMPTY_FILTERS);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = React.useState<Task | null>(null);
  const [isDeletingTask, setIsDeletingTask] = React.useState(false);

  const [membersOpen, setMembersOpen] = React.useState(false);
  const [projectFormOpen, setProjectFormOpen] = React.useState(false);
  const [deletingProject, setDeletingProject] = React.useState(false);

  const [draggingTask, setDraggingTask] = React.useState<Task | null>(null);

  const [loadedFor, setLoadedFor] = React.useState({ id, userId: user?.id, reloadKey });
  if (loadedFor.id !== id || loadedFor.userId !== user?.id || loadedFor.reloadKey !== reloadKey) {
    setLoadedFor({ id, userId: user?.id, reloadKey });
    setError(null);
    setProject(null);
  }

  // Load project once
  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;

    apiGetProject(id, user.id)
      .then((p) => {
        if (!cancelled) setProject(p);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "We couldn't load this project."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, user, reloadKey]);

  // Load tasks, refetch whenever filters change (debounced for search)
  React.useEffect(() => {
    if (!project) return;
    let cancelled = false;
    const handle = setTimeout(
      () => {
        apiListTasks(project.id, filters).then((list) => {
          if (!cancelled) setTasks(list);
        });
      },
      filters.search ? 250 : 0
    );

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [project, filters, reloadKey]);

  const members = React.useMemo(
    () =>
      project
        ? project.memberIds
            .map((mid) => getUser(mid))
            .filter((u): u is NonNullable<typeof u> => !!u)
        : [],
    [project, getUser]
  );

  const canManageProject = !!(
    user && project && (user.role === "admin" || project.ownerId === user.id)
  );
  const canEditTasks = !!(user && project && project.memberIds.includes(user.id));

  function openCreateTask() {
    setEditingTask(null);
    setTaskDialogOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setTaskDialogOpen(true);
  }

  async function handleTaskSubmit(values: TaskFormValues) {
    if (!project || !user) return;
    if (editingTask) {
      const updated = await apiUpdateTask(editingTask.id, {
        title: values.title,
        description: values.description,
        priority: values.priority,
        dueDate: values.dueDate || null,
        assigneeId: values.assigneeId,
      });
      setTasks((prev) => prev?.map((t) => (t.id === updated.id ? updated : t)) ?? prev);
      toast.success("Task updated");
    } else {
      const created = await apiCreateTask({
        projectId: project.id,
        title: values.title,
        description: values.description,
        priority: values.priority,
        dueDate: values.dueDate || null,
        creatorId: user.id,
        assigneeId: values.assigneeId,
      });
      setTasks((prev) => (prev ? [created, ...prev] : [created]));
      toast.success("Task created");
    }
  }

  async function handleDeleteTask() {
    if (!deletingTask) return;
    setIsDeletingTask(true);
    try {
      await apiDeleteTask(deletingTask.id);
      setTasks((prev) => prev?.filter((t) => t.id !== deletingTask.id) ?? prev);
      toast.success("Task deleted");
      setDeletingTask(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't delete task.");
    } finally {
      setIsDeletingTask(false);
    }
  }

  async function handleDropTask(status: TaskStatus) {
    if (!draggingTask || draggingTask.status === status) {
      setDraggingTask(null);
      return;
    }
    const taskId = draggingTask.id;
    const previous = tasks;
    setTasks((prev) => prev?.map((t) => (t.id === taskId ? { ...t, status } : t)) ?? prev);
    setDraggingTask(null);
    try {
      await apiUpdateTask(taskId, { status });
    } catch {
      setTasks(previous ?? null);
      toast.error("Couldn't move the task. Please try again.");
    }
  }

  async function handleAddMember(userId: string) {
    if (!project) return;
    const updated = await apiAddMember(project.id, userId);
    setProject(updated);
  }

  async function handleRemoveMember(userId: string) {
    if (!project) return;
    const updated = await apiRemoveMember(project.id, userId);
    setProject(updated);
  }

  async function handleProjectSubmit(values: {
    name: string;
    description: string;
    color: string;
  }) {
    if (!project) return;
    const updated = await apiUpdateProject(project.id, values);
    setProject(updated);
    toast.success("Project updated");
  }

  async function handleDeleteProject() {
    if (!project) return;
    setDeletingProject(true);
    try {
      await apiDeleteProject(project.id);
      toast.success("Project deleted");
      router.replace("/projects");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't delete project.");
      setDeletingProject(false);
    }
  }

  if (error) {
    return (
      <>
        <AppTopbar title="Project" />
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <AppTopbar title="Project" />
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
          <Skeleton className="h-9 w-64" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-96 w-[300px] shrink-0 rounded-xl" />
            ))}
          </div>
        </div>
      </>
    );
  }

  const tasksByStatus = (status: TaskStatus) =>
    (tasks ?? []).filter((t) => t.status === status);

  return (
    <>
      <AppTopbar title={project.name} />
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <Link
          href="/projects"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> All projects
        </Link>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `color-mix(in oklab, ${project.color} 18%, transparent)`,
              }}
            >
              <KanbanSquare className="size-5.5" style={{ color: project.color }} />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{project.name}</h1>
              <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                {project.description || "No description yet."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMembersOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
            >
              <AvatarStack users={members} max={4} />
              <Users className="size-3.5 text-muted-foreground" />
            </button>
            {canManageProject && (
              <Button variant="outline" size="icon" onClick={() => setProjectFormOpen(true)}>
                <Settings2 className="size-4" />
                <span className="sr-only">Project settings</span>
              </Button>
            )}
            {canEditTasks && (
              <Button onClick={openCreateTask}>
                <PlusCircle /> Add task
              </Button>
            )}
          </div>
        </div>

        <div className="mb-5">
          <TaskFiltersBar filters={filters} onChange={setFilters} members={members} />
        </div>

        {!tasks ? (
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-96 w-[300px] shrink-0 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {COLUMNS.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={tasksByStatus(status)}
                getAssignee={getUser}
                canEdit={canEditTasks}
                onEditTask={openEditTask}
                onDeleteTask={setDeletingTask}
                draggingTaskId={draggingTask?.id ?? null}
                onDragStartTask={setDraggingTask}
                onDragEndTask={() => setDraggingTask(null)}
                onDropTask={handleDropTask}
              />
            ))}
          </div>
        )}

        {canManageProject && (
          <div className="mt-10">
            <button
              type="button"
              onClick={() => setDeletingProject(true)}
              className="text-xs font-medium text-destructive/80 hover:text-destructive hover:underline"
            >
              Delete this project
            </button>
          </div>
        )}
      </div>

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        task={editingTask}
        members={members}
        onSubmit={handleTaskSubmit}
      />

      <ConfirmDialog
        open={!!deletingTask}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete this task?"
        description={`"${deletingTask?.title}" will be permanently deleted.`}
        isLoading={isDeletingTask}
        onConfirm={handleDeleteTask}
      />

      <MembersDialog
        open={membersOpen}
        onOpenChange={setMembersOpen}
        project={project}
        allUsers={users}
        onAdd={handleAddMember}
        onRemove={handleRemoveMember}
      />

      <ProjectFormDialog
        open={projectFormOpen}
        onOpenChange={setProjectFormOpen}
        project={project}
        onSubmit={handleProjectSubmit}
      />

      <ConfirmDialog
        open={deletingProject}
        onOpenChange={setDeletingProject}
        title="Delete this project?"
        description={`"${project.name}" and all of its tasks will be permanently deleted. This can't be undone.`}
        onConfirm={handleDeleteProject}
      />
    </>
  );
}
