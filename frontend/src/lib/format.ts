import type { TaskPriority, TaskStatus } from "@/types";

export const STATUS_META: Record<
  TaskStatus,
  { label: string; dot: string; badgeClass: string }
> = {
  todo: {
    label: "To Do",
    dot: "bg-[var(--status-todo)]",
    badgeClass: "bg-muted text-muted-foreground",
  },
  in_progress: {
    label: "In Progress",
    dot: "bg-[var(--status-progress)]",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--status-progress)_16%,transparent)] text-[var(--status-progress)]",
  },
  done: {
    label: "Done",
    dot: "bg-[var(--status-done)]",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--status-done)_16%,transparent)] text-[var(--status-done)]",
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: "Low",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--priority-low)_16%,transparent)] text-[var(--priority-low)]",
  },
  medium: {
    label: "Medium",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--priority-medium)_16%,transparent)] text-[var(--priority-medium)]",
  },
  high: {
    label: "High",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--priority-high)_16%,transparent)] text-[var(--priority-high)]",
  },
  critical: {
    label: "Critical",
    badgeClass:
      "bg-[color-mix(in_oklab,var(--priority-critical)_16%,transparent)] text-[var(--priority-critical)]",
  },
};

export function formatDate(iso: string | null): string {
  if (!iso) return "No due date";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function isOverdue(iso: string | null, status: TaskStatus): boolean {
  if (!iso || status === "done") return false;
  return new Date(iso).getTime() < Date.now();
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}
