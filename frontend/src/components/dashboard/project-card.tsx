"use client";

import Link from "next/link";
import { FolderKanban, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import type { Project, User } from "@/types";
import { Progress } from "@/components/ui/progress";
import { AvatarStack } from "@/components/dashboard/avatar-stack";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function ProjectCard({
  project,
  members,
  taskCounts,
  canManage,
  onEdit,
  onDelete,
}: {
  project: Project;
  members: User[];
  taskCounts: { total: number; done: number };
  canManage: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const progress =
    taskCounts.total === 0 ? 0 : Math.round((taskCounts.done / taskCounts.total) * 100);

  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/projects/${project.id}`} className="flex min-w-0 items-start gap-3">
          <span
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `color-mix(in oklab, ${project.color} 18%, transparent)` }}
          >
            <FolderKanban className="size-5" style={{ color: project.color }} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{project.name}</h3>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
              {project.description || "No description yet."}
            </p>
          </div>
        </Link>

        {canManage && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <MoreHorizontal className="size-4" />
                <span className="sr-only">Project actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil /> Edit project
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 /> Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <Link href={`/projects/${project.id}`} className="mt-5 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {taskCounts.done} of {taskCounts.total} tasks done
          </span>
          <span className="font-medium text-foreground">{progress}%</span>
        </div>
        <Progress value={progress} indicatorColor={project.color} />
      </Link>

      <div className="mt-5 flex items-center justify-between">
        <AvatarStack users={members} max={4} />
        <Link
          href={`/projects/${project.id}`}
          className="text-xs font-medium text-primary hover:underline"
        >
          Open board
        </Link>
      </div>
    </div>
  );
}
