import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ListTodo,
  Settings,
  SquareKanban,
  Users,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: SquareKanban },
  { label: "My Tasks", href: "/tasks", icon: ListTodo },
  { label: "Users", href: "/users", icon: Users, adminOnly: true },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
];
