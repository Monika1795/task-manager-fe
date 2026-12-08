import { http } from 'msw'
import { db } from '@/mocks/store'
import { api, fail, ok, requireAuth } from './helpers'

export const projectsHandlers = [
  http.get(api('/projects'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const search = new URL(request.url).searchParams.get('search') ?? undefined
    return ok({ projects: db.listProjects(search) }, 'Projects fetched successfully')
  }),

  http.post(api('/projects'), async ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as { name?: string; description?: string | null }
    if (!body.name?.trim()) return fail('Invalid field "name"')
    const project = db.createProject(
      { name: body.name.trim(), description: body.description ?? null },
      user.id,
    )
    return ok({ project }, 'Project created successfully', 201)
  }),

  http.get(api('/projects/:id'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const project = db.getProject(String(params.id))
    if (!project) return fail('Project not found', 404)
    return ok({ project }, 'Project fetched successfully')
  }),

  http.patch(api('/projects/:id'), async ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as { name?: string; description?: string | null }
    const project = db.updateProject(String(params.id), body)
    if (!project) return fail('Project not found', 404)
    return ok({ project }, 'Project updated successfully')
  }),

  http.delete(api('/projects/:id'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const deleted = db.deleteProject(String(params.id))
    if (!deleted) return fail('Project not found', 404)
    return ok(null, 'Project deleted successfully')
  }),

  http.get(api('/projects/:id/members'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    if (!db.getProject(String(params.id))) return fail('Project not found', 404)
    const members = db.listProjectMembers(String(params.id))
    return ok({ members }, 'Project members fetched successfully')
  }),

  http.post(api('/projects/:id/members'), async ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as { user_id?: string }
    if (!body.user_id) return fail('user_id is required')
    const result = db.addProjectMember(String(params.id), body.user_id)
    if ('error' in result) {
      const message = result.error ?? 'Unable to add member'
      const status = message.includes('not found') ? 404 : 409
      return fail(message, status)
    }
    return ok({ member: result.member }, 'Member added successfully', 201)
  }),

  http.delete(api('/projects/:id/members/:userId'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const result = db.removeProjectMember(String(params.id), String(params.userId))
    if ('error' in result) {
      const message = result.error ?? 'Unable to remove member'
      const status = message.includes('not found') ? 404 : 400
      return fail(message, status)
    }
    return ok(null, 'Member removed successfully')
  }),
]
