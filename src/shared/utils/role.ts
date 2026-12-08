import type { Role, User } from '@/shared/types/models'

/** Resolve role until BE ships a role column. */
export function resolveRole(user: User | null | undefined): Role {
  if (!user) return 'user'
  if (user.role === 'admin' || user.role === 'user') return user.role
  // Seed owner used as admin in local/demo environments
  if (user.email === 'alice@example.com') return 'admin'
  return 'user'
}

export function isAdmin(user: User | null | undefined): boolean {
  return resolveRole(user) === 'admin'
}
