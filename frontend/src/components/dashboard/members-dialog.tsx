"use client";

import * as React from "react";
import { Loader2, UserMinus, UserPlus } from "lucide-react";

import type { Project, User } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/dashboard/avatar-stack";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MembersDialog({
  open,
  onOpenChange,
  project,
  allUsers,
  onAdd,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  allUsers: User[];
  onAdd: (userId: string) => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}) {
  const [selected, setSelected] = React.useState<string>("");
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const members = project.memberIds
    .map((id) => allUsers.find((u) => u.id === id))
    .filter((u): u is User => !!u);
  const nonMembers = allUsers.filter((u) => !project.memberIds.includes(u.id));

  async function handleAdd() {
    if (!selected) return;
    setPendingId(selected);
    try {
      await onAdd(selected);
      setSelected("");
    } finally {
      setPendingId(null);
    }
  }

  async function handleRemove(userId: string) {
    setPendingId(userId);
    try {
      await onRemove(userId);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Project members</DialogTitle>
          <DialogDescription>
            Add or remove people who can see and work on {project.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {nonMembers.length > 0 && (
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Add member
                </label>
                <Select value={selected} onValueChange={setSelected}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a person…" />
                  </SelectTrigger>
                  <SelectContent>
                    {nonMembers.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name} · {u.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                onClick={handleAdd}
                disabled={!selected || pendingId === selected}
              >
                {pendingId === selected ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <UserPlus />
                )}
                Add
              </Button>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              {members.length} member{members.length === 1 ? "" : "s"}
            </p>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-3 py-2.5">
                  <UserAvatar user={m} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {m.email}
                    </p>
                  </div>
                  {m.id === project.ownerId ? (
                    <span className="text-xs text-muted-foreground">Owner</span>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemove(m.id)}
                      disabled={pendingId === m.id}
                    >
                      {pendingId === m.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <UserMinus className="size-3.5" />
                      )}
                      <span className="sr-only">Remove {m.name}</span>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
