"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useUsers } from "@/context/users-context";
import { AppTopbar } from "@/components/app-topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/dashboard/avatar-stack";
import { Badge } from "@/components/ui/badge";

export default function UsersPage() {
  const { user } = useAuth();
  const { users, isLoading } = useUsers();
  const router = useRouter();

  React.useEffect(() => {
    if (user && user.role !== "admin") router.replace("/dashboard");
  }, [user, router]);

  if (!user || user.role !== "admin") {
    return (
      <>
        <AppTopbar title="Users" />
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-16 text-center">
          <ShieldAlert className="mb-3 size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Only admins can view the user directory.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <AppTopbar title="Users" />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <p className="mb-5 text-sm text-muted-foreground">
          Everyone with a TaskFlow account. Assign members to a project from
          its members panel.
        </p>

        {isLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
                <UserAvatar user={u} className="size-9 text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {u.email}
                  </p>
                </div>
                <Badge variant={u.role === "admin" ? "default" : "secondary"} className="capitalize">
                  {u.role}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
