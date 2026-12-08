import { http } from 'msw'
import { db } from '@/mocks/store'
import { api, fail, getBearer, ok, requireAuth } from './helpers'

export const authHandlers = [
  http.post(api('/auth/login'), async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string }
    if (!body.email || !body.password) {
      return fail('Email and password are required')
    }
    const session = db.login(body.email, body.password)
    if (!session) return fail('Invalid email or password', 401)
    return ok(session, 'Logged in successfully')
  }),

  http.post(api('/auth/refresh'), async ({ request }) => {
    const body = (await request.json()) as { refreshToken?: string }
    if (!body.refreshToken) return fail('refreshToken is required')
    const tokens = db.refresh(body.refreshToken)
    if (!tokens) return fail('Invalid or expired refresh token', 401)
    return ok(tokens, 'Tokens refreshed successfully')
  }),

  http.post(api('/auth/logout'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    db.logout(getBearer(request))
    return ok(null, 'Logged out successfully')
  }),

  http.get(api('/auth/me'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    return ok({ user }, 'Current user fetched successfully')
  }),
]
