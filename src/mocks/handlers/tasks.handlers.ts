import { http } from 'msw'
import { db } from '@/mocks/store'
import type { TaskPriority, TaskStatus } from '@/shared/types/models'
import { api, fail, ok, requireAuth } from './helpers'

export const tasksHandlers = [
  http.get(api('/tasks'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const url = new URL(request.url)
    const tasks = db.listTasks({
      search: url.searchParams.get('search') ?? undefined,
      status: (url.searchParams.get('status') as TaskStatus | null) ?? undefined,
      priority: (url.searchParams.get('priority') as TaskPriority | null) ?? undefined,
      projectId: url.searchParams.get('project_id') ?? undefined,
      assigneeId: url.searchParams.get('assignee_id') ?? undefined,
    })
    return ok({ tasks }, 'Tasks fetched successfully')
  }),

  http.post(api('/tasks'), async ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as {
      title?: string
      description?: string | null
      project_id?: string
      assignee_id?: string | null
      status?: TaskStatus
      priority?: TaskPriority
      due_date?: string | null
    }
    if (!body.title?.trim() || !body.project_id) {
      return fail('title and project_id are required')
    }
    const result = db.createTask(
      {
        title: body.title.trim(),
        description: body.description ?? null,
        project_id: body.project_id,
        assignee_id: body.assignee_id ?? null,
        status: body.status,
        priority: body.priority,
        due_date: body.due_date ?? null,
      },
      user.id,
    )
    if ('error' in result) return fail(result.error ?? 'Not found', 404)
    return ok({ task: result.task }, 'Task created successfully', 201)
  }),

  http.get(api('/tasks/:id'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const task = db.getTask(String(params.id))
    if (!task) return fail('Task not found', 404)
    return ok({ task }, 'Task fetched successfully')
  }),

  http.patch(api('/tasks/:id'), async ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as Record<string, unknown>
    const task = db.updateTask(String(params.id), body)
    if (!task) return fail('Task not found', 404)
    return ok({ task }, 'Task updated successfully')
  }),

  http.delete(api('/tasks/:id'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const deleted = db.deleteTask(String(params.id))
    if (!deleted) return fail('Task not found', 404)
    return ok(null, 'Task deleted successfully')
  }),
]
