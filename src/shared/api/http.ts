import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { tokenStorage } from './tokenStorage'
import type { ApiResponse } from '@/shared/types/api'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export const http = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) return null

  try {
    const { data } = await axios.post<
      ApiResponse<{
        accessToken: string
        refreshToken: string
        refreshTokenExpiresAt: string
      }>
    >(`${baseURL}/api/v1/auth/refresh`, { refreshToken })

    tokenStorage.setTokens(data.data.accessToken, data.data.refreshToken)
    return data.data.accessToken
  } catch {
    tokenStorage.clear()
    return null
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    if (error.response?.status !== 401 || !original || original._retry) {
      return Promise.reject(error)
    }

    // Avoid refresh loop on auth endpoints
    const url = original.url ?? ''
    if (url.includes('/auth/login') || url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    original._retry = true

    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null
    })

    const newToken = await refreshPromise
    if (!newToken) {
      window.dispatchEvent(new Event('taskflow:logout'))
      return Promise.reject(error)
    }

    original.headers.Authorization = `Bearer ${newToken}`
    return http(original)
  },
)

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) {
    const msg = (error.response?.data as { message?: string } | undefined)?.message
    if (msg) return msg
  }
  if (error instanceof Error) return error.message
  return fallback
}
