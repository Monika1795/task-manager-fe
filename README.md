# TaskFlow

React + TypeScript frontend for the Task Manager / Project Management app.

## Stack

- Vite + React + TypeScript
- Material UI
- React Router
- Axios + TanStack Query
- React Hook Form + Zod
- MSW (mock APIs)
- Vitest + React Testing Library

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Demo logins (MSW)

| Email | Password | Role |
|-------|----------|------|
| alice@example.com | Password@123 | admin |
| bob@example.com | Password@123 | user |

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend origin (default `http://localhost:3000`) |
| `VITE_USE_MSW` | `true` = mock APIs via MSW; `false` = real backend |

With `VITE_USE_MSW=true` the app runs fully offline against in-memory handlers that mirror `/api/v1/*` contracts.

## Scripts

```bash
npm run dev        # Vite dev server
npm run build      # typecheck + production build
npm run preview    # preview production build
npm run test       # Vitest
npm run typecheck  # TypeScript only
```

## Features

1. **Home** — project/issue stats + recent items
2. **Projects** — project cards → hub with **Board** (Kanban + drag/drop), **List**, and **People**
3. **Issues** — Jira-style detail page with keys (`DEMO-2`), details sidebar, **comments**, and **attachments**
4. **My Tasks** — personal issue queue across projects
5. **Team Members** — admin-only user CRUD (matches BE `/api/v1/users`)

Comments/attachments use provisional APIs (MSW now; BE tables already exist):

- `GET/POST /api/v1/tasks/:taskId/comments`
- `DELETE /api/v1/tasks/:taskId/comments/:commentId`
- `GET/POST /api/v1/tasks/:taskId/attachments`
- `DELETE /api/v1/tasks/:taskId/attachments/:attachmentId`

## Architecture

```text
src/
  app/         # theme, layout, router, providers
  features/    # auth, home, projects, tasks, members
  shared/      # axios client, UI primitives, types
  mocks/       # MSW handlers + in-memory store
```

UI → TanStack Query hooks/pages → feature `*.api.ts` → Axios → MSW or real BE.

To point at the real backend later:

1. Set `VITE_USE_MSW=false`
2. Ensure BE routes exist for projects/tasks/dashboard (users + auth already exist)
3. Keep payload shapes aligned with `features/*/api/*.ts`

## Notes

- Backend users table currently has no `role` column. MSW includes `role`; for real BE, Alice (`alice@example.com`) is treated as admin until BE adds roles.
- User delete is a soft deactivate (`is_active: false`), matching the backend.
