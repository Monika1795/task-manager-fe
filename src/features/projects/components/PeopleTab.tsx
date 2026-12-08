import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import {
  addProjectMember,
  listProjectMembers,
  removeProjectMember,
} from '@/features/projects/api/projects.api'
import { listUsers } from '@/features/members/api/members.api'
import { getErrorMessage } from '@/shared/api/http'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { LoadingState } from '@/shared/components/LoadingState'
import { UserAvatar } from '@/shared/components/UserAvatar'
import type { Project } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'

interface PeopleTabProps {
  project: Project
}

export function PeopleTab({ project }: PeopleTabProps) {
  const queryClient = useQueryClient()
  const [selectedUserId, setSelectedUserId] = useState('')
  const [removeUserId, setRemoveUserId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const membersQuery = useQuery({
    queryKey: ['projects', project.id, 'members'],
    queryFn: () => listProjectMembers(project.id),
  })

  const usersQuery = useQuery({
    queryKey: ['users', 'all-active'],
    queryFn: () => listUsers({ page: 1, limit: 100, is_active: true }),
  })

  const memberUserIds = useMemo(
    () => new Set((membersQuery.data ?? []).map((m) => m.user_id)),
    [membersQuery.data],
  )

  const availableUsers = useMemo(
    () => (usersQuery.data?.users ?? []).filter((u) => !memberUserIds.has(u.id)),
    [usersQuery.data, memberUserIds],
  )

  const usersById = useMemo(
    () => new Map((usersQuery.data?.users ?? []).map((u) => [u.id, u])),
    [usersQuery.data],
  )

  const addMutation = useMutation({
    mutationFn: (userId: string) => addProjectMember(project.id, userId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects', project.id, 'members'] })
      setSelectedUserId('')
      setActionError(null)
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  })

  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeProjectMember(project.id, userId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects', project.id, 'members'] })
      setRemoveUserId(null)
      setActionError(null)
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  })

  if (membersQuery.isLoading || usersQuery.isLoading) return <LoadingState />

  return (
    <>
      <Typography variant="h6" sx={{ mb: 2 }}>
        People
      </Typography>

      {actionError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      ) : null}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel id="add-member-label">Add existing member</InputLabel>
          <Select
            labelId="add-member-label"
            label="Add existing member"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            {availableUsers.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.name} ({user.email})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="contained"
          disabled={!selectedUserId || addMutation.isPending}
          onClick={() => addMutation.mutate(selectedUserId)}
        >
          Add member
        </Button>
      </Stack>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Member</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Joined</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(membersQuery.data ?? []).map((member) => {
            const user = usersById.get(member.user_id)
            const isOwner = member.user_id === project.owner_id
            return (
              <TableRow key={member.id}>
                <TableCell>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <UserAvatar user={user} />
                    <Typography variant="body2">{user?.name ?? member.user_id}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>{user?.email ?? '—'}</TableCell>
                <TableCell>{formatDate(member.joined_at)}</TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    color="error"
                    disabled={isOwner}
                    onClick={() => setRemoveUserId(member.user_id)}
                  >
                    {isOwner ? 'Owner' : 'Remove'}
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      <ConfirmDialog
        open={Boolean(removeUserId)}
        title="Remove member"
        description="Remove this user from the project?"
        confirmLabel="Remove"
        loading={removeMutation.isPending}
        onClose={() => setRemoveUserId(null)}
        onConfirm={() => removeUserId && removeMutation.mutate(removeUserId)}
      />
    </>
  )
}
