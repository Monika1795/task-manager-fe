import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import type { Role } from '@/shared/types/models'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { role } = useAuth()
  if (!roles.includes(role)) return <Navigate to="/" replace />
  return <Outlet />
}
