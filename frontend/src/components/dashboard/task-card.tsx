"use client";

import * as React from "react";
import { CalendarDays, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import type { Task, User } from "@/types";
import { formatDate, isOverdue } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PriorityBadge } from "@/components/dashboard/badges";
import { UserAvatar } from "@/components/dashboard/avatar-stack";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function TaskCard({
  task,
  assignee,
  canEdit,
  onEdit,
  onDelete,
  draggable,
  onDragStart,
  onDragEnd,
  isDragging,
}: {
  task: Task;
  assignee?: User;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
  draggable: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  isDragging?: boolean;
}) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group rounded-lg border border-border bg-card p-3.5 shadow-sm transition-all",
        draggable && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-40"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={canEdit ? onEdit : undefined}
          className="min-w-0 flex-1 text-left text-sm font-medium leading-snug hover:text-primary"
        >
          {task.title}
        </button>
        {canEdit && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-6 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <MoreHorizontal className="size-3.5" />
                <span className="sr-only">Task actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil /> Edit task
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 /> Delete task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PriorityBadge priority={task.priority} />
          {task.dueDate && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px]",
                overdue ? "font-medium text-destructive" : "text-muted-foreground"
              )}
            >
              <CalendarDays className="size-3" />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
        {assignee ? (
          <UserAvatar user={assignee} className="size-6 text-[9px]" />
        ) : (
          <span className="size-6 rounded-full border border-dashed border-border" />
        )}
      </div>
    </div>
  );
}
