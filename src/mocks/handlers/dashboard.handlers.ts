import { http } from 'msw'
import { db } from '@/mocks/store'
import { api, ok, requireAuth } from './helpers'

export const dashboardHandlers = [
  http.get(api('/dashboard/summary'), ({ request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    return ok(db.dashboardSummary(), 'Dashboard summary fetched successfully')
  }),
]
