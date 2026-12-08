import { Avatar, Tooltip } from '@mui/material'
import type { User } from '@/shared/types/models'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const COLORS = ['#4F46E5', '#0F766E', '#B45309', '#BE123C', '#1D4ED8', '#7C3AED']

function colorFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) hash = (hash + id.charCodeAt(i) * (i + 1)) % COLORS.length
  return COLORS[hash]
}

interface UserAvatarProps {
  user?: Pick<User, 'id' | 'name'> | null
  size?: number
  /** Skip tooltip wrapper (needed inside AvatarGroup). */
  bare?: boolean
}

export function UserAvatar({ user, size = 28, bare = false }: UserAvatarProps) {
  const avatar = !user ? (
    <Avatar sx={{ width: size, height: size, fontSize: size * 0.4, bgcolor: '#CBD5E1' }}>
      ?
    </Avatar>
  ) : (
    <Avatar
      alt={user.name}
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        bgcolor: colorFor(user.id),
      }}
    >
      {initials(user.name)}
    </Avatar>
  )

  if (bare || !user) return avatar
  return <Tooltip title={user.name}>{avatar}</Tooltip>
}
