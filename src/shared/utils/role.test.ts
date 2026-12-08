import { describe, expect, it } from 'vitest'
import { isAdmin, resolveRole } from './role'
import type { User } from '@/shared/types/models'

const baseUser: User = {
  id: '1',
  name: 'Test',
  email: 'test@example.com',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

describe('resolveRole', () => {
  it('uses explicit role when present', () => {
    expect(resolveRole({ ...baseUser, role: 'admin' })).toBe('admin')
    expect(resolveRole({ ...baseUser, role: 'user' })).toBe('user')
  })

  it('falls back to alice seed email as admin', () => {
    expect(resolveRole({ ...baseUser, email: 'alice@example.com' })).toBe('admin')
  })

  it('defaults other users to user', () => {
    expect(resolveRole(baseUser)).toBe('user')
    expect(isAdmin(baseUser)).toBe(false)
  })
})
