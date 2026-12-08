import { http } from 'msw'
import { db } from '@/mocks/store'
import { api, fail, ok, requireAuth } from './helpers'

export const usersHandlers = [
  http.get(api('/users'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user

    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const limit = Number(url.searchParams.get('limit') ?? 10)
    const search = url.searchParams.get('search') ?? undefined
    const isActiveRaw = url.searchParams.get('is_active')
    const isActive =
      isActiveRaw === 'true' ? true : isActiveRaw === 'false' ? false : undefined

    const result = db.listUsers({ page, limit, search, isActive })
    return ok(result, 'Users fetched successfully')
  }),

  http.post(api('/users'), async ({ request }) => {
    const body = (await request.json()) as {
      name?: string
      email?: string
      password?: string
    }
    if (!body.name || !body.email || !body.password) {
      return fail('Missing required field(s): name, email, password')
    }
    const result = db.createUser({
      name: body.name.trim(),
      email: body.email.trim(),
      password: body.password,
    })
    if ('error' in result) return fail(result.error ?? 'Conflict', 409)
    return ok({ user: result.user }, 'User created successfully', 201)
  }),

  http.get(api('/users/:id'), ({ params, request }) => {
    const auth = requireAuth(request)
    if (auth instanceof Response) return auth
    const user = db.getUser(String(params.id))
    if (!user) return fail('User not found', 404)
    return ok({ user }, 'User fetched successfully')
  }),

  http.patch(api('/users/:id'), async ({ params, request }) => {
    const auth = requireAuth(request)
    if (auth instanceof Response) return auth
    const body = (await request.json()) as { name?: string; email?: string }
    const result = db.updateUser(String(params.id), body)
    if (!result) return fail('User not found', 404)
    if ('error' in result) return fail(result.error ?? 'Conflict', 409)
    return ok({ user: result.user }, 'User updated successfully')
  }),

  http.delete(api('/users/:id'), ({ params, request }) => {
    const auth = requireAuth(request)
    if (auth instanceof Response) return auth
    const user = db.deactivateUser(String(params.id))
    if (!user) return fail('User not found', 404)
    return ok({ user }, 'User deactivated successfully')
  }),
]
