"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import type { User } from "@/types";
import {
  apiLogin,
  apiMe,
  apiRegister,
  clearSession,
  getSession,
} from "@/lib/mock-db";

interface AuthContextValue {
  user: User | null;
  /** true while the session is being resolved on first load */
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    role: "admin" | "member";
  }) => Promise<User>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const session = getSession();
      if (!session) {
        if (!cancelled) setIsLoading(false);
        return;
      }
      const me = await apiMe();
      if (!cancelled) {
        setUser(me);
        setIsLoading(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    const { user: loggedIn } = await apiLogin(email, password);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = React.useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      role: "admin" | "member";
    }) => {
      const { user: created } = await apiRegister(input);
      setUser(created);
      return created;
    },
    []
  );

  const logout = React.useCallback(() => {
    clearSession();
    setUser(null);
    router.replace("/login");
  }, [router]);

  const value = React.useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
