import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import {
  Alert,
  Chip,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
} from '@mui/material'
import {
  createUser,
  deactivateUser,
  listUsers,
  updateUser,
} from '@/features/members/api/members.api'
import { MemberFormDialog } from '@/features/members/components/MemberFormDialog'
import type {
  CreateMemberFormValues,
  UpdateMemberFormValues,
} from '@/features/members/validation/member.schema'
import { getErrorMessage } from '@/shared/api/http'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import type { User } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'
import { resolveRole } from '@/shared/utils/role'

export function MembersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [deactivating, setDeactivating] = useState<User | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['users', { search }],
    queryFn: () => listUsers({ page: 1, limit: 50, search: search || undefined }),
  })

  const saveMutation = useMutation({
    mutationFn: async (values: CreateMemberFormValues | UpdateMemberFormValues) => {
      if (editing) {
        const payload = values as UpdateMemberFormValues
        return updateUser(editing.id, payload)
      }
      return createUser(values as CreateMemberFormValues)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      setDialogOpen(false)
      setEditing(null)
      setFormError(null)
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  })

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => deactivateUser(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      setDeactivating(null)
    },
  })

  if (isLoading) return <LoadingState />
  if (isError) {
    return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
  }

  const users = data?.users ?? []

  return (
    <>
      <PageHeader
        title="Team Members"
        subtitle="Admin-only user management"
        actionLabel="Add member"
        actionIcon={<AddIcon />}
        onAction={() => {
          setEditing(null)
          setFormError(null)
          setDialogOpen(true)
        }}
      />

      <TextField
        size="small"
        placeholder="Search by name or email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2, maxWidth: 360 }}
      />

      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}

      {users.length === 0 ? (
        <EmptyState title="No members found" description="Add a team member to get started." />
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={resolveRole(user)}
                    color={resolveRole(user) === 'admin' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={user.is_active ? 'Active' : 'Inactive'}
                    color={user.is_active ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>{formatDate(user.created_at)}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditing(user)
                          setFormError(null)
                          setDialogOpen(true)
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Deactivate">
                      <span>
                        <IconButton
                          size="small"
                          color="error"
                          disabled={!user.is_active}
                          onClick={() => setDeactivating(user)}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <MemberFormDialog
        open={dialogOpen}
        member={editing}
        loading={saveMutation.isPending}
        onClose={() => setDialogOpen(false)}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values)
        }}
      />

      <ConfirmDialog
        open={Boolean(deactivating)}
        title="Deactivate member"
        description={`Deactivate "${deactivating?.name}"? They will no longer be able to sign in.`}
        confirmLabel="Deactivate"
        loading={deactivateMutation.isPending}
        onClose={() => setDeactivating(null)}
        onConfirm={() => deactivating && deactivateMutation.mutate(deactivating.id)}
      />
    </>
  )
}
