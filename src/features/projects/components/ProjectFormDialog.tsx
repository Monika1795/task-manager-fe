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
  projectSchema,
  type ProjectFormValues,
} from '@/features/projects/validation/project.schema'
import type { Project } from '@/shared/types/models'

interface ProjectFormDialogProps {
  open: boolean
  project?: Project | null
  loading?: boolean
  onClose: () => void
  onSubmit: (values: ProjectFormValues) => Promise<void> | void
}

export function ProjectFormDialog({
  open,
  project,
  loading,
  onClose,
  onSubmit,
}: ProjectFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: '', description: '' },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: project?.name ?? '',
        description: project?.description ?? '',
      })
    }
  }, [open, project, reset])

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{project ? 'Edit project' : 'Create project'}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="project-form"
          spacing={2}
          sx={{ mt: 1 }}
          onSubmit={handleSubmit(async (values) => {
            await onSubmit(values)
          })}
        >
          <TextField
            label="Name"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register('name')}
          />
          <TextField
            label="Description"
            multiline
            minRows={3}
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
            {...register('description')}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" form="project-form" variant="contained" disabled={loading}>
          {project ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
