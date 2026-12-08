import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { Pagination, User } from '@/shared/types/models'

export interface ListUsersParams {
  page?: number
  limit?: number
  search?: string
  is_active?: boolean
}

export async function listUsers(params: ListUsersParams = {}) {
  const { data } = await http.get<
    ApiResponse<{ users: User[]; pagination: Pagination }>
  >('/api/v1/users', { params })
  return data.data
}

export async function createUser(payload: {
  name: string
  email: string
  password: string
}) {
  const { data } = await http.post<ApiResponse<{ user: User }>>('/api/v1/users', payload)
  return data.data.user
}

export async function updateUser(
  id: string,
  payload: { name?: string; email?: string },
) {
  const { data } = await http.patch<ApiResponse<{ user: User }>>(
    `/api/v1/users/${id}`,
    payload,
  )
  return data.data.user
}

export async function deactivateUser(id: string) {
  const { data } = await http.delete<ApiResponse<{ user: User }>>(`/api/v1/users/${id}`)
  return data.data.user
}
