# TaskFlow — Frontend

A responsive, dark/light-mode team task board built with **Next.js (App Router)**,
**TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**-style components — implementing
the frontend scope of the *Full Stack Node.js Technical Assessment* brief (auth,
projects, tasks, filtering, role-based access).

This is the **frontend only**. It ships with a mock API layer
(`src/lib/mock-db.ts`) that mirrors a real REST backend 1:1 (same function
signatures, status codes via `ApiError`, artificial network latency) using
`localStorage` as a stand-in database. Point the same call sites at a real
Node.js/Express (or NestJS) API by swapping the internals of that one file —
no component changes required.

## Stack

- **Framework:** Next.js 16 (App Router, TypeScript, `next/font`)
- **Styling:** Tailwind CSS v4, CSS custom properties for full dark/light theming
- **Components:** shadcn/ui primitives (Radix UI under the hood) — Button, Dialog,
  Sheet, Select, Dropdown Menu, Tabs, Avatar, Badge, Skeleton, Sonner (toasts), etc.
- **Theming:** `next-themes`, system-aware with a manual toggle
- **State:** React Context for auth + user directory; local component state elsewhere
  (no external state library needed for this scope)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll land on `/login`.

### Demo accounts (seeded on first load)

| Role   | Email               | Password     |
|--------|----------------------|--------------|
| Admin  | admin@taskflow.dev   | Admin123!    |
| Member | sara@taskflow.dev    | Member123!   |
| Member | karim@taskflow.dev   | Member123!   |
| Member | nour@taskflow.dev    | Member123!   |

The login screen has one-click buttons to fill these in. Registering a new
account works too — pick "Admin" or "Member" on the sign-up form.

> Data lives in `localStorage` under `taskflow.db.v1`. Clear your browser's
> local storage (or open an incognito window) to reset back to the seed data.

## Feature coverage

**Auth**
- Register / log in, client-side validated forms, password hashing is
  simulated server-side (mock layer) the same way a real bcrypt-backed API
  would be called from the client — never storing plaintext beyond the mock.
- Route guards redirect signed-out users to `/login` and signed-in users away
  from the auth pages.
- Two roles: **Admin** and **Member**.

**Projects**
- Create / view / update / delete projects.
- Admins (or the project owner) can add/remove members from a project.
- Only projects a user belongs to are shown to them.

**Tasks**
- Create / view / update / delete tasks inside a project.
- Fields: title, description, status, priority, due date, creator, assignee.
- Statuses: To Do, In Progress, Done — presented as a drag-and-drop Kanban
  board (native HTML5 DnD, no extra dependency) with a status dropdown
  fallback on the "My Tasks" list view for touch devices.
- Filter by status, priority, assignee, and free-text search.
- Non-members can't open a project's board or mutate its tasks.

**Frontend UX**
- Loading states: skeleton placeholders on every data view.
- Empty states: contextual illustration + copy + a next action.
- Error states: retry affordance on failed loads, inline form errors.
- Fully responsive: collapsible sheet-based sidebar under `lg`, wrapping
  Kanban columns with horizontal scroll on small screens.
- Dark and light mode, matching the accent/green palette from the provided
  Figma references, toggleable from the topbar or Settings.

## Project structure

```
src/
  app/
    (auth)/login, (auth)/register        — branded auth screens
    (dashboard)/dashboard                — overview / stats
    (dashboard)/projects                 — project grid
    (dashboard)/projects/[id]            — Kanban board for one project
    (dashboard)/tasks                    — "My Tasks" across all projects
    (dashboard)/users                    — admin-only user directory
    (dashboard)/settings                 — profile + appearance + logout
  components/
    ui/                                  — shadcn primitives
    dashboard/                           — feature components (cards, dialogs, board)
  context/                               — auth-context, users-context
  lib/                                   — mock-db.ts (API layer), format.ts, utils.ts
  types/                                 — shared TypeScript types
```

## Wiring up a real backend

Everything in `src/lib/mock-db.ts` maps directly onto REST endpoints implied
by the brief, e.g.:

```ts
apiLogin(email, password)      → POST /api/auth/login
apiRegister(input)             → POST /api/auth/register
apiListProjects(userId)        → GET  /api/projects
apiCreateTask(input)           → POST /api/projects/:id/tasks
apiUpdateTask(id, patch)       → PATCH /api/tasks/:id
```

Replace the bodies of these functions with `fetch("/api/...")` calls (keeping
the same argument/return shapes and throwing `ApiError` on non-2xx responses)
and every page/component keeps working unchanged.

## Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run start    # run the production build
npm run lint     # eslint
```
