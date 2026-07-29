import type { Project, Task, TaskPriority, TaskStatus, User } from "@/types";

// ---------------------------------------------------------------------------
// This module simulates the REST API described in the technical brief
// (JWT auth, projects, tasks) using localStorage as a stand-in database and
// artificial network latency. Every function mirrors a real endpoint, so the
// call sites in the app can be pointed at a real Node.js/Express backend by
// swapping only the contents of these functions (e.g. `fetch("/api/...")`).
// ---------------------------------------------------------------------------

const DB_KEY = "taskflow.db.v1";
const SESSION_KEY = "taskflow.session.v1";
const LATENCY = 420;

const AVATAR_COLORS = [
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#a855f7",
  "#ef4444",
  "#14b8a6",
];

interface DB {
  users: (User & { password: string })[];
  projects: Project[];
  tasks: Task[];
}

function seed(): DB {
  const users: (User & { password: string })[] = [
    {
      id: "u-admin",
      name: "Ahmed Radi",
      email: "admin@taskflow.dev",
      password: "Admin123!",
      role: "admin",
      avatarColor: AVATAR_COLORS[0],
    },
    {
      id: "u-1",
      name: "Sara Youssef",
      email: "sara@taskflow.dev",
      password: "Member123!",
      role: "member",
      avatarColor: AVATAR_COLORS[1],
    },
    {
      id: "u-2",
      name: "Karim Adel",
      email: "karim@taskflow.dev",
      password: "Member123!",
      role: "member",
      avatarColor: AVATAR_COLORS[2],
    },
    {
      id: "u-3",
      name: "Nour Hassan",
      email: "nour@taskflow.dev",
      password: "Member123!",
      role: "member",
      avatarColor: AVATAR_COLORS[3],
    },
  ];

  const projects: Project[] = [
    {
      id: "p-1",
      name: "CodeCollab — Real-time Editor",
      description: "Collaborative code editor with live cursors and rooms.",
      color: "#22c55e",
      ownerId: "u-admin",
      memberIds: ["u-admin", "u-1", "u-2"],
      createdAt: daysAgo(24),
    },
    {
      id: "p-2",
      name: "Database Migration",
      description: "Move the legacy MySQL schema to PostgreSQL.",
      color: "#3b82f6",
      ownerId: "u-admin",
      memberIds: ["u-admin", "u-2"],
      createdAt: daysAgo(15),
    },
    {
      id: "p-3",
      name: "Mobile App Prototype",
      description: "Clickable prototype for the onboarding flow.",
      color: "#f59e0b",
      ownerId: "u-admin",
      memberIds: ["u-admin", "u-1", "u-3"],
      createdAt: daysAgo(6),
    },
  ];

  const tasks: Task[] = [
    mkTask("p-1", "Design real-time cursor presence", "todo", "high", "u-1"),
    mkTask("p-1", "Set up WebSocket gateway", "in_progress", "critical", "u-2"),
    mkTask("p-1", "Write CRDT conflict resolution tests", "todo", "medium", "u-1"),
    mkTask("p-1", "Ship room invite links", "done", "medium", "u-admin"),
    mkTask("p-2", "Draft new relational schema", "done", "high", "u-2"),
    mkTask("p-2", "Write migration scripts", "in_progress", "critical", "u-2"),
    mkTask("p-2", "Backfill historical records", "todo", "medium", "u-admin"),
    mkTask("p-3", "Wireframe onboarding screens", "done", "low", "u-3"),
    mkTask("p-3", "Prototype sign-up flow", "in_progress", "medium", "u-1"),
    mkTask("p-3", "Usability test with 5 users", "todo", "high", "u-3"),
  ];

  return { users, projects, tasks };
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function mkTask(
  projectId: string,
  title: string,
  status: TaskStatus,
  priority: TaskPriority,
  assigneeId: string
): Task {
  return {
    id: crypto.randomUUID(),
    projectId,
    title,
    description:
      "Auto-generated seed task. Edit or delete it to make room for real work.",
    status,
    priority,
    dueDate: daysAgo(-Math.ceil(Math.random() * 20)),
    creatorId: "u-admin",
    assigneeId,
    createdAt: daysAgo(Math.ceil(Math.random() * 10)),
  };
}

function readDB(): DB {
  if (typeof window === "undefined") return seed();
  const raw = window.localStorage.getItem(DB_KEY);
  if (!raw) {
    const fresh = seed();
    window.localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    return fresh;
  }
  try {
    return JSON.parse(raw) as DB;
  } catch {
    const fresh = seed();
    window.localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

function writeDB(db: DB) {
  window.localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function wait<T>(value: T, ms = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function toPublicUser(u: User & { password: string }): User {
  const rest: User = {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarColor: u.avatarColor,
  };
  return rest;
}

// --- Auth ---------------------------------------------------------------

export async function apiLogin(email: string, password: string) {
  const db = readDB();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (!user || user.password !== password) {
    await wait(null, 300);
    throw new ApiError("Invalid email or password.", 401);
  }
  const token = `mock.${user.id}.${Date.now()}`;
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ token, userId: user.id })
  );
  return wait({ user: toPublicUser(user), token });
}

export async function apiRegister(input: {
  name: string;
  email: string;
  password: string;
  role: "admin" | "member";
}) {
  const db = readDB();
  if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    await wait(null, 300);
    throw new ApiError("An account with this email already exists.", 409);
  }
  const user: User & { password: string } = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role,
    avatarColor: AVATAR_COLORS[db.users.length % AVATAR_COLORS.length],
  };
  db.users.push(user);
  writeDB(db);
  const token = `mock.${user.id}.${Date.now()}`;
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ token, userId: user.id })
  );
  return wait({ user: toPublicUser(user), token });
}

export function getSession(): { token: string; userId: string } | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function apiMe(): Promise<User | null> {
  const session = getSession();
  if (!session) return wait(null, 150);
  const db = readDB();
  const user = db.users.find((u) => u.id === session.userId);
  return wait(user ? toPublicUser(user) : null, 150);
}

// --- Users ----------------------------------------------------------------

export async function apiListUsers(): Promise<User[]> {
  const db = readDB();
  return wait(db.users.map(toPublicUser));
}

// --- Projects ---------------------------------------------------------------

export async function apiListProjects(userId: string): Promise<Project[]> {
  const db = readDB();
  const projects = db.projects.filter((p) => p.memberIds.includes(userId));
  return wait(projects.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
}

export async function apiGetProject(
  projectId: string,
  userId: string
): Promise<Project> {
  const db = readDB();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) throw new ApiError("Project not found.", 404);
  if (!project.memberIds.includes(userId)) {
    throw new ApiError("You don't have access to this project.", 403);
  }
  return wait(project);
}

export async function apiCreateProject(input: {
  name: string;
  description: string;
  color: string;
  ownerId: string;
}): Promise<Project> {
  const db = readDB();
  const project: Project = {
    id: crypto.randomUUID(),
    name: input.name,
    description: input.description,
    color: input.color,
    ownerId: input.ownerId,
    memberIds: [input.ownerId],
    createdAt: new Date().toISOString(),
  };
  db.projects.unshift(project);
  writeDB(db);
  return wait(project);
}

export async function apiUpdateProject(
  projectId: string,
  patch: Partial<Pick<Project, "name" | "description" | "color">>
): Promise<Project> {
  const db = readDB();
  const idx = db.projects.findIndex((p) => p.id === projectId);
  if (idx === -1) throw new ApiError("Project not found.", 404);
  db.projects[idx] = { ...db.projects[idx], ...patch };
  writeDB(db);
  return wait(db.projects[idx]);
}

export async function apiDeleteProject(projectId: string): Promise<void> {
  const db = readDB();
  db.projects = db.projects.filter((p) => p.id !== projectId);
  db.tasks = db.tasks.filter((t) => t.projectId !== projectId);
  writeDB(db);
  return wait(undefined);
}

export async function apiAddMember(
  projectId: string,
  userId: string
): Promise<Project> {
  const db = readDB();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) throw new ApiError("Project not found.", 404);
  if (!project.memberIds.includes(userId)) project.memberIds.push(userId);
  writeDB(db);
  return wait(project);
}

export async function apiRemoveMember(
  projectId: string,
  userId: string
): Promise<Project> {
  const db = readDB();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) throw new ApiError("Project not found.", 404);
  project.memberIds = project.memberIds.filter((id) => id !== userId);
  writeDB(db);
  return wait(project);
}

// --- Tasks ------------------------------------------------------------------

export interface TaskFilters {
  status?: TaskStatus | "all";
  priority?: TaskPriority | "all";
  assigneeId?: string | "all";
  search?: string;
}

export async function apiListTasks(
  projectId: string,
  filters: TaskFilters = {}
): Promise<Task[]> {
  const db = readDB();
  let tasks = db.tasks.filter((t) => t.projectId === projectId);
  if (filters.status && filters.status !== "all") {
    tasks = tasks.filter((t) => t.status === filters.status);
  }
  if (filters.priority && filters.priority !== "all") {
    tasks = tasks.filter((t) => t.priority === filters.priority);
  }
  if (filters.assigneeId && filters.assigneeId !== "all") {
    tasks = tasks.filter((t) => t.assigneeId === filters.assigneeId);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }
  return wait(tasks.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)), 320);
}

export async function apiCreateTask(input: {
  projectId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  creatorId: string;
  assigneeId: string | null;
}): Promise<Task> {
  const db = readDB();
  const task: Task = {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    title: input.title,
    description: input.description,
    status: "todo",
    priority: input.priority,
    dueDate: input.dueDate,
    creatorId: input.creatorId,
    assigneeId: input.assigneeId,
    createdAt: new Date().toISOString(),
  };
  db.tasks.unshift(task);
  writeDB(db);
  return wait(task);
}

export async function apiUpdateTask(
  taskId: string,
  patch: Partial<
    Pick<
      Task,
      | "title"
      | "description"
      | "status"
      | "priority"
      | "dueDate"
      | "assigneeId"
    >
  >
): Promise<Task> {
  const db = readDB();
  const idx = db.tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) throw new ApiError("Task not found.", 404);
  db.tasks[idx] = { ...db.tasks[idx], ...patch };
  writeDB(db);
  return wait(db.tasks[idx]);
}

export async function apiDeleteTask(taskId: string): Promise<void> {
  const db = readDB();
  db.tasks = db.tasks.filter((t) => t.id !== taskId);
  writeDB(db);
  return wait(undefined);
}
