import { HttpResponse } from 'msw'
import { db } from '@/mocks/store'
import type { User } from '@/shared/types/models'

const API = '*/api/v1'

export function api(path: string) {
  return `${API}${path}`
}

export function ok<T>(data: T, message = 'OK', status = 200) {
  return HttpResponse.json({ success: true, message, data }, { status })
}

export function fail(message: string, status = 400) {
  return HttpResponse.json({ success: false, message, data: null }, { status })
}

export function requireAuth(request: Request): User | Response {
  const user = db.userFromAuth(request.headers.get('Authorization'))
  if (!user) return fail('Invalid or expired access token', 401)
  return user
}

export function getBearer(request: Request) {
  return request.headers.get('Authorization') ?? ''
}
