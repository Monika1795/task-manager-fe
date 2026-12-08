import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  type LoginPayload,
} from '@/features/auth/api/auth.api'
import { tokenStorage } from '@/shared/api/tokenStorage'
import type { Role, User } from '@/shared/types/models'
import { resolveRole } from '@/shared/utils/role'

interface AuthContextValue {
  user: User | null
  role: Role
  isAuthenticated: boolean
  isBootstrapping: boolean
  login: (payload: LoginPayload) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  const bootstrap = useCallback(async () => {
    const token = tokenStorage.getAccessToken()
    if (!token) {
      setUser(null)
      setIsBootstrapping(false)
      return
    }
    try {
      const me = await getCurrentUserRequest()
      setUser(me)
    } catch {
      tokenStorage.clear()
      setUser(null)
    } finally {
      setIsBootstrapping(false)
    }
  }, [])

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  useEffect(() => {
    const onLogout = () => {
      tokenStorage.clear()
      setUser(null)
      queryClient.clear()
    }
    window.addEventListener('taskflow:logout', onLogout)
    return () => window.removeEventListener('taskflow:logout', onLogout)
  }, [queryClient])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const data = await loginRequest(payload)
      tokenStorage.setTokens(data.accessToken, data.refreshToken)
      setUser(data.user)
      queryClient.clear()
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // still clear local session
    } finally {
      tokenStorage.clear()
      setUser(null)
      queryClient.clear()
    }
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: resolveRole(user),
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      logout,
      setUser,
    }),
    [user, isBootstrapping, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
