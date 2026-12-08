import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { DashboardSummary } from '@/shared/types/models'

export async function getDashboardSummary() {
  const { data } = await http.get<ApiResponse<DashboardSummary>>(
    '/api/v1/dashboard/summary',
  )
  return data.data
}
