import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material'
import {
  createMemberSchema,
  updateMemberSchema,
  type CreateMemberFormValues,
  type UpdateMemberFormValues,
} from '@/features/members/validation/member.schema'
import type { User } from '@/shared/types/models'

interface MemberFormDialogProps {
  open: boolean
  member?: User | null
  loading?: boolean
  onClose: () => void
  onSubmit: (
    values: CreateMemberFormValues | UpdateMemberFormValues,
  ) => Promise<void> | void
}

export function MemberFormDialog({
  open,
  member,
  loading,
  onClose,
  onSubmit,
}: MemberFormDialogProps) {
  const isEdit = Boolean(member)

  const createForm = useForm<CreateMemberFormValues>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const updateForm = useForm<UpdateMemberFormValues>({
    resolver: zodResolver(updateMemberSchema),
    defaultValues: { name: '', email: '' },
  })

  useEffect(() => {
    if (!open) return
    if (member) {
      updateForm.reset({ name: member.name, email: member.email })
    } else {
      createForm.reset({ name: '', email: '', password: '' })
    }
  }, [open, member, createForm, updateForm])

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Edit member' : 'Add member'}</DialogTitle>
      <DialogContent>
        {isEdit ? (
          <Stack
            component="form"
            id="member-form"
            spacing={2}
            sx={{ mt: 1 }}
            onSubmit={updateForm.handleSubmit(async (values) => onSubmit(values))}
          >
            <TextField
              label="Name"
              error={Boolean(updateForm.formState.errors.name)}
              helperText={updateForm.formState.errors.name?.message}
              {...updateForm.register('name')}
            />
            <TextField
              label="Email"
              error={Boolean(updateForm.formState.errors.email)}
              helperText={updateForm.formState.errors.email?.message}
              {...updateForm.register('email')}
            />
          </Stack>
        ) : (
          <Stack
            component="form"
            id="member-form"
            spacing={2}
            sx={{ mt: 1 }}
            onSubmit={createForm.handleSubmit(async (values) => onSubmit(values))}
          >
            <TextField
              label="Name"
              error={Boolean(createForm.formState.errors.name)}
              helperText={createForm.formState.errors.name?.message}
              {...createForm.register('name')}
            />
            <TextField
              label="Email"
              error={Boolean(createForm.formState.errors.email)}
              helperText={createForm.formState.errors.email?.message}
              {...createForm.register('email')}
            />
            <TextField
              label="Password"
              type="password"
              error={Boolean(createForm.formState.errors.password)}
              helperText={createForm.formState.errors.password?.message}
              {...createForm.register('password')}
            />
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" form="member-form" variant="contained" disabled={loading}>
          {isEdit ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
