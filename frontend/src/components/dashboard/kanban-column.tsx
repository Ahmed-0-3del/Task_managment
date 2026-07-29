"use client";

import * as React from "react";

import type { Task, TaskStatus, User } from "@/types";
import { STATUS_META } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TaskCard } from "@/components/dashboard/task-card";

export function KanbanColumn({
  status,
  tasks,
  getAssignee,
  canEdit,
  onEditTask,
  onDeleteTask,
  draggingTaskId,
  onDragStartTask,
  onDragEndTask,
  onDropTask,
}: {
  status: TaskStatus;
  tasks: Task[];
  getAssignee: (id: string | null) => User | undefined;
  canEdit: boolean;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  draggingTaskId: string | null;
  onDragStartTask: (task: Task) => void;
  onDragEndTask: () => void;
  onDropTask: (status: TaskStatus) => void;
}) {
  const [isOver, setIsOver] = React.useState(false);
  const meta = STATUS_META[status];

  return (
    <div
      onDragOver={(e) => {
        if (!draggingTaskId) return;
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        onDropTask(status);
      }}
      className={cn(
        "flex w-[280px] shrink-0 flex-col rounded-xl border border-border bg-muted/30 transition-colors sm:w-[300px]",
        isOver && "border-primary/50 bg-primary/5"
      )}
    >
      <div className="flex items-center gap-2 px-3.5 py-3">
        <span className={cn("size-2 rounded-full", meta.dot)} />
        <h3 className="text-sm font-semibold">{meta.label}</h3>
        <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-3 pb-3 pt-0.5">
        {tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
            No tasks
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              assignee={getAssignee(task.assigneeId)}
              canEdit={canEdit}
              onEdit={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task)}
              draggable={canEdit}
              isDragging={draggingTaskId === task.id}
              onDragStart={() => onDragStartTask(task)}
              onDragEnd={onDragEndTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
