"use client";

import * as React from "react";

import type { User } from "@/types";
import { apiListUsers } from "@/lib/mock-db";
import { useAuth } from "@/context/auth-context";

interface UsersContextValue {
  users: User[];
  isLoading: boolean;
  getUser: (id: string | null) => User | undefined;
}

const UsersContext = React.createContext<UsersContextValue | null>(null);

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [users, setUsers] = React.useState<User[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Whenever the signed-in user changes (login/logout), mark the directory
  // as loading again. Adjusting this during render (rather than as a
  // synchronous setState at the top of the effect) avoids an extra pass.
  const [loadedForUser, setLoadedForUser] = React.useState(user);
  if (user !== loadedForUser) {
    setLoadedForUser(user);
    if (user) setIsLoading(true);
  }

  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;
    apiListUsers().then((list) => {
      if (!cancelled) {
        setUsers(list);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const getUser = React.useCallback(
    (id: string | null) => (id ? users.find((u) => u.id === id) : undefined),
    [users]
  );

  const value = React.useMemo(
    () => ({ users, isLoading, getUser }),
    [users, isLoading, getUser]
  );

  return (
    <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
  );
}

export function useUsers() {
  const ctx = React.useContext(UsersContext);
  if (!ctx) throw new Error("useUsers must be used within a UsersProvider");
  return ctx;
}
