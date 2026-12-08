import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { User } from '@/shared/types/models'

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginData {
  user: User
  accessToken: string
  refreshToken: string
  refreshTokenExpiresAt: string
}

export async function loginRequest(payload: LoginPayload) {
  const { data } = await http.post<ApiResponse<LoginData>>('/api/v1/auth/login', payload)
  return data.data
}

export async function logoutRequest() {
  const { data } = await http.post<ApiResponse<null>>('/api/v1/auth/logout')
  return data
}

export async function getCurrentUserRequest() {
  const { data } = await http.get<ApiResponse<{ user: User }>>('/api/v1/auth/me')
  return data.data.user
}
